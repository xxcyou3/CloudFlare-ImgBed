import { getAliasRecord, getFileRecord, encodeFilePath } from '../utils/userSystem.js';

const textHeaders = {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex',
};

export async function onRequest(context) {
    const { request, env, params } = context;
    if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405, headers: textHeaders });
    }

    let alias = params.path || '';
    if (Array.isArray(alias)) alias = alias.join('/');
    try {
        alias = decodeURIComponent(String(alias));
    } catch (e) {}
    alias = String(alias).replace(/\/+$/, '').trim().toLowerCase();

    if (!alias) {
        return new Response('Link not found', { status: 404, headers: textHeaders });
    }

    const rec = await getAliasRecord(env, alias);
    if (!rec) {
        return new Response('Link not found', { status: 404, headers: textHeaders });
    }

    const file = await getFileRecord(env, rec.id);
    if (!file) {
        return new Response('Target file has been deleted. The owner can update this link.', {
            status: 404,
            headers: textHeaders,
        });
    }

    return new Response(null, {
        status: 302,
        headers: {
            Location: `/file/${encodeFilePath(rec.id)}`,
            'Cache-Control': 'no-store, max-age=0',
            'X-Robots-Tag': 'noindex',
        },
    });
}
