import { json, fail, readJson, getMember, setShareToken, shareTokenFor } from '../../utils/userSystem.js';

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
        dbg: 'v4',
        uid: user.uid,
        token2: await shareTokenFor(user),
    });
}

export async function onRequestPost(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const body = (await readJson(request)) || {};
    const enabled = body.enabled !== false;
    const rotate = !!body.rotate;

    const token = await setShareToken(env, member.user, { enabled, rotate });
    const origin = new URL(request.url).origin;
    return json({
        ok: true,
        enabled: enabled && !!token,
        token: token || '',
        url: token ? `${origin}/g/${token}` : '',
        dbg: 'v4',
        uid: member.user.uid,
        token2: await shareTokenFor(member.user),
    });
}
