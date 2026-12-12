import {
    json, fail, getMember, getFileIndex, removeFileFromIndex, getFileRecord,
    deleteFileRecord, withAdminSession, encodeFilePath,
} from '../../utils/userSystem.js';

export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
    const size = Math.min(100, Math.max(1, parseInt(url.searchParams.get('size') || '30', 10) || 30));
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();

    let list = await getFileIndex(env, member.uid);
    if (q) list = list.filter((f) => String(f.name || f.id).toLowerCase().includes(q));
    list = list.slice().sort((a, b) => (b.at || 0) - (a.at || 0));

    const origin = new URL(request.url).origin;
    const total = list.length;
    const items = list.slice((page - 1) * size, page * size).map((f) => ({
        ...f,
        url: `/file/${encodeFilePath(f.id)}`,
        fullUrl: `${origin}/file/${encodeFilePath(f.id)}`,
    }));

    return json({ ok: true, total, page, size, files: items });
}

export async function onRequestDelete(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const url = new URL(request.url);
    const id = (url.searchParams.get('id') || '').trim();
    if (!id) return fail('缺少 id 参数');

    const record = await getFileRecord(env, id);
    if (!record) return fail('文件不存在或不属于你', 404);
    if (record.uid !== member.uid) return fail('无权删除该文件', 403);

    const du = new URL(request.url);
    du.pathname = `/api/manage/delete/${encodeURIComponent(id)}`;
    du.search = '';
    let upstreamStatus = 0;
    try {
        upstreamStatus = await withAdminSession(env, async (adminToken) => {
            const res = await fetch(du.toString(), {
                method: 'DELETE',
                headers: { cookie: `admin_session=${adminToken}` },
            });
            return res.status;
        });
    } catch (e) {
        /* 上游删除失败也继续清理本地索引 */
    }

    await deleteFileRecord(env, id);
    await removeFileFromIndex(env, member.uid, id);

    return json({ ok: true, id, upstreamStatus });
}
