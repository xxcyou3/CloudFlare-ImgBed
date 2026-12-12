import {
    json, fail, readJson, getUser, normalizeUsername, verifyUserPassword,
    publicUser, createMemberSession, saveUser,
} from '../../utils/userSystem.js';

export async function onRequestPost(context) {
    const { request, env } = context;
    const body = await readJson(request);
    if (!body) return fail('请求体必须是 JSON');

    const username = normalizeUsername(body.username);
    const password = String(body.password || '');
    if (!username || !password) return fail('用户名和密码不能为空');

    const user = await getUser(env, username);
    if (!user) return fail('用户名或密码错误', 401);

    const valid = await verifyUserPassword(user, password);
    if (!valid) return fail('用户名或密码错误', 401);
    if (user.disabled) return fail('账号已被管理员禁用，请联系站长', 403);

    user.lastLoginAt = Date.now();
    try {
        await saveUser(env, user);
    } catch (e) {}

    const { token, cookie } = await createMemberSession(env, user.uid);
    return json(
        { ok: true, token, user: publicUser(user) },
        200,
        { 'Set-Cookie': cookie }
    );
}
