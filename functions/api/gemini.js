/**
 * Cloudflare Pages Function: /api/gemini
 * Delegates to shared functions/_gemini_core.js so Workers and Pages stay 100% in sync.
 */

import {
  handleGeminiStatus,
  handleGeminiPost
} from '../_gemini_core.js';

export async function onRequestGet(context) {
  return handleGeminiStatus(context.env);
}

export async function onRequestPost(context) {
  return handleGeminiPost(context.request, context.env);
}
