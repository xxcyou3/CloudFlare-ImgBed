import { json, fail, getMember, shareTokenFor, setShareToken, SHARE_IMPL } from '../../utils/userSystem.js';

export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);
    const token = await shareTokenFor(member.user);
    return json({
        impl: SHARE_IMPL,
        sessionUid: member.uid,
        userUid: member.user.uid,
        username: member.user.username,
        shareEnabled: member.user.shareEnabled,
        secretLen: (member.user.shareSecret || '').length,
        token,
        srcShareTokenFor: String(shareTokenFor),
        srcSetShareToken: String(setShareToken),
    });
}
