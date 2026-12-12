export async function onRequest(context) {
    try {
        return await context.next();
    } catch (e) {
        return new Response(JSON.stringify({
            ok: false,
            error: 'INTERNAL',
            message: String((e && e.message) || e),
            stack: String((e && e.stack) || '').split('\n').slice(0, 6).join('\n'),
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
        });
    }
}
