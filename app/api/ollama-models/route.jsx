export async function GET() {
    try {
        const response = await fetch('http://127.0.0.1:11434/api/tags');
        const data = await response.json();
        return new Response(JSON.stringify(data), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (e) {
        console.error('[Ollama Models Error]', e.message);
        return new Response(JSON.stringify({ error: 'Failed to fetch Ollama models', details: e.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
