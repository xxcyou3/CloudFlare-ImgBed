import {
    json, fail, readJson, getFileIndex, getAliasIndex, getUserByUid, saveUser,
    createPasswordHash, listAllMembers, deleteMemberCompletely, purgeMemberFiles,
} from '../../../utils/userSystem.js';

/**
 * 管理端：注册用户（member）管理
 * 挂载在 /api/manage/members 下，由上游 manage/_middleware 统一鉴权（需管理员会话）。
 *   GET    /api/manage/members?q=&page=&size=      用户列表
 *   GET    /api/manage/members/<uid>               用户详情
 *   POST   /api/manage/members/<uid>  {action}     禁用/启用/改密/清空文件
 *   DELETE /api/manage/members/<uid>               删除用户及其全部数据
 */

function summarize(user, fileIndex, aliasIndex) {
    let size = 0;
    let last = 0;
    for (const f of fileIndex || []) {
        const s = Number(f && f.size) || 0;
        size += s;
        const at = Number(f && f.at) || 0;
        if (at > last) last = at;
    }
    return {
        uid: user.uid,
        username: user.username,
        displayName: user.displayName || user.username,
        createdAt: user.createdAt || 0,
        disabled: !!user.disabled,
        lastLoginAt: user.lastLoginAt || 0,
        lastUploadAt: last,
        fileCount: (fileIndex || []).length,
        totalSize: size,
        aliasCount: (aliasIndex || []).length,
        shareEnabled: !!user.shareEnabled,
    };
}

async function loadMemberStats(env, user) {
    const [files, aliases] = await Promise.all([
        getFileIndex(env, user.uid),
        getAliasIndex(env, user.uid),
    ]);
    return summarize(user, files, aliases);
}

export async function onRequest(context) {
    const { request, env, params } = context;
    const method = request.method;

    let seg = params.path || '';
    if (Array.isArray(seg)) seg = seg.join('/');
    try {
        seg = decodeURIComponent(seg);
    } catch (e) {}
    const uid = String(seg || '').split('/')[0];

    const origin = new URL(request.url).origin;

    if (method === 'GET' && !uid) {
        const url = new URL(request.url);
        const q = String(url.searchParams.get('q') || '').trim().toLowerCase();
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
        const size = Math.min(100, Math.max(1, parseInt(url.searchParams.get('size') || '20', 10) || 20));

        const all = await listAllMembers(env);
        const filtered = q
            ? all.filter((u) =>
                String(u.username || '').toLowerCase().includes(q) ||
                String(u.displayName || '').toLowerCase().includes(q) ||
                String(u.uid || '').toLowerCase().includes(q)
            )
            : all;
        filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        const slice = filtered.slice((page - 1) * size, page * size);
        const items = [];
        for (const u of slice) items.push(await loadMemberStats(env, u));

        const totalUsers = all.length;
        const disabledCount = all.filter((u) => u.disabled).length;
        return json({ ok: true, total: filtered.length, totalUsers, disabledCount, page, size, items });
    }

    if (!uid) return fail('缺少用户 ID', 400);

    const user = await getUserByUid(env, uid);
    if (!user) return fail('用户不存在', 404);

    if (method === 'GET') {
        const files = await getFileIndex(env, uid);
        const aliases = await getAliasIndex(env, uid);
        const detail = summarize(user, files, aliases);
        detail.files = files.slice(0, 50).map((f) => ({
            id: f.id, name: f.name, size: f.size || 0, type: f.type || '', at: f.at || 0,
        }));
        detail.aliases = [];
        for (const alias of aliases.slice(0, 50)) {
            detail.aliases.push({ alias });
        }
        return json({ ok: true, user: detail });
    }

    if (method === 'POST') {
        const body = (await readJson(request)) || {};
        const action = String(body.action || '');

        if (action === 'disable' || action === 'enable') {
            user.disabled = action === 'disable';
            await saveUser(env, user);
            return json({ ok: true, disabled: user.disabled });
        }

        if (action === 'resetPassword') {
            const password = String(body.password || '');
            if (password.length < 6 || password.length > 128) {
                return fail('密码长度需在 6-128 位之间', 400);
            }
            const { salt, passwordHash, iterations } = await createPasswordHash(password);
            user.salt = salt;
            user.passwordHash = passwordHash;
            user.iterations = iterations;
            await saveUser(env, user);
            return json({ ok: true });
        }

        if (action === 'clearFiles') {
            const result = await purgeMemberFiles(env, uid, origin);
            return json({ ok: true, ...(result || {}) });
        }

        return fail('未知操作', 400);
    }

    if (method === 'DELETE') {
        if (user.username === 'admin') return fail('不能删除该账号', 403);
        const result = await deleteMemberCompletely(env, user, origin);
        return json({ ok: true, ...(result || {}) });
    }

    return fail('不支持的请求方法', 405);
}
