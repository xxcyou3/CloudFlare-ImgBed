import { json, fail, getMember, shareTokenFor, SHARE_IMPL } from '../../utils/userSystem.js';

async function hmacHexLocal(secret, message) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(String(secret || '')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(String(message)));
    return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);
    const u = member.user;
    const sig = await hmacHexLocal(u.shareSecret, u.uid);
    return json({
        impl: SHARE_IMPL,
        userUid: u.uid,
        userUidType: typeof u.uid,
        uidLen: String(u.uid).length,
        sigLen: sig.length,
        localToken: `${String(u.uid)}.${sig.slice(0, 24)}`,
        moduleToken: await shareTokenFor(u),
        userJson: JSON.stringify(u),
        s1: u.uid,
        s2: String(u.uid),
        s3: u.uid + '',
        s4: [u.uid].join(''),
        s5: JSON.stringify(u.uid),
        sigFull: sig,
        concat: String(u.uid) + '.' + sig.slice(0, 24),
    });
}
