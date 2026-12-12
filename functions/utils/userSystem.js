/**
 * 用户体系（多用户）与固定短链
 * 数据全部存放在现有 KV（img_url）中，键前缀 manage@member@，
 * 管理端文件列表会跳过 manage@ 前缀，互不干扰。
 */
import { getDatabase } from './databaseAdapter.js';
import { createSession } from './auth/sessionManager.js';

export const MEMBER_COOKIE = 'member_session';
export const SESSION_TTL = 30 * 24 * 60 * 60; // 30 天

const K = {
    user: (name) => `manage@member@user@${name}`,
    session: (token) => `manage@member@session@${token}`,
    files: (uid) => `manage@member@files@${uid}`,
    file: (id) => `manage@member@file@${id}`,
    aliases: (uid) => `manage@member@aliases@${uid}`,
    alias: (alias) => `manage@member@alias@${alias}`,
};

export const db = (env) => getDatabase(env);

export function json(data, status = 200, headers = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...headers,
        },
    });
}

export function fail(message, status = 400, extra = {}) {
    return json({ ok: false, error: message, ...extra }, status);
}

export async function readJson(request) {
    try {
        return await request.json();
    } catch (e) {
        return null;
    }
}

export function randomBytes(bytes = 24) {
    const buf = new Uint8Array(bytes);
    crypto.getRandomValues(buf);
    return buf;
}

export function randomHex(bytes = 24) {
    return Array.from(randomBytes(bytes)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function b64encode(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
}

function b64decode(str) {
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}

export async function hashPassword(password, saltB64, iterations = 100000) {
    const enc = new TextEncoder();
    const salt = b64decode(saltB64);
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
        key,
        256
    );
    return b64encode(new Uint8Array(bits));
}

export function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
}

export function normalizeUsername(name) {
    return String(name || '').trim().toLowerCase();
}

export function isValidUsername(name) {
    return /^[a-z0-9_.-]{3,32}$/.test(name);
}

export function isValidAlias(alias) {
    return /^[a-z0-9][a-z0-9_-]{1,39}$/.test(alias);
}

