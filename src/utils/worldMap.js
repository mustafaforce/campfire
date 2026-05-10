/**
 * Simplified continent outlines for canvas-drawn world map.
 * Coordinates are [lng, lat] pairs.
 * Mercator projection converts lat/lng → world x,y.
 */

// Scale factor: world units per degree
const SCALE = 80;
// Center offset so (0,0) maps to Atlantic
const ORIGIN_X = 0;
const ORIGIN_Y = 0;

/**
 * Convert latitude/longitude to world coordinates using Mercator projection
 */
export function latLngToWorld(lat, lng) {
  const x = (lng - ORIGIN_X) * SCALE;
  // Mercator Y: compressed near poles
  const latRad = (lat * Math.PI) / 180;
  const mercY = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  const y = -(mercY * (180 / Math.PI)) * SCALE; // negative because canvas Y goes down
  return { x, y };
}

/**
 * Convert world coordinates back to latitude/longitude
 */
export function worldToLatLng(x, y) {
  const lng = x / SCALE + ORIGIN_X;
  const mercDeg = -y / SCALE;
  const mercRad = (mercDeg * Math.PI) / 180;
  const lat = (2 * Math.atan(Math.exp(mercRad)) - Math.PI / 2) * (180 / Math.PI);
  return { lat, lng };
}

// Simplified continent outlines — arrays of [lng, lat] vertex pairs
// Reduced polygon count for performance while maintaining recognizable shapes

const CONTINENTS = [
  // North America
  {
    name: 'North America',
    paths: [
      [[-168, 72], [-140, 70], [-130, 72], [-120, 75], [-100, 76], [-80, 74], [-60, 68],
       [-55, 52], [-65, 44], [-75, 35], [-80, 32], [-82, 25], [-90, 22], [-97, 20],
       [-105, 22], [-110, 30], [-118, 34], [-122, 37], [-125, 42], [-124, 48],
       [-130, 54], [-140, 58], [-152, 58], [-160, 60], [-165, 65], [-168, 72]],
    ],
  },
  // South America
  {
    name: 'South America',
    paths: [
      [[-80, 10], [-75, 12], [-62, 10], [-52, 4], [-44, -2], [-35, -5], [-35, -10],
       [-38, -15], [-40, -22], [-44, -23], [-48, -28], [-52, -33], [-56, -36],
       [-58, -38], [-62, -40], [-65, -42], [-68, -46], [-70, -50], [-72, -54],
       [-68, -55], [-64, -54], [-62, -52], [-58, -48], [-55, -34], [-48, -25],
       [-44, -15], [-50, -2], [-60, 0], [-68, 2], [-72, 5], [-76, 8], [-80, 10]],
    ],
  },
  // Europe
  {
    name: 'Europe',
    paths: [
      [[-10, 36], [-5, 36], [0, 38], [3, 43], [-2, 44], [-9, 43], [-9, 38], [-10, 36]],
      [[-5, 50], [2, 51], [5, 46], [8, 44], [12, 44], [14, 46], [10, 48],
       [15, 51], [14, 54], [10, 55], [12, 57], [10, 58], [5, 58], [8, 61],
       [5, 62], [12, 64], [15, 68], [20, 70], [25, 71], [30, 70], [32, 65],
       [28, 60], [24, 56], [20, 55], [18, 54], [20, 52], [16, 48], [18, 44],
       [14, 42], [12, 38], [15, 38], [25, 36], [28, 38], [26, 42], [30, 42],
       [35, 45], [40, 42], [42, 44], [44, 48], [40, 50], [36, 54], [30, 56],
       [28, 58], [24, 60], [22, 62], [20, 64], [12, 66], [5, 64], [-5, 58],
       [-8, 55], [-5, 50]],
    ],
  },
  // Africa
  {
    name: 'Africa',
    paths: [
      [[-17, 15], [-15, 11], [-16, 12], [-17, 15]],
      [[-5, 36], [0, 36], [10, 37], [12, 33], [10, 32], [8, 34], [3, 36],
       [-5, 36]],
      [[-17, 15], [-12, 15], [-8, 10], [-5, 5], [0, 6], [2, 5], [10, 2],
       [12, 0], [10, -2], [12, -5], [15, -5], [20, -10], [28, -15],
       [35, -20], [37, -25], [33, -30], [30, -33], [27, -34], [20, -35],
       [18, -32], [15, -28], [12, -18], [10, -12], [8, -5], [5, 0],
       [2, 5], [10, 5], [10, 10], [15, 12], [20, 10], [25, 12],
       [30, 10], [35, 12], [40, 10], [42, 12], [44, 10], [48, 8],
       [50, 12], [44, 12], [38, 15], [35, 20], [32, 22], [34, 27],
       [36, 30], [35, 32], [32, 32], [28, 32], [25, 30], [20, 32],
       [12, 32], [10, 32], [5, 36], [0, 36], [-5, 36], [-8, 33],
       [-12, 28], [-15, 22], [-17, 15]],
    ],
  },
  // Asia (simplified)
  {
    name: 'Asia',
    paths: [
      [[42, 42], [45, 38], [50, 37], [52, 30], [55, 26], [60, 24], [65, 25],
       [68, 24], [72, 20], [75, 15], [78, 8], [80, 12], [85, 15],
       [88, 22], [92, 20], [95, 16], [98, 10], [100, 14], [102, 10],
       [104, 2], [106, -5], [108, -7], [110, -6], [115, -8],
       [118, -5], [120, 0], [118, 5], [120, 10], [121, 18],
       [118, 22], [120, 25], [122, 30], [125, 33], [128, 35],
       [130, 36], [132, 34], [135, 35], [140, 40], [142, 44],
       [145, 48], [142, 52], [135, 55], [130, 50], [128, 42],
       [122, 40], [115, 44], [110, 45], [100, 48], [90, 47],
       [80, 44], [75, 42], [68, 40], [58, 42], [52, 44],
       [48, 46], [44, 44], [42, 42]],
      // Russia (upper portion)
      [[28, 58], [35, 56], [40, 55], [48, 52], [55, 52], [60, 55],
       [65, 54], [70, 55], [75, 55], [80, 52], [85, 55], [90, 55],
       [100, 53], [110, 53], [120, 55], [130, 56], [140, 55],
       [148, 58], [160, 60], [165, 62], [170, 64], [175, 66],
       [180, 68], [180, 72], [170, 70], [160, 68], [150, 66],
       [140, 65], [130, 68], [120, 72], [110, 72], [100, 72],
       [85, 72], [70, 72], [60, 68], [50, 68], [42, 66],
       [35, 64], [30, 62], [28, 58]],
    ],
  },
  // Australia
  {
    name: 'Australia',
    paths: [
      [[115, -12], [120, -14], [125, -14], [130, -12], [135, -12],
       [137, -14], [140, -16], [142, -12], [145, -15], [148, -18],
       [150, -22], [153, -25], [153, -28], [151, -33], [148, -37],
       [145, -38], [140, -38], [136, -35], [132, -34], [128, -32],
       [124, -34], [118, -35], [115, -34], [114, -30], [113, -26],
       [114, -22], [115, -20], [118, -18], [122, -16], [118, -15],
       [115, -12]],
    ],
  },
];

