import { json, fail, readJson, getMember, setShareToken, shareTokenFor, getUserByUid } from '../../utils/userSystem.js';

export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const fresh = (await getUserByUid(env, member.uid)) || member.user;
    const token = await shareTokenFor(fresh);
    const origin = new URL(request.url).origin;
    return json({
        ok: true,
        enabled: !!token,
        token,
        url: token ? `${origin}/g/${token}` : '',
        _dbg: {
            sessUid: member.uid,
            memberUserUid: member.user && member.user.uid,
            freshUid: fresh && fresh.uid,
            secret16: String(fresh && fresh.shareSecret || '').slice(0, 16),
        },
    });
}

export async function onRequestPost(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const body = (await readJson(request)) || {};
    const enabled = body.enabled !== false;
    const rotate = !!body.rotate;

    await setShareToken(env, member.user, { enabled, rotate });
    // 保存后按 session uid 重新读一次，确保 token 与落库的 secret 同源
    const fresh = (await getUserByUid(env, member.uid)) || member.user;
    const token = enabled ? await shareTokenFor(fresh) : '';
    const origin = new URL(request.url).origin;
    return json({
        ok: true,
        enabled: !!token,
        token: token || '',
        url: token ? `${origin}/g/${token}` : '',
        _dbg: {
            sessUid: member.uid,
            memberUserUid: member.user && member.user.uid,
            freshUid: fresh && fresh.uid,
            secret16: String(fresh && fresh.shareSecret || '').slice(0, 16),
        },
    });
}
