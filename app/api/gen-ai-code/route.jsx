import { GenAiCode } from '@/configs/AiModel';

export async function POST(req) {
    const { prompt, model } = await req.json();

    try {
        const encoder = new TextEncoder();

        if (model && model.startsWith('ollama:')) {
            const ollamaModelName = model.replace('ollama:', '');

            const response = await fetch('http://127.0.0.1:11434/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: ollamaModelName,
                    prompt: prompt,
                    stream: true,
                    format: 'json'
                })
            });

            if (!response.ok) {
                throw new Error('Failed to generate code with Ollama');
            }

            const stream = new ReadableStream({
                async start(controller) {
                    const reader = response.body.getReader();
                    const decoder = new TextDecoder();
                    let fullText = '';

                    try {
                        while (true) {
                            const { done, value } = await reader.read();
                            if (done) break;

                            const chunkText = decoder.decode(value);
                            const lines = chunkText.split('\n').filter(l => l.trim().length > 0);

                            for (const line of lines) {
                                try {
                                    const parsed = JSON.parse(line);
                                    if (parsed.response) {
                                        fullText += parsed.response;
                                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk: parsed.response })}\n\n`));
                                    }
                                } catch (e) {
                                    // Ignore JSON parse errors for incomplete chunks
                                }
                            }
                        }

                        try {
                            const parsedData = JSON.parse(fullText);
                            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ final: parsedData, done: true })}\n\n`));
                        } catch (e) {
                            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Invalid JSON response', done: true })}\n\n`));
                        }
                        controller.close();
                    } catch (e) {
                        console.error('[Ollama Gen Code Stream Error]', e.message);
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: e.message || 'Code generation failed' })}\n\n`));
                        controller.close();
                    }
                }
            });

            return new Response(stream, {
                headers: {
                    'Content-Type': 'text/event-stream',
                    'Cache-Control': 'no-cache',
                    'Connection': 'keep-alive',
                },
            });

        } else {
            // Default to Gemini
            const result = await GenAiCode.sendMessageStream(prompt);

            const stream = new ReadableStream({
                async start(controller) {
                    try {
                        let fullText = '';
                        for await (const chunk of result.stream) {
                            const chunkText = chunk.text();
                            fullText += chunkText;
                            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk: chunkText })}\n\n`));
                        }
                        // Send final complete response
                        try {
                            const parsedData = JSON.parse(fullText);
                            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ final: parsedData, done: true })}\n\n`));
                        } catch (e) {
                            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Invalid JSON response', done: true })}\n\n`));
                        }
                        controller.close();
                    } catch (e) {
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: e.message || 'Code generation failed' })}\n\n`));
                        controller.close();
                    }
                },
            });

            return new Response(stream, {
                headers: {
                    'Content-Type': 'text/event-stream',
                    'Cache-Control': 'no-cache',
                    'Connection': 'keep-alive',
                },
            });
        }
    } catch (e) {
        return new Response(JSON.stringify({ error: e.message || 'Code generation failed' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}