/**
 * Draw world map continents on the canvas
 */
export function drawWorldMap(ctx, camera, width, height) {
  ctx.save();

  for (const continent of CONTINENTS) {
    for (const path of continent.paths) {
      ctx.beginPath();
      let started = false;

      for (const [lng, lat] of path) {
        const world = latLngToWorld(lat, lng);
        const sx = (world.x - camera.x) * camera.zoom + width / 2;
        const sy = (world.y - camera.y) * camera.zoom + height / 2;

        if (!started) {
          ctx.moveTo(sx, sy);
          started = true;
        } else {
          ctx.lineTo(sx, sy);
        }
      }

      ctx.closePath();

      // Fill continents with subtle dark color
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.fill();

      // Stroke outlines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // Draw lat/lng grid lines (subtle)
  if (camera.zoom > 0.15) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.02, 0.01 * camera.zoom)})`;
    ctx.lineWidth = 0.5;

    // Longitude lines every 30 degrees
    for (let lng = -180; lng <= 180; lng += 30) {
      ctx.beginPath();
      for (let lat = -80; lat <= 80; lat += 5) {
        const world = latLngToWorld(lat, lng);
        const sx = (world.x - camera.x) * camera.zoom + width / 2;
        const sy = (world.y - camera.y) * camera.zoom + height / 2;
        if (lat === -80) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Latitude lines every 30 degrees
    for (let lat = -60; lat <= 75; lat += 30) {
      ctx.beginPath();
      for (let lng = -180; lng <= 180; lng += 5) {
        const world = latLngToWorld(lat, lng);
        const sx = (world.x - camera.x) * camera.zoom + width / 2;
        const sy = (world.y - camera.y) * camera.zoom + height / 2;
        if (lng === -180) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
  }

  ctx.restore();
}
