import {
    json, fail, readJson, createUser, getUser, normalizeUsername, isValidUsername,
    publicUser, createMemberSession,
} from '../../utils/userSystem.js';

export async function onRequestPost(context) {
    const { request, env } = context;
    const body = await readJson(request);
    if (!body) return fail('请求体必须是 JSON');

    const username = normalizeUsername(body.username);
    const password = String(body.password || '');
    const displayName = String(body.displayName || body.name || '').trim();

    if (!isValidUsername(username)) {
        return fail('用户名需为 3-32 位，只能包含字母、数字、下划线、点和短横线');
    }
    if (password.length < 6 || password.length > 128) {
        return fail('密码长度需在 6-128 位之间');
    }
    if (env.USER_REGISTER_CODE && String(body.code || '') !== String(env.USER_REGISTER_CODE)) {
        return fail('注册邀请码不正确', 403);
    }

    const exists = await getUser(env, username);
    if (exists) return fail('用户名已被注册', 409);

    const user = await createUser(env, { username, password, displayName });

    // 并发注册兜底：再读一次，若被其他请求抢先则以先写入的为准
    const stored = await getUser(env, username);
    if (stored && stored.uid !== user.uid) {
        return fail('用户名已被注册', 409);
    }

    const { token, cookie } = await createMemberSession(env, user.uid);
    return json(
        { ok: true, token, user: publicUser(user) },
        200,
        { 'Set-Cookie': cookie }
    );
}

export async function onRequestGet() {
    return fail('请使用 POST 注册', 405);
}
