import {
    json, fail, getMember, getFileIndex, getAliasIndex, shareTokenFor, encodeFilePath,
} from '../../utils/userSystem.js';

/**
 * 首页（前台）用的用户概览。
 * 已登录返回用户信息 + 统计 + 最近文件；未登录返回 401（前端据此显示游客视图）。
 */
export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const user = member.user;
    const [files, aliases] = await Promise.all([
        getFileIndex(env, member.uid),
        getAliasIndex(env, member.uid),
    ]);

    const sorted = files.slice().sort((a, b) => (b.at || 0) - (a.at || 0));
    let size = 0;
    for (const f of sorted) size += Number(f.size) || 0;

    const origin = new URL(request.url).origin;
    const shareToken = await shareTokenFor(user);

    return json({
        ok: true,
        user: {
            uid: user.uid,
            username: user.username,
            displayName: user.displayName || user.username,
            createdAt: user.createdAt || 0,
        },
        stats: {
            fileCount: sorted.length,
            totalSize: size,
            aliasCount: aliases.length,
            shareEnabled: !!shareToken,
            shareUrl: shareToken ? `${origin}/g/${shareToken}` : '',
            lastUploadAt: sorted.length ? (Number(sorted[0].at) || 0) : 0,
        },
        recent: sorted.slice(0, 6).map((f) => ({
            id: f.id,
            name: f.name || f.id,
            size: Number(f.size) || 0,
            type: f.type || '',
            at: Number(f.at) || 0,
            url: `/file/${encodeFilePath(f.id)}`,
        })),
    });
}
