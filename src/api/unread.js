// Unread API — wraps backend /unread + mark-read endpoints.

import { api } from './client.js';

/**
 * Fetch all unread counts for the current user.
 * Returns map { campfireId: count }.
 */
export async function fetchUnread() {
  const { unread } = await api.get('/unread');
  return unread || {};
}

/**
 * Mark a campfire as read (zeros unread count server-side).
 */
export async function markRead(campfireId) {
  await api.post(`/campfires/${campfireId}/read`);
}
