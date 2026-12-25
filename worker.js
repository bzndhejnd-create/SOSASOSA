/**
 * Cloudflare Worker entry point for OpportunityAI
 * - Serves static site files via env.ASSETS
 * - Handles /api/gemini securely using secret env.GEMINI_API_KEY
 */

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

async function handleGeminiApi(request, env) {
  if (request.method === 'GET') {
    return jsonResponse({
      available: Boolean(env && env.GEMINI_API_KEY),
      model: GEMINI_MODEL
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const apiKey = env && env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      { error: 'GEMINI_API_KEY is not configured in Cloudflare Runtime variables and secrets.' },
      503
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch (err) {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const systemPrompt = typeof payload.systemPrompt === 'string' ? payload.systemPrompt.slice(0, 6000) : '';
  const contents = Array.isArray(payload.contents) ? payload.contents.slice(-8) : [];

  if (contents.length === 0) {
    return jsonResponse({ error: 'Empty conversation contents.' }, 400);
  }

  const upstreamUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const upstreamResp = await fetch(upstreamUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 700
        }
      })
    });

    const data = await upstreamResp.json();
    if (!upstreamResp.ok) {
      const msg = data?.error?.message || `Upstream Gemini HTTP ${upstreamResp.status}`;
      return jsonResponse({ error: msg }, upstreamResp.status);
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return jsonResponse({ error: 'Empty response from Gemini.' }, 502);
    }

    return jsonResponse({ text: text.trim(), model: GEMINI_MODEL });
  } catch (err) {
    return jsonResponse({ error: err.message || 'Failed to reach Gemini API.' }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/gemini') {
      return handleGeminiApi(request, env);
    }
    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  }
};
