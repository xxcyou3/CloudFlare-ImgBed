import { json, fail, getMember, db, clearCookieHeader } from '../../utils/userSystem.js';

export async function onRequestPost(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (member && member.token) {
        try { await db(env).delete(`manage@member@session@${member.token}`); } catch (e) {}
    }
    return json({ ok: true }, 200, { 'Set-Cookie': clearCookieHeader() });
}
