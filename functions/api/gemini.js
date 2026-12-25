/**
 * Cloudflare Pages Function: /api/gemini
 * Keeps GEMINI_API_KEY secret in Cloudflare environment variables.
 *
 * GET  /api/gemini -> { available: boolean, model: string }
 * POST /api/gemini -> proxies chat request to Google Gemini API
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

export async function onRequestGet(context) {
  const hasKey = Boolean(context.env && context.env.GEMINI_API_KEY);
  return jsonResponse({
    available: hasKey,
    model: GEMINI_MODEL
  });
}

export async function onRequestPost(context) {
  const apiKey = context.env && context.env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      { error: 'GEMINI_API_KEY is not configured in Cloudflare Pages environment variables.' },
      503
    );
  }

  let payload;
  try {
    payload = await context.request.json();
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