/** 清理自定义文件名，保留中文、字母数字、点、下划线、短横线 */
export function cleanFileName(name, fallback = 'file') {
    let n = String(name || '').trim();
    n = n.split(/[\\/]/).pop() || '';
    n = n.replace(/[\x00-\x1f\x7f:*?"'<>|\\/#%^{}~`;@&=+$,()\[\]\s]+/g, '_');
    n = n.replace(/_+/g, '_').replace(/^[._]+/, '');
    if (!n) n = fallback;
    return n.slice(0, 120);
}

export function fileExt(name) {
    const m = /\.([A-Za-z0-9]{1,12})$/.exec(name || '');
    return m ? m[1].toLowerCase() : '';
}

export function encodeFilePath(id) {
    return id.split('/').map((s) => encodeURIComponent(s)).join('/');
}

export function publicFileUrl(origin, id) {
    return `${origin}/file/${encodeFilePath(id)}`;
}

export function getCookie(request, name) {
    const raw = request.headers.get('Cookie') || '';
    for (const part of raw.split(';')) {
        const i = part.indexOf('=');
        if (i < 0) continue;
        if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
    }
    return '';
}

export function getMemberToken(request) {
    const x = request.headers.get('X-Member-Token');
    if (x) return x.trim();
    const auth = request.headers.get('Authorization') || '';
    const m = /^Bearer\s+(.+)$/i.exec(auth);
    if (m) return m[1].trim();
    return getCookie(request, MEMBER_COOKIE);
}

export async function createMemberSession(env, uid) {
    const token = randomHex(32);
    await db(env).put(K.session(token), JSON.stringify({ uid, createdAt: Date.now() }), {
        expirationTtl: SESSION_TTL,
    });
    const cookie = `${MEMBER_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL}`;
    return { token, cookie };
}

export function clearCookieHeader() {
    return `${MEMBER_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function getMember(env, request) {
    const token = getMemberToken(request);
    if (!token) return null;
    const sess = await db(env).get(K.session(token));
    if (!sess) return null;
    let data;
    try {
        data = JSON.parse(sess);
    } catch (e) {
        return null;
    }
    if (!data || !data.uid) return null;
    const user = await getUserByUid(env, data.uid);
    if (!user || user.disabled) return null;
    return { uid: data.uid, user, token };
}

export async function getUserByUid(env, uid) {
    const users = await db(env).get(`manage@member@uid@${uid}`);
    if (!users) return null;
    try {
        return JSON.parse(users);
    } catch (e) {
        return null;
    }
}

export async function getUser(env, normalizedName) {
    const raw = await db(env).get(K.user(normalizedName));
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

export async function saveUser(env, user) {
    await db(env).put(K.user(user.username), JSON.stringify(user));
    await db(env).put(`manage@member@uid@${user.uid}`, JSON.stringify(user));
}

export async function createUser(env, { username, password, displayName }) {
    const salt = b64encode(randomBytes(16));
    const passwordHash = await hashPassword(password, salt);
    const user = {
        v: 1,
        uid: randomHex(8),
        username: normalizeUsername(username),
        displayName: (displayName || username).slice(0, 40),
        salt,
        passwordHash,
        iterations: 100000,
        createdAt: Date.now(),
    };
    await saveUser(env, user);
    return user;
}

export async function verifyUserPassword(user, password) {
    if (!user || !user.salt || !user.passwordHash) return false;
    const hash = await hashPassword(password, user.salt, Math.min(user.iterations || 100000, 100000));
    return safeEqual(hash, user.passwordHash);
}

export function publicUser(user) {
    return {
        uid: user.uid,
        username: user.username,
        displayName: user.displayName,
        createdAt: user.createdAt,
    };
}

/* ---------------- 文件归属与索引 ---------------- */

export async function getFileRecord(env, id) {
    const raw = await db(env).get(K.file(id));
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

export async function saveFileRecord(env, id, record) {
    await db(env).put(K.file(id), JSON.stringify(record));
}

export async function deleteFileRecord(env, id) {
    await db(env).delete(K.file(id));
}

export async function getFileIndex(env, uid) {
    const raw = await db(env).get(K.files(uid));
    if (!raw) return [];
    try {
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : [];
    } catch (e) {
        return [];
    }
}

export async function saveFileIndex(env, uid, list) {
    await db(env).put(K.files(uid), JSON.stringify(list.slice(0, 5000)));
}

export async function addFileToIndex(env, uid, entry) {
    const list = await getFileIndex(env, uid);
    const rest = list.filter((x) => x.id !== entry.id);
    rest.unshift(entry);
    await saveFileIndex(env, uid, rest);
    return rest;
}

export async function removeFileFromIndex(env, uid, id) {
    const list = await getFileIndex(env, uid);
    await saveFileIndex(env, uid, list.filter((x) => x.id !== id));
}

/* ---------------- 固定短链 ---------------- */

export async function getAliasRecord(env, alias) {
    const raw = await db(env).get(K.alias(alias));
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

export async function saveAliasRecord(env, alias, record) {
    await db(env).put(K.alias(alias), JSON.stringify(record));
}

export async function deleteAliasRecord(env, alias) {
    await db(env).delete(K.alias(alias));
}

export async function getAliasIndex(env, uid) {
    const raw = await db(env).get(K.aliases(uid));
    if (!raw) return [];
    try {
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : [];
    } catch (e) {
        return [];
    }
}

export async function saveAliasIndex(env, uid, list) {
    await db(env).put(K.aliases(uid), JSON.stringify(list.slice(0, 2000)));
}

export async function addAliasToIndex(env, uid, alias) {
    const list = await getAliasIndex(env, uid);
    if (!list.includes(alias)) list.unshift(alias);
    await saveAliasIndex(env, uid, list);
}

export async function removeAliasFromIndex(env, uid, alias) {
    const list = await getAliasIndex(env, uid);
    await saveAliasIndex(env, uid, list.filter((x) => x !== alias));
}

/* ---------------- 内部管理会话（调用上游上传/删除接口用） ---------------- */

export async function withAdminSession(env, fn) {
    const { token } = await createSession(env, 'admin', 'system');
    try {
        return await fn(token);
    } finally {
        try {
            await db(env).delete(`manage@session@${token}`);
        } catch (e) {
            /* ignore */
        }
    }
}

/* ---------------- 只读分享（订阅）页 ---------------- */

async function hmacHex(secret, message) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        enc.encode(String(secret || '')),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(String(message)));
    return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * 分享令牌 = uid + "." + HMAC(shareSecret, uid) 前 24 位
 * 无状态：不写映射表，换链接只改 shareSecret，旧链接立刻失效。
 */
export async function shareTokenFor(user) {
    if (!user || !user.shareEnabled || !user.shareSecret) return '';
    const sig = await hmacHex(user.shareSecret, user.uid);
    return `${user.uid}.${sig.slice(0, 24)}`;
}

export async function getShareUser(env, token) {
    const m = /^([a-f0-9]{16})\.([a-f0-9]{24})$/i.exec(String(token || ''));
    if (!m) return null;
    const user = await getUserByUid(env, m[1].toLowerCase());
    if (!user || !user.shareEnabled || !user.shareSecret) return null;
    const expected = await shareTokenFor(user);
    if (!safeEqual(expected, String(token).toLowerCase())) return null;
    return user;
}

export async function setShareToken(env, user, { enabled, rotate }) {
    if (enabled === false) {
        user.shareEnabled = false;
        user.shareSecret = '';
        await saveUser(env, user);
        return '';
    }
    if (!user.shareSecret || rotate) {
        user.shareSecret = randomHex(16);
    }
    user.shareEnabled = true;
    await saveUser(env, user);
    return shareTokenFor(user);
}

/* ---------------- 管理端：会员数据 ---------------- */

export async function createPasswordHash(password) {
    const salt = b64encode(randomBytes(16));
    const passwordHash = await hashPassword(password, salt);
    return { salt, passwordHash, iterations: 100000 };
}

export async function listAllMembers(env) {
    const out = [];
    let cursor;
    do {
        const page = await db(env).list({ prefix: 'manage@member@user@', limit: 500, cursor });
        for (const k of page.keys || []) {
            let raw;
            try {
                raw = await db(env).get(k.name);
            } catch (e) {
                continue;
            }
            if (!raw) continue;
            try {
                out.push(JSON.parse(raw));
            } catch (e) {}
        }
        cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    return out;
}

export async function purgeMemberFiles(env, uid, origin) {
    const list = await getFileIndex(env, uid);
    const ids = list.map((f) => f && f.id).filter(Boolean);
    let deleted = 0;
    let failed = 0;
    if (ids.length && origin) {
        await withAdminSession(env, async (token) => {
            for (const id of ids) {
                try {
                    const res = await fetch(`${origin}/api/manage/delete/${encodeFilePath(id)}`, {
                        method: 'DELETE',
                        headers: { cookie: 'admin_session=' + token },
                    });
                    if (res.ok) deleted++;
                    else failed++;
                } catch (e) {
                    failed++;
                }
            }
        });
    }
    for (const id of ids) {
        try {
            await deleteFileRecord(env, id);
        } catch (e) {}
    }
    await saveFileIndex(env, uid, []);
    return { total: ids.length, deleted, failed };
}

export async function purgeMemberAliases(env, uid) {
    const list = await getAliasIndex(env, uid);
    for (const alias of list) {
        try {
            await deleteAliasRecord(env, alias);
        } catch (e) {}
    }
    await saveAliasIndex(env, uid, []);
    return list.length;
}

export async function deleteMemberSessions(env, uid) {
    let removed = 0;
    let cursor;
    do {
        const page = await db(env).list({ prefix: 'manage@member@session@', limit: 500, cursor });
        for (const k of page.keys || []) {
            let raw;
            try {
                raw = await db(env).get(k.name);
            } catch (e) {
                continue;
            }
            let data = null;
            try {
                data = raw ? JSON.parse(raw) : null;
            } catch (e) {}
            if (data && data.uid === uid) {
                try {
                    await db(env).delete(k.name);
                    removed++;
                } catch (e) {}
            }
        }
        cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    return removed;
}

export async function deleteMemberCompletely(env, user, origin) {
    const files = await purgeMemberFiles(env, user.uid, origin);
    const aliasCount = await purgeMemberAliases(env, user.uid);
    const sessions = await deleteMemberSessions(env, user.uid);
    try {
        await db(env).delete(K.files(user.uid));
        await db(env).delete(K.aliases(user.uid));
        await db(env).delete(`manage@member@uid@${user.uid}`);
        await db(env).delete(K.user(user.username));
    } catch (e) {}
    return { files, aliasCount, sessions };
}
