import {
    json, fail, getMember, cleanFileName, fileExt, addFileToIndex, saveFileRecord,
    withAdminSession, encodeFilePath,
} from '../../utils/userSystem.js';

/**
 * 用户上传接口
 * POST /api/u/upload  multipart/form-data
 *   file      必填，文件
 *   filename  可选，自定义文件名（不含路径）
 *   folder    可选，子目录，如 album/2026
 *   channel   可选，telegram | cfr2 | s3 | discord | huggingface | webdav
 */
export async function onRequestPost(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    let form;
    try {
        form = await request.formData();
    } catch (e) {
        return fail('请使用 multipart/form-data 上传');
    }

    const file = form.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') return fail('缺少 file 字段');

    const originalName = file.name || 'file';
    const customRaw = String(form.get('filename') || '').trim();
    const folderRaw = String(form.get('folder') || '').trim();
    const channel = String(form.get('channel') || '').trim();

    let finalName = customRaw ? cleanFileName(customRaw, originalName) : cleanFileName(originalName, 'file');
    if (customRaw && !fileExt(finalName) && fileExt(originalName)) {
        finalName = `${finalName}.${fileExt(originalName)}`;
    }
    const safeFolder = folderRaw
        ? folderRaw.split('/').map((s) => cleanFileName(s, '')).filter(Boolean).join('/')
        : '';

    const fd = new FormData();
    fd.append('file', file, finalName);

    const u = new URL(request.url);
    u.pathname = '/upload';
    u.search = '';
    u.searchParams.set('responseFormat', 'object');
    // 统一使用原名（重名由上游自动加 (1) 后缀），避免 长串时间戳前缀
    u.searchParams.set('uploadNameType', 'origin');
    if (safeFolder) u.searchParams.set('uploadFolder', safeFolder);
    if (channel) u.searchParams.set('uploadChannel', channel);

    const upstream = await withAdminSession(env, (adminToken) =>
        fetch(u.toString(), {
            method: 'POST',
            headers: {
                cookie: 'admin_session=' + adminToken,
                'user-agent': request.headers.get('User-Agent') || 'member-upload',
            },
            body: fd,
        })
    );

    const text = await upstream.text();
    let data = null;
    try {
        data = JSON.parse(text);
    } catch (e) {
        return fail(`上传接口返回异常：${text.slice(0, 300)}`, 502);
    }
    const item = Array.isArray(data) ? data[0] : data;
    if (!upstream.ok || !item || !item.src) {
        return fail((item && (item.error || item.message)) || '上传失败', upstream.ok ? 502 : upstream.status);
    }

    const src = String(item.src);
    const path = src.replace(/^https?:\/\/[^/]+/, '');
    let id = path.replace(/^\/file\//, '').replace(/^\//, '');
    try {
        id = decodeURIComponent(id);
    } catch (e) {
        /* 保持原样 */
    }

    const entry = {
        id,
        name: id.split('/').pop() || finalName,
        size: Number(file.size) || 0,
        type: file.type || 'application/octet-stream',
        at: Date.now(),
        folder: safeFolder,
    };
    await saveFileRecord(env, id, { uid: member.uid, ...entry });
    await addFileToIndex(env, member.uid, entry);

    const origin = new URL(request.url).origin;
    return json({
        ok: true,
        file: {
            ...entry,
            url: `/file/${encodeFilePath(id)}`,
            fullUrl: `${origin}/file/${encodeFilePath(id)}`,
        },
    });
}
