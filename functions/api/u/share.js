import { json, fail, readJson, getMember, setShareToken, shareTokenFor, SHARE_IMPL } from '../../utils/userSystem.js';

export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const user = member.user;
    const token = await shareTokenFor(user);
    const origin = new URL(request.url).origin;
    return json({
        ok: true,
        enabled: !!token,
        token,
        url: token ? `${origin}/g/${token}` : '',
        dbg: 'v5',
        impl: SHARE_IMPL,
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
    const token = await shareTokenFor(member.user);
    const origin = new URL(request.url).origin;
    return json({
        ok: true,
        enabled: enabled && !!token,
        token: token || '',
        url: token ? `${origin}/g/${token}` : '',
        dbg: 'v5',
        impl: SHARE_IMPL,
    });
}
