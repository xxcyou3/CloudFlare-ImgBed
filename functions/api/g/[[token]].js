import { json, fail, getShareUser, getFileIndex, encodeFilePath } from '../../utils/userSystem.js';

export async function onRequestGet(context) {
    const { request, env, params } = context;
    let token = params.token || '';
    if (Array.isArray(token)) token = token.join('/');
    try {
        token = decodeURIComponent(token);
    } catch (e) {}

    const user = await getShareUser(env, token);
    if (!user) return fail('分享链接不存在或已作废', 404);

    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
    const size = Math.min(60, Math.max(1, parseInt(url.searchParams.get('size') || '30', 10) || 30));

    const list = (await getFileIndex(env, user.uid))
        .slice()
        .sort((a, b) => (b.at || 0) - (a.at || 0));

    const origin = url.origin;
    const items = list.slice((page - 1) * size, page * size).map((f) => ({
        id: f.id,
        name: f.name,
        size: f.size,
        type: f.type,
        at: f.at,
        url: `/file/${encodeFilePath(f.id)}`,
        fullUrl: `${origin}/file/${encodeFilePath(f.id)}`,
    }));

    return json({
        ok: true,
        owner: { name: user.displayName || user.username },
        total: list.length,
        page,
        size,
        files: items,
    });
}
