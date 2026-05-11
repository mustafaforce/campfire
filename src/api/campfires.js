// Campfires API — wraps backend /campfires endpoints.

import { api } from './client.js';

/**
 * List campfires with optional bbox + subject filters.
 * @param {{bbox?: [number,number,number,number], subject?: string, limit?: number}} opts
 */
export async function listCampfires(opts = {}) {
  const params = new URLSearchParams();
  if (opts.bbox && opts.bbox.length === 4) {
    params.set('bbox', opts.bbox.join(','));
  }
  if (opts.subject) params.set('subject', opts.subject);
  if (opts.limit) params.set('limit', String(opts.limit));
  const qs = params.toString();
  const path = qs ? `/campfires?${qs}` : '/campfires';
  const { campfires } = await api.get(path);
  return campfires;
}

export async function getCampfire(id) {
  const { campfire } = await api.get(`/campfires/${id}`);
  return campfire;
}

export async function createCampfire(input) {
  // input: { name, description?, subject, city?, lat, lng, theme?, visibility? }
  const { campfire } = await api.post('/campfires', input);
  return campfire;
}

export async function updateCampfire(id, patch) {
  const { campfire } = await api.patch(`/campfires/${id}`, patch);
  return campfire;
}

export async function archiveCampfire(id) {
  return api.delete(`/campfires/${id}`);
}

export async function joinCampfire(id) {
  return api.post(`/campfires/${id}/join`, {});
}

export async function leaveCampfire(id) {
  return api.post(`/campfires/${id}/leave`, {});
}

export async function trendingCampfires(sort = 'hottest', limit = 20) {
  const { campfires } = await api.get(`/campfires/trending?sort=${sort}&limit=${limit}`);
  return campfires;
}

export async function archivedCampfires(limit = 50) {
  const { campfires } = await api.get(`/campfires/archive?limit=${limit}`);
  return campfires;
}
