/**
 * Linear interpolation
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Clamp a value between min and max
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Ease-in-out cubic function
 */
export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Get distance between two points
 */
export function distance(x1, y1, x2, y2) {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

/**
 * Convert world coordinates to screen coordinates
 */
export function worldToScreen(wx, wy, camera, canvasWidth, canvasHeight) {
  const screenX = (wx - camera.x) * camera.zoom + canvasWidth / 2;
  const screenY = (wy - camera.y) * camera.zoom + canvasHeight / 2;
  return { x: screenX, y: screenY };
}

/**
 * Convert screen coordinates to world coordinates
 */
export function screenToWorld(sx, sy, camera, canvasWidth, canvasHeight) {
  const worldX = (sx - canvasWidth / 2) / camera.zoom + camera.x;
  const worldY = (sy - canvasHeight / 2) / camera.zoom + camera.y;
  return { x: worldX, y: worldY };
}

// Re-export projection functions for convenience
export { latLngToWorld, worldToLatLng } from './worldMap.js';
