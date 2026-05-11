// Auth API calls — wraps the backend /auth/* endpoints.

import { api, setToken } from './client.js';

/**
 * Sign up a new user. On success: stores JWT, returns user.
 * Throws ApiError on failure (e.g. 409 CONFLICT for duplicate email).
 */
export async function signUp(email, password, nickname, color) {
  const result = await api.post('/auth/signup', { email, password, nickname, color });
  setToken(result.accessToken);
  return result.user;
}

/**
 * Sign in an existing user. On success: stores JWT, returns user.
 * Throws ApiError on failure (e.g. 401 UNAUTHORIZED for wrong creds).
 */
export async function signIn(email, password) {
  const result = await api.post('/auth/signin', { email, password });
  setToken(result.accessToken);
  return result.user;
}

/**
 * Fetch the current authenticated user using the stored JWT.
 * Returns null if no token or token is rejected.
 */
export async function fetchMe() {
  try {
    const { user } = await api.get('/auth/me');
    return user;
  } catch {
    return null;
  }
}

/**
 * Sign out — clears the JWT locally. Server-side is stateless for now.
 */
export async function signOut() {
  try {
    await api.post('/auth/signout');
  } catch {
    // ignore — local cleanup still happens
  }
  setToken(null);
}
