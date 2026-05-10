/**
 * Draw the ground/landscape with star field and terrain
 */
export function drawGround(ctx, width, height, camera) {
  // Deep dark background - night sky feel
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, '#080810');
  bgGradient.addColorStop(0.5, '#0a0a14');
  bgGradient.addColorStop(1, '#080810');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Draw star field
  drawStars(ctx, width, height, camera);

  // Draw subtle grid pattern for depth
  const gridSize = 120 * camera.zoom;
  const offsetX = ((-camera.x * camera.zoom) % gridSize + gridSize) % gridSize;
  const offsetY = ((-camera.y * camera.zoom) % gridSize + gridSize) % gridSize;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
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

  // Draw terrain contour lines
  drawTerrain(ctx, width, height, camera);
}

/**
 * Draw stars in the background
 */
function drawStars(ctx, width, height, camera) {
  const seed = Math.floor(camera.x / 500) * 10000 + Math.floor(camera.y / 500);
  const starCount = 200;

  for (let i = 0; i < starCount; i++) {
    const sx = ((i * 137.5 + seed * 73.3) % width + width) % width;
    const sy = ((i * 239.1 + seed * 41.7) % height + height) % height;
    const size = ((i * 31.3) % 3) * 0.5 + 0.5;
    const twinkle = Math.sin(Date.now() * 0.001 + i) * 0.3 + 0.7;
    const brightness = ((i * 17.7) % 40 + 60) * twinkle;

    ctx.fillStyle = `rgba(255, 255, 255, ${brightness / 255 * 0.5})`;
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw subtle terrain contour lines
 */
function drawTerrain(ctx, width, height, camera) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.012)';
  ctx.lineWidth = 1.5;

  const contourSpacing = 200;
  const offset = ((-camera.y * camera.zoom) % contourSpacing + contourSpacing) % contourSpacing;

  for (let y = offset; y < height; y += contourSpacing) {
    ctx.beginPath();
    for (let x = 0; x < width; x += 10) {
      const wx = (x - width / 2) / camera.zoom + camera.x;
      const wave = Math.sin(wx * 0.01) * 20 + Math.sin(wx * 0.003) * 40;
      const py = y + wave * camera.zoom;
      if (x === 0) {
        ctx.moveTo(x, py);
      } else {
        ctx.lineTo(x, py);
      }
    }
    ctx.stroke();
  }
}

/**
 * Draw a beautiful campfire with rich flame animation
 */
