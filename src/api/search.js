// Search API — wraps backend /search endpoint.

import { api } from './client.js';

/**
 * Search campfires and/or messages by trigram similarity.
 * @param {string} q - query (1-100 chars)
 * @param {{type?: 'campfires'|'messages', limit?: number, signal?: AbortSignal}} [opts]
 * @returns {Promise<{campfires?: Array, messages?: Array}>}
 */
export async function search(q, opts = {}) {
  const params = new URLSearchParams({ q });
  if (opts.type) params.set('type', opts.type);
  if (opts.limit) params.set('limit', String(opts.limit));
  return api.get(`/search?${params.toString()}`, { signal: opts.signal });
}
