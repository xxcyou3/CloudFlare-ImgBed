import { json, fail, readJson, getMember, setShareToken } from '../../utils/userSystem.js';

export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const user = member.user;
    const enabled = !!user.shareEnabled && !!user.shareToken;
    const origin = new URL(request.url).origin;
    return json({
        ok: true,
        enabled,
        token: enabled ? user.shareToken : '',
        url: enabled ? `${origin}/g/${user.shareToken}` : '',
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
    });
}
