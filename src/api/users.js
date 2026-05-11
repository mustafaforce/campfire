// User profile API — wraps backend /users endpoints.

import { api } from './client.js';

/**
 * Patch the current user's profile. Returns updated user.
 * @param {{nickname?: string, color?: string, mood?: string}} patch
 */
export async function updateMe(patch) {
  const { user } = await api.patch('/users/me', patch);
  return user;
}

/**
 * Fetch a public profile by id. Email + password fields are stripped server-side.
 */
export async function fetchUser(id) {
  const { user } = await api.get(`/users/${id}`);
  return user;
}
