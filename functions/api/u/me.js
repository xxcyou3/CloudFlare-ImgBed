import { json, fail, getMember, getFileIndex, getAliasIndex } from '../../utils/userSystem.js';

export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const files = await getFileIndex(env, member.uid);
    const aliases = await getAliasIndex(env, member.uid);
    const bytes = files.reduce((s, f) => s + (Number(f.size) || 0), 0);

    return json({
        ok: true,
        user: {
            uid: member.user.uid,
            username: member.user.username,
            displayName: member.user.displayName,
            createdAt: member.user.createdAt,
        },
        stats: { files: files.length, links: aliases.length, bytes },
    });
}