export function drawCampfire(ctx, x, y, activity, zoom, time, name, participantCount) {
  const baseSize = 40 * zoom;
  const size = baseSize * (0.5 + activity * 0.5);

  // Skip if too small to see
  if (size < 3) {
    // Just draw a glow dot
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 5);
    glow.addColorStop(0, `rgba(255, 140, 0, ${0.3 * activity})`);
    glow.addColorStop(1, 'rgba(255, 80, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, size * 5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Strong ambient glow
  const glowRadius = size * 6 * activity;
  const glow = ctx.createRadialGradient(x, y + size * 0.3, 0, x, y + size * 0.3, glowRadius);
  const flickerAlpha = 0.15 + Math.sin(time * 4) * 0.03;
  glow.addColorStop(0, `rgba(255, 160, 40, ${flickerAlpha + activity * 0.15})`);
  glow.addColorStop(0.3, `rgba(255, 100, 20, ${flickerAlpha * 0.6 + activity * 0.1})`);
  glow.addColorStop(0.7, `rgba(255, 60, 0, ${flickerAlpha * 0.3})`);
  glow.addColorStop(1, 'rgba(255, 40, 0, 0)');

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y + size * 0.3, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // Ground light pool
  const poolRadius = size * 4;
  const pool = ctx.createRadialGradient(x, y + size * 0.8, 0, x, y + size * 0.8, poolRadius);
  pool.addColorStop(0, `rgba(255, 120, 30, ${0.08 * activity})`);
  pool.addColorStop(0.5, `rgba(200, 80, 10, ${0.04 * activity})`);
  pool.addColorStop(1, 'rgba(100, 40, 0, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.8, poolRadius, poolRadius * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Log base (crossed logs)
  drawLogs(ctx, x, y + size * 0.4, size, activity);

  // Main flames
  drawFlame(ctx, x, y + size * 0.2, size, activity, time, 0);
  drawFlame(ctx, x - size * 0.25, y + size * 0.25, size * 0.7, activity, time, 1);
  drawFlame(ctx, x + size * 0.25, y + size * 0.25, size * 0.7, activity, time, 2);

  // Inner bright core
  const coreGlow = ctx.createRadialGradient(x, y - size * 0.3, 0, x, y - size * 0.3, size * 0.5);
  coreGlow.addColorStop(0, `rgba(255, 255, 200, ${0.6 + Math.sin(time * 6) * 0.15})`);
  coreGlow.addColorStop(0.5, `rgba(255, 220, 100, ${0.3})`);
  coreGlow.addColorStop(1, 'rgba(255, 180, 50, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(x, y - size * 0.3, size * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Draw label
  if (zoom > 0.3) {
    ctx.font = `${Math.max(10, 14 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1;
    ctx.fillText(name, x, y + size + 22 * zoom);
    ctx.shadowBlur = 0;

    if (zoom > 0.6) {
      ctx.font = `${Math.max(9, 11 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillText(`${participantCount} around the fire`, x, y + size + 36 * zoom);
    }
  }
}

/**
 * Draw crossed logs at the base
 */
function drawLogs(ctx, x, y, size, activity) {
  const logLength = size * 1.6;
  const logWidth = size * 0.15;

  ctx.save();
  ctx.translate(x, y);

  // Log 1
  ctx.fillStyle = `rgba(60, 40, 20, ${0.8 + activity * 0.2})`;
  ctx.strokeStyle = `rgba(40, 25, 10, ${0.9})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, logLength * 0.5, logWidth, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Log 2
  ctx.beginPath();
  ctx.ellipse(0, -logWidth * 0.5, logLength * 0.5, logWidth, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Log 3 (smaller, on top)
  ctx.fillStyle = `rgba(70, 45, 25, ${0.7 + activity * 0.3})`;
  ctx.beginPath();
  ctx.ellipse(0, -logWidth, logLength * 0.4, logWidth * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Embers on logs
  const emberCount = Math.floor(activity * 8);
  for (let i = 0; i < emberCount; i++) {
    const ex = (Math.random() - 0.5) * logLength * 0.6;
    const ey = -Math.random() * logWidth * 2;
    const es = 1 + Math.random() * 2;
    const ea = 0.4 + Math.sin(Date.now() * 0.003 + i) * 0.3;

    ctx.fillStyle = `rgba(255, ${100 + Math.random() * 100}, 0, ${ea})`;
    ctx.beginPath();
    ctx.arc(ex, ey, es, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draw a single flame shape with organic animation
 */
function drawFlame(ctx, x, y, size, activity, time, seed) {
  const segments = 8;
  const flicker = Math.sin(time * 3 + seed * 2) * 0.15 + 1;
  const sway = Math.sin(time * 2 + seed) * size * 0.1;

  ctx.save();
  ctx.translate(x + sway, y);

  // Build flame shape
  ctx.beginPath();
  ctx.moveTo(-size * 0.3, 0);

  // Left side going up
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const px = -size * 0.3 * (1 - t) + sway * t * 0.5;
    const py = -size * t * flicker;
    const wave = Math.sin(time * 4 + seed * 3 + t * 5) * size * 0.08 * (1 - t);
    ctx.lineTo(px + wave, py);
  }

  // Top tip
  const tipX = sway * 0.3 + Math.sin(time * 5 + seed) * size * 0.05;
  const tipY = -size * flicker * (0.9 + Math.sin(time * 3 + seed * 2) * 0.1);
  ctx.lineTo(tipX, tipY);

  // Right side going down
  for (let i = segments; i >= 0; i--) {
    const t = i / segments;
    const px = size * 0.3 * (1 - t) + sway * t * 0.5;
    const py = -size * t * flicker;
    const wave = Math.sin(time * 4 + seed * 3 + t * 5 + Math.PI) * size * 0.08 * (1 - t);
    ctx.lineTo(px + wave, py);
  }

  ctx.closePath();

  // Flame gradient
  const flameGrad = ctx.createRadialGradient(0, -size * 0.3, 0, 0, -size * 0.3, size);
  const alpha = 0.7 + activity * 0.3;
  flameGrad.addColorStop(0, `rgba(255, 255, 220, ${alpha})`);
  flameGrad.addColorStop(0.15, `rgba(255, 240, 100, ${alpha})`);
  flameGrad.addColorStop(0.4, `rgba(255, 180, 50, ${alpha * 0.9})`);
  flameGrad.addColorStop(0.7, `rgba(255, 100, 20, ${alpha * 0.6})`);
  flameGrad.addColorStop(1, `rgba(255, 50, 0, ${alpha * 0.2})`);

  ctx.fillStyle = flameGrad;
  ctx.fill();

  // Subtle flame outline for definition
  ctx.strokeStyle = `rgba(255, 200, 80, ${0.15 + activity * 0.1})`;
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw ambient glow around a campfire position
 */
export function drawAmbientGlow(ctx, campfire, camera, canvasWidth, canvasHeight, time) {
  const screenX = (campfire.x - camera.x) * camera.zoom + canvasWidth / 2;
  const screenY = (campfire.y - camera.y) * camera.zoom + canvasHeight / 2;

  const margin = 300;
  if (
    screenX < -margin ||
    screenX > canvasWidth + margin ||
    screenY < -margin ||
    screenY > canvasHeight + margin
  ) {
    return;
  }

  const glowRadius = 150 * camera.zoom * campfire.activity;
  const flicker = Math.sin(time * 3 + campfire.id.charCodeAt(0)) * 0.1 + 1;
  const alpha = 0.06 * campfire.activity * flicker;

  const glow = ctx.createRadialGradient(
    screenX,
    screenY + 20 * camera.zoom,
    0,
    screenX,
    screenY + 20 * camera.zoom,
    glowRadius
  );

  glow.addColorStop(0, `rgba(255, 140, 0, ${alpha})`);
  glow.addColorStop(0.4, `rgba(255, 100, 0, ${alpha * 0.5})`);
  glow.addColorStop(1, 'rgba(255, 60, 0, 0)');

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(screenX, screenY + 20 * camera.zoom, glowRadius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draw floating particles/sparks
 */
export function drawParticles(ctx, particles, camera, canvasWidth, canvasHeight) {
  for (const p of particles) {
    const screenX = (p.x - camera.x) * camera.zoom + canvasWidth / 2;
    const screenY = (p.y - camera.y) * camera.zoom + canvasHeight / 2;

    const size = p.size * camera.zoom * p.life;
    const alpha = p.life * 0.8;

    // Spark glow
    const glow = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, size * 3);
    glow.addColorStop(0, `hsla(${p.hue}, 100%, 70%, ${alpha})`);
    glow.addColorStop(0.5, `hsla(${p.hue}, 100%, 50%, ${alpha * 0.5})`);
    glow.addColorStop(1, `hsla(${p.hue}, 100%, 30%, 0)`);

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(screenX, screenY, size * 3, 0, Math.PI * 2);
    ctx.fill();

    // Spark core
    ctx.fillStyle = `hsla(${p.hue}, 100%, 90%, ${alpha})`;
    ctx.beginPath();
    ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
    ctx.fill();
  }
}
