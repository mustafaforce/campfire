// Messages API — wraps backend /campfires/:id/messages and /messages/:id endpoints.

import { api } from './client.js';

/**
 * Fetch recent messages for a campfire (chronological order).
 * @param {string} campfireId
 * @param {{ before?: string, limit?: number }} opts
 */
export async function listMessages(campfireId, opts = {}) {
  const params = new URLSearchParams();
  if (opts.before) params.set('before', opts.before);
  if (opts.limit) params.set('limit', String(opts.limit));
  const qs = params.toString();
  const path = `/campfires/${campfireId}/messages${qs ? '?' + qs : ''}`;
  const { messages } = await api.get(path);
  return messages;
}

export async function sendMessage(campfireId, text, replyToId) {
  const body = { text };
  if (replyToId) body.reply_to_id = replyToId;
  const { message } = await api.post(`/campfires/${campfireId}/messages`, body);
  return message;
}

export async function deleteMessage(messageId) {
  return api.delete(`/messages/${messageId}`);
}

export async function pinMessage(messageId) {
  return api.post(`/messages/${messageId}/pin`, {});
}

export async function unpinMessage(messageId) {
  return api.delete(`/messages/${messageId}/pin`);
}

export async function addReaction(messageId, emoji) {
  return api.post(`/messages/${messageId}/reactions`, { emoji });
}

export async function removeReaction(messageId, emoji) {
  return api.delete(`/messages/${messageId}/reactions/${encodeURIComponent(emoji)}`);
}
