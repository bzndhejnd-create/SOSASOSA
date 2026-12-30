/**
 * Cloudflare Worker entry point for OpportunityAI
 * Delegates /api/gemini to shared functions/_gemini_core.js and serves static assets with security headers.
 */

import {
  handleGeminiStatus,
  handleGeminiPost,
  jsonResponse,
  withSecurityHeaders
} from './functions/_gemini_core.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/gemini') {
      if (request.method === 'GET') {
        return handleGeminiStatus(env);
      }
      if (request.method === 'POST') {
        return handleGeminiPost(request, env);
      }
      return jsonResponse({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST' });
    }
    if (env && env.ASSETS) {
      const resp = await env.ASSETS.fetch(request);
      return withSecurityHeaders(resp);
    }
    return withSecurityHeaders(new Response('Not Found', { status: 404 }));
  }
};
