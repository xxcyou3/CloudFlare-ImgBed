import {
    json, fail, readJson, getMember, getAliasRecord, getAliasIndex, saveAliasRecord,
    deleteAliasRecord, addAliasToIndex, removeAliasFromIndex, getFileRecord,
    isValidAlias, encodeFilePath,
} from '../../utils/userSystem.js';

function normalizeAlias(v) {
    return String(v || '').trim().toLowerCase();
}

async function linkView(env, request, alias) {
    const rec = await getAliasRecord(env, alias);
    if (!rec) return null;
    const file = await getFileRecord(env, rec.id);
    const origin = new URL(request.url).origin;
    return {
        alias,
        id: rec.id,
        createdAt: rec.at || 0,
        updatedAt: rec.updatedAt || rec.at || 0,
        name: file ? file.name : null,
        size: file ? file.size : 0,
        type: file ? file.type : null,
        broken: !file,
        url: `/s/${alias}`,
        fullUrl: `${origin}/s/${alias}`,
        fileUrl: `/file/${encodeFilePath(rec.id)}`,
    };
}

export async function onRequestGet(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const aliases = await getAliasIndex(env, member.uid);
    const links = [];
    for (const alias of aliases) {
        const view = await linkView(env, request, alias);
        if (view) links.push(view);
    }
    links.sort((a, b) => b.updatedAt - a.updatedAt);
    return json({ ok: true, links });
}

export async function onRequestPost(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const body = await readJson(request);
    if (!body) return fail('请求体必须是 JSON');
    const alias = normalizeAlias(body.alias);
    const id = String(body.id || '').trim();

    if (!isValidAlias(alias)) {
        return fail('别名需为 2-40 位，只能包含小写字母、数字、下划线和短横线，且以字母或数字开头');
    }
    if (!id) return fail('缺少 id 参数');

    const existing = await getAliasRecord(env, alias);
    if (existing) return fail('该别名已被占用，请换一个', 409);

    const file = await getFileRecord(env, id);
    if (!file) return fail('文件不存在或不属于你', 404);
    if (file.uid !== member.uid) return fail('无权操作该文件', 403);

    await saveAliasRecord(env, alias, {
        uid: member.uid,
        id,
        at: Date.now(),
        updatedAt: Date.now(),
    });
    await addAliasToIndex(env, member.uid, alias);

    return json({ ok: true, link: await linkView(env, request, alias) });
}

export async function onRequestPut(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const body = await readJson(request);
    if (!body) return fail('请求体必须是 JSON');
    const alias = normalizeAlias(body.alias);
    const id = String(body.id || '').trim();
    if (!alias || !id) return fail('缺少 alias 或 id 参数');

    const rec = await getAliasRecord(env, alias);
    if (!rec) return fail('别名不存在', 404);
    if (rec.uid !== member.uid) return fail('无权修改该别名', 403);

    const file = await getFileRecord(env, id);
    if (!file) return fail('文件不存在或不属于你', 404);
    if (file.uid !== member.uid) return fail('无权操作该文件', 403);

    rec.id = id;
    rec.updatedAt = Date.now();
    await saveAliasRecord(env, alias, rec);

    return json({ ok: true, link: await linkView(env, request, alias) });
}

export async function onRequestDelete(context) {
    const { request, env } = context;
    const member = await getMember(env, request);
    if (!member) return fail('未登录', 401);

    const url = new URL(request.url);
    const alias = normalizeAlias(url.searchParams.get('alias'));
    if (!alias) return fail('缺少 alias 参数');

    const rec = await getAliasRecord(env, alias);
    if (!rec) return fail('别名不存在', 404);
    if (rec.uid !== member.uid) return fail('无权删除该别名', 403);

    await deleteAliasRecord(env, alias);
    await removeAliasFromIndex(env, member.uid, alias);
    return json({ ok: true, alias });
}
