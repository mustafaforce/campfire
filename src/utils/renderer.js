import { lerp } from './math.js';

/**
 * Draw the ground/landscape
 */
export function drawGround(ctx, width, height, camera) {
  // Dark background - Uber Black inspired
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, width, height);

  // Draw subtle grid pattern for depth
  const gridSize = 100 * camera.zoom;
  const offsetX = ((-camera.x * camera.zoom) % gridSize + gridSize) % gridSize;
  const offsetY = ((-camera.y * camera.zoom) % gridSize + gridSize) % gridSize;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;

  for (let x = offsetX; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = offsetY; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

/**
 * Draw a campfire with glow effect
 */
export function drawCampfire(ctx, x, y, activity, zoom, time, name, participantCount) {
  const baseSize = 30 * zoom;
  const activitySize = baseSize * (0.5 + activity * 0.5);

  // Glow radius based on activity
  const glowRadius = activitySize * 4 * activity;

  // Draw glow
  const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
  const hue = 20 + activity * 20; // Orange to yellow
  const alpha = 0.15 + activity * 0.2;

  glowGradient.addColorStop(0, `hsla(${hue}, 100%, 60%, ${alpha})`);
  glowGradient.addColorStop(0.5, `hsla(${hue}, 100%, 40%, ${alpha * 0.5})`);
  glowGradient.addColorStop(1, `hsla(${hue}, 100%, 20%, 0)`);

  ctx.fillStyle = glowGradient;
  ctx.beginPath();
  ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // Draw fire base (logs)
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.ellipse(x, y + activitySize * 0.3, activitySize * 0.6, activitySize * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw fire flames with animation
  const flameCount = 3 + Math.floor(activity * 3);
  for (let i = 0; i < flameCount; i++) {
    const angle = (i / flameCount) * Math.PI * 2 + time * 2 + i;
    const flicker = Math.sin(time * 3 + i * 1.5) * 0.2 + 1;
    const flameHeight = activitySize * (0.8 + Math.random() * 0.4) * flicker;
    const flameWidth = activitySize * 0.3;

    const fx = x + Math.cos(angle) * activitySize * 0.2;
    const fy = y - flameHeight * 0.5;

    const flameGradient = ctx.createRadialGradient(fx, fy, 0, fx, fy, flameWidth);
    flameGradient.addColorStop(0, `hsla(${hue}, 100%, 70%, ${0.8 + activity * 0.2})`);
    flameGradient.addColorStop(0.5, `hsla(${hue - 10}, 100%, 50%, 0.6)`);
    flameGradient.addColorStop(1, `hsla(${hue - 20}, 100%, 30%, 0)`);

    ctx.fillStyle = flameGradient;
    ctx.beginPath();
    ctx.ellipse(fx, fy, flameWidth, flameHeight, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw sparks for very active fires
  if (activity > 0.7) {
    const sparkCount = Math.floor(activity * 5);
    for (let i = 0; i < sparkCount; i++) {
      const sparkAngle = time * 2 + i * 1.3;
      const sparkDist = activitySize * (0.5 + Math.sin(time + i) * 0.5);
      const sx = x + Math.cos(sparkAngle) * sparkDist;
      const sy = y - sparkDist * 0.5 - Math.abs(Math.sin(time * 3 + i)) * activitySize;
      const sparkSize = (1 + Math.sin(time * 5 + i)) * 1.5;

      ctx.fillStyle = `hsla(${hue + 20}, 100%, 80%, ${0.6 + Math.sin(time + i) * 0.4})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sparkSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw label if zoomed in enough
  if (zoom > 0.5) {
    ctx.font = `${Math.max(10, 14 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(name, x, y + activitySize + 20 * zoom);

    // Participant count
    ctx.font = `${Math.max(8, 11 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fillText(`${participantCount} around the fire`, x, y + activitySize + 35 * zoom);
  }
}

/**
 * Draw embers (dying fire)
 */
export function drawEmbers(ctx, x, y, activity, zoom, time) {
  if (activity > 0.3) return;

  const emberCount = Math.floor((1 - activity / 0.3) * 8);
  for (let i = 0; i < emberCount; i++) {
    const angle = (i / emberCount) * Math.PI * 2 + time;
    const dist = 20 * zoom * (0.5 + Math.sin(time + i) * 0.5);
    const ex = x + Math.cos(angle) * dist;
    const ey = y + Math.sin(angle) * dist * 0.5;

    const glow = ctx.createRadialGradient(ex, ey, 0, ex, ey, 3 * zoom);
    glow.addColorStop(0, `hsla(15, 100%, 50%, ${0.3 + Math.sin(time * 2 + i) * 0.2})`);
    glow.addColorStop(1, 'hsla(15, 100%, 30%, 0)');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ex, ey, 3 * zoom, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw avatars around a campfire
 */
export function drawAvatars(ctx, x, y, count, zoom, time) {
  const radius = 50 * zoom;
  const avatarSize = 12 * zoom;

  for (let i = 0; i < count; i++) {
    const angle = (i / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2 + Math.sin(time + i) * 0.1;
    const ax = x + Math.cos(angle) * radius;
    const ay = y + Math.sin(angle) * radius;

    // Avatar circle
    const hue = (i * 137.5) % 360;
    ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
    ctx.beginPath();
    ctx.arc(ax, ay, avatarSize, 0, Math.PI * 2);
    ctx.fill();

    // Avatar glow
    ctx.fillStyle = `hsla(${hue}, 70%, 50%, 0.2)`;
    ctx.beginPath();
    ctx.arc(ax, ay, avatarSize * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
