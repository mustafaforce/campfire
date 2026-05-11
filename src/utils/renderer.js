import { drawWorldMap } from './worldMap.js';

/**
 * Draw the ground with day/night and weather effects
 */
export function drawGround(ctx, width, height, camera, isNight, weather) {
  const nightAlpha = isNight ? 0.35 : 0;
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  const dark = isNight ? '#040408' : '#080810';
  const mid = isNight ? '#060610' : '#0a0a14';
  bgGradient.addColorStop(0, dark);
  bgGradient.addColorStop(0.5, mid);
  bgGradient.addColorStop(1, dark);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  drawStars(ctx, width, height, camera, isNight);

  // Grid
  const gridSize = 120 * camera.zoom;
  const offsetX = ((-camera.x * camera.zoom) % gridSize + gridSize) % gridSize;
  const offsetY = ((-camera.y * camera.zoom) % gridSize + gridSize) % gridSize;
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.015 - nightAlpha * 0.01})`;
  ctx.lineWidth = 1;
  for (let x = offsetX; x < width; x += gridSize) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
  for (let y = offsetY; y < height; y += gridSize) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }

  drawTerrain(ctx, width, height, camera);

  // World map continents
  drawWorldMap(ctx, camera, width, height);

  // Night overlay
  if (isNight) {
    const nightOverlay = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.7);
    nightOverlay.addColorStop(0, 'rgba(4, 4, 8, 0)');
    nightOverlay.addColorStop(0.6, 'rgba(4, 4, 8, 0.05)');
    nightOverlay.addColorStop(1, 'rgba(4, 4, 8, 0.25)');
    ctx.fillStyle = nightOverlay;
    ctx.fillRect(0, 0, width, height);
  }

  // Weather effects
  if (weather.type === 'rain' && weather.intensity > 0) {
    ctx.strokeStyle = `rgba(180, 200, 220, ${0.08 * weather.intensity})`;
    ctx.lineWidth = 1;
    const t = Date.now() * 0.006;
    for (let i = 0; i < 60 * weather.intensity; i++) {
      const rx = (i * 371.9 + t * 100) % width;
      const ry = (i * 293.7 + t * 250) % height;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 3 + Math.sin(t + i), ry + 12);
      ctx.stroke();
    }
  }
}

function drawStars(ctx, width, height, camera, isNight) {
  if (!isNight) return;
  const seed = Math.floor(camera.x / 500) * 10000 + Math.floor(camera.y / 500);
  for (let i = 0; i < 250; i++) {
    const sx = ((i * 137.5 + seed * 73.3) % width + width) % width;
    const sy = ((i * 239.1 + seed * 41.7) % height + height) % height;
    const size = ((i * 31.3) % 3) * 0.5 + 0.5;
    const twinkle = Math.sin(Date.now() * 0.001 + i) * 0.3 + 0.7;
    const brightness = ((i * 17.7) % 40 + 60) * twinkle;
    ctx.fillStyle = `rgba(255, 255, 255, ${brightness / 255 * 0.7})`;
    ctx.beginPath(); ctx.arc(sx, sy, size, 0, Math.PI * 2); ctx.fill();
  }
}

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
      if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }
}

/**
 * Draw footprint trails between campfires
 */
export function drawFootprints(ctx, trails, campfires, camera, width, height) {
  for (const trail of trails) {
    const from = campfires.find(c => c.id === trail.fromId);
    const to = campfires.find(c => c.id === trail.toId);
    if (!from || !to) continue;

    const fx = (from.x - camera.x) * camera.zoom + width / 2;
    const fy = (from.y - camera.y) * camera.zoom + height / 2;
    const tx = (to.x - camera.x) * camera.zoom + width / 2;
    const ty = (to.y - camera.y) * camera.zoom + height / 2;

    const lineAlpha = 0.06 + trail.intensity * 0.06;
    ctx.strokeStyle = `rgba(255, 180, 100, ${lineAlpha})`;
    ctx.lineWidth = 2 * camera.zoom * (0.3 + trail.intensity * 0.7);

    // Dashed line with dots along the path
    ctx.setLineDash([4 * camera.zoom, 8 * camera.zoom]);
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw dots along path
    const dx = tx - fx, dy = ty - fy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const steps = Math.floor(dist / (30 * camera.zoom));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = fx + dx * t;
      const py = fy + dy * t;
      const dotAlpha = 0.1 + Math.sin(t * Math.PI + Date.now() * 0.002) * 0.05;
      ctx.fillStyle = `rgba(255, 200, 150, ${dotAlpha * trail.intensity})`;
      ctx.beginPath(); ctx.arc(px, py, 2 * camera.zoom, 0, Math.PI * 2); ctx.fill();
    }
  }
}

/**
 * Draw constellation cluster labels
 */
export function drawConstellations(ctx, campfires, clusters, camera, width, height, zoom) {
  if (zoom > 0.5) return;
  const clusterMap = {};
  for (const cf of campfires) {
    if (!cf.cluster) continue;
    if (!clusterMap[cf.cluster]) clusterMap[cf.cluster] = [];
    clusterMap[cf.cluster].push(cf);
  }

  for (const [cluster, fires] of Object.entries(clusterMap)) {
    if (fires.length < 2) continue;
    const avgX = fires.reduce((s, f) => s + f.x, 0) / fires.length;
    const avgY = fires.reduce((s, f) => s + f.y, 0) / fires.length;
    const sx = (avgX - camera.x) * camera.zoom + width / 2;
    const sy = (avgY - camera.y) * camera.zoom + height / 2;

    if (sx < -200 || sx > width + 200 || sy < -200 || sy > height + 200) continue;

    // Constellation lines between fires in cluster
    ctx.strokeStyle = `rgba(200, 220, 255, ${0.04 + Math.sin(Date.now() * 0.001 + cluster.charCodeAt(0)) * 0.02})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([3 * zoom, 6 * zoom]);
    for (let i = 0; i < fires.length; i++) {
      for (let j = i + 1; j < fires.length; j++) {
        const fi = fires[i], fj = fires[j];
        const fisx = (fi.x - camera.x) * camera.zoom + width / 2;
        const fiz = (fi.y - camera.y) * camera.zoom + height / 2;
        const fjsx = (fj.x - camera.x) * camera.zoom + width / 2;
        const fjz = (fj.y - camera.y) * camera.zoom + height / 2;
        ctx.beginPath(); ctx.moveTo(fisx, fiz); ctx.lineTo(fjsx, fjz); ctx.stroke();
      }
    }
    ctx.setLineDash([]);

    // Cluster name
    const displayName = clusters[cluster] || cluster;
    ctx.font = `${Math.max(10, 14 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(200, 220, 255, ${0.3 + Math.sin(Date.now() * 0.001) * 0.1})`;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 6;
    ctx.fillText(`✦ ${displayName}`, sx, sy - 20 * zoom);
    ctx.shadowBlur = 0;
  }
}

/**
 * Draw a campfire
 */
export function drawCampfire(ctx, x, y, activity, zoom, time, name, participantCount, isNight, ghostMessage, themeColors, city) {
  const isGhost = !!ghostMessage;
  const ghostAlpha = isGhost ? 0.35 : 1;
  // Fire size scales more with activity: low=30%, high=120% of base
  const baseSize = 40 * zoom;
  const size = baseSize * (0.3 + activity * 0.9);

  if (size < 3) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 5);
    glow.addColorStop(0, `rgba(255, 140, 0, ${0.3 * activity * ghostAlpha})`);
    glow.addColorStop(1, 'rgba(255, 80, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, size * 5, 0, Math.PI * 2); ctx.fill();
    return;
  }

  ctx.globalAlpha = ghostAlpha;

  // Night bonus glow
  const nightMultiplier = isNight ? 1.4 : 1;

  const glowRadius = size * 6 * activity * nightMultiplier;
  const glow = ctx.createRadialGradient(x, y + size * 0.3, 0, x, y + size * 0.3, glowRadius);
  const flickerAlpha = 0.15 * nightMultiplier + Math.sin(time * 4) * 0.03;
  glow.addColorStop(0, `rgba(255, 160, 40, ${flickerAlpha + activity * 0.15 * nightMultiplier})`);
  glow.addColorStop(0.3, `rgba(255, 100, 20, ${(flickerAlpha * 0.6 + activity * 0.1) * nightMultiplier})`);
  glow.addColorStop(0.7, `rgba(255, 60, 0, ${flickerAlpha * 0.3 * nightMultiplier})`);
  glow.addColorStop(1, 'rgba(255, 40, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y + size * 0.3, glowRadius, 0, Math.PI * 2); ctx.fill();

  // Ground light pool
  const poolRadius = size * 4;
  const pool = ctx.createRadialGradient(x, y + size * 0.8, 0, x, y + size * 0.8, poolRadius);
  pool.addColorStop(0, `rgba(255, 120, 30, ${0.08 * activity * nightMultiplier})`);
  pool.addColorStop(0.5, `rgba(200, 80, 10, ${0.04 * activity * nightMultiplier})`);
  pool.addColorStop(1, 'rgba(100, 40, 0, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(x, y + size * 0.8, poolRadius, poolRadius * 0.4, 0, 0, Math.PI * 2); ctx.fill();

  drawLogs(ctx, x, y + size * 0.4, size, activity, isGhost);

  drawFlame(ctx, x, y + size * 0.2, size, activity, time, 0, themeColors);
  drawFlame(ctx, x - size * 0.25, y + size * 0.25, size * 0.7, activity, time, 1, themeColors);
  drawFlame(ctx, x + size * 0.25, y + size * 0.25, size * 0.7, activity, time, 2, themeColors);

  const coreGlow = ctx.createRadialGradient(x, y - size * 0.3, 0, x, y - size * 0.3, size * 0.5);
  coreGlow.addColorStop(0, `rgba(255, 255, 200, ${(0.6 + Math.sin(time * 6) * 0.15) * ghostAlpha})`);
  coreGlow.addColorStop(0.5, 'rgba(255, 220, 100, 0.3)');
  coreGlow.addColorStop(1, 'rgba(255, 180, 50, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath(); ctx.arc(x, y - size * 0.3, size * 0.5, 0, Math.PI * 2); ctx.fill();

  ctx.globalAlpha = 1;

  // Ghost message label
  if (ghostMessage) {
    ctx.font = `${Math.max(9, 11 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(200, 220, 255, 0.3)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 4;
    ctx.fillText(`"${ghostMessage.text.substring(0, 25)}..."`, x, y + size + 50 * zoom);
    ctx.fillText(`${ghostMessage.user} was here`, x, y + size + 64 * zoom);
    ctx.shadowBlur = 0;
  }

  // Label
  if (zoom > 0.3) {
    ctx.font = `${Math.max(10, 14 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = isGhost ? 'rgba(200, 220, 255, 0.4)' : '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 1;
    ctx.fillText(isGhost ? `${name} (ghost)` : name, x, y + size + 22 * zoom);
    ctx.shadowBlur = 0;

    if (zoom > 0.6) {
      ctx.font = `${Math.max(9, 11 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillText(`${participantCount} around the fire`, x, y + size + 36 * zoom);
    }
  }

  // City label — visible at low zoom when name is hidden
  if (city && zoom <= 0.3 && zoom > 0.04) {
    ctx.font = `${Math.max(8, 10 * zoom * 3)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(200, 210, 230, ${0.5 + activity * 0.3})`;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 3;
    ctx.fillText(`📍 ${city}`, x, y + size + 16 * zoom * 3);
    ctx.shadowBlur = 0;
  }
}

function drawLogs(ctx, x, y, size, activity, isGhost) {
  const alpha = isGhost ? 0.3 : 1;
  const logLength = size * 1.6;
  const logWidth = size * 0.15;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = `rgba(60, 40, 20, ${0.8 + activity * 0.2})`;
  ctx.strokeStyle = `rgba(40, 25, 10, ${0.9})`;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(0, 0, logLength * 0.5, logWidth, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -logWidth * 0.5, logLength * 0.5, logWidth, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = `rgba(70, 45, 25, ${0.7 + activity * 0.3})`;
  ctx.beginPath(); ctx.ellipse(0, -logWidth, logLength * 0.4, logWidth * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

function drawFlame(ctx, x, y, size, activity, time, seed, themeColors) {
  const segments = 8;
  const flicker = Math.sin(time * 3 + seed * 2) * 0.15 + 1;
  const sway = Math.sin(time * 2 + seed) * size * 0.1;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.beginPath();
  ctx.moveTo(-size * 0.3, 0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const px = -size * 0.3 * (1 - t) + sway * t * 0.5;
    const py = -size * t * flicker;
    const wave = Math.sin(time * 4 + seed * 3 + t * 5) * size * 0.08 * (1 - t);
    ctx.lineTo(px + wave, py);
  }
  const tipX = sway * 0.3 + Math.sin(time * 5 + seed) * size * 0.05;
  const tipY = -size * flicker * (0.9 + Math.sin(time * 3 + seed * 2) * 0.1);
  ctx.lineTo(tipX, tipY);
  for (let i = segments; i >= 0; i--) {
    const t = i / segments;
    const px = size * 0.3 * (1 - t) + sway * t * 0.5;
    const py = -size * t * flicker;
    const wave = Math.sin(time * 4 + seed * 3 + t * 5 + Math.PI) * size * 0.08 * (1 - t);
    ctx.lineTo(px + wave, py);
  }
  ctx.closePath();

  const flameGrad = ctx.createRadialGradient(0, -size * 0.3, 0, 0, -size * 0.3, size);
  const alpha = 0.7 + activity * 0.3;

  // Use theme colors if available
  if (themeColors) {
    const inner = hexToRgb(themeColors.inner);
    const mid = hexToRgb(themeColors.mid);
    const outer = hexToRgb(themeColors.outer);
    flameGrad.addColorStop(0, `rgba(255, 255, 240, ${alpha})`);
    flameGrad.addColorStop(0.15, `rgba(${inner.r}, ${inner.g}, ${inner.b}, ${alpha})`);
    flameGrad.addColorStop(0.4, `rgba(${mid.r}, ${mid.g}, ${mid.b}, ${alpha * 0.9})`);
    flameGrad.addColorStop(0.7, `rgba(${outer.r}, ${outer.g}, ${outer.b}, ${alpha * 0.6})`);
    flameGrad.addColorStop(1, `rgba(${outer.r}, ${outer.g}, ${outer.b}, ${alpha * 0.2})`);
  } else {
    flameGrad.addColorStop(0, `rgba(255, 255, 220, ${alpha})`);
    flameGrad.addColorStop(0.15, `rgba(255, 240, 100, ${alpha})`);
    flameGrad.addColorStop(0.4, `rgba(255, 180, 50, ${alpha * 0.9})`);
    flameGrad.addColorStop(0.7, `rgba(255, 100, 20, ${alpha * 0.6})`);
    flameGrad.addColorStop(1, `rgba(255, 50, 0, ${alpha * 0.2})`);
  }
  ctx.fillStyle = flameGrad;
  ctx.fill();
  ctx.restore();
}

export function drawAvatars(ctx, screenX, screenY, userList, zoom, time, selectedAvatarId) {
  const count = userList.length;
  const radius = 65 * zoom;
  const avatarSize = 14 * zoom;

  for (let i = 0; i < count; i++) {
    const angle = (i / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2 + Math.sin(time * 0.5 + i) * 0.05;
    const ax = screenX + Math.cos(angle) * radius;
    const ay = screenY + Math.sin(angle) * radius;
    const user = userList[i];
    const isSelected = selectedAvatarId === user.id;

    if (isSelected) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + Math.sin(time * 4) * 0.05})`;
      ctx.beginPath(); ctx.arc(ax, ay, avatarSize + 4, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = user.color;
    ctx.beginPath(); ctx.arc(ax, ay, avatarSize, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath(); ctx.arc(ax - avatarSize * 0.25, ay - avatarSize * 0.25, avatarSize * 0.4, 0, Math.PI * 2); ctx.fill();

    if (zoom > 0.5) {
      ctx.font = `bold ${Math.max(8, 10 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillText(user.nickname[0].toUpperCase(), ax, ay);
    }

    if (zoom > 0.8) {
      ctx.font = `${Math.max(8, 9 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 3;
      ctx.fillText(user.nickname, ax, ay + avatarSize + 4);
      ctx.shadowBlur = 0;
    }
  }
}

export function drawSpeechBubbles(ctx, screenX, screenY, userList, bubbles, zoom) {
  const count = userList.length;
  const radius = 65 * zoom;
  const avatarSize = 14 * zoom;

  for (const bubble of bubbles) {
    const userIndex = userList.findIndex((u) => u.nickname === bubble.user);
    if (userIndex < 0) continue;

    const age = (Date.now() - bubble.createdAt) / 1000;
    if (age > 4) continue;
    const fade = age < 0.3 ? age / 0.3 : age > 3.5 ? (4 - age) / 0.5 : 1;
    const angle = (userIndex / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
    const ax = screenX + Math.cos(angle) * radius;
    const ay = screenY + Math.sin(angle) * radius - avatarSize - 10 * zoom;

    ctx.font = `${Math.max(9, 11 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    const metrics = ctx.measureText(bubble.text);
    const maxWidth = 140 * zoom;
    const textWidth = Math.min(metrics.width, maxWidth);
    const padding = 8 * zoom;
    const bubbleWidth = textWidth + padding * 2;
    const bubbleHeight = 22 * zoom;

    ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(20, 20, 35, 0.92)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    roundRect(ctx, ax - bubbleWidth / 2, ay - bubbleHeight, bubbleWidth, bubbleHeight, 8 * zoom);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#e8e8e8';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(bubble.text.length > 30 ? bubble.text.substring(0, 27) + '...' : bubble.text, ax, ay - bubbleHeight / 2);

    ctx.beginPath();
    ctx.moveTo(ax - 4 * zoom, ay);
    ctx.lineTo(ax, ay + 4 * zoom);
    ctx.lineTo(ax + 4 * zoom, ay);
    ctx.fillStyle = 'rgba(20, 20, 35, 0.92)';
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawAmbientGlow(ctx, campfire, camera, canvasWidth, canvasHeight, time, isNight) {
  const screenX = (campfire.x - camera.x) * camera.zoom + canvasWidth / 2;
  const screenY = (campfire.y - camera.y) * camera.zoom + canvasHeight / 2;
  const margin = 300;
  if (screenX < -margin || screenX > canvasWidth + margin || screenY < -margin || screenY > canvasHeight + margin) return;

  const nightMul = isNight ? 1.5 : 1;
  const glowRadius = 150 * camera.zoom * campfire.activity * nightMul;
  const flicker = Math.sin(time * 3 + campfire.id.charCodeAt(0)) * 0.1 + 1;
  const alpha = 0.06 * campfire.activity * nightMul * flicker;

  const glow = ctx.createRadialGradient(screenX, screenY + 20 * camera.zoom, 0, screenX, screenY + 20 * camera.zoom, glowRadius);
  glow.addColorStop(0, `rgba(255, 140, 0, ${alpha})`);
  glow.addColorStop(0.4, `rgba(255, 100, 0, ${alpha * 0.5})`);
  glow.addColorStop(1, 'rgba(255, 60, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(screenX, screenY + 20 * camera.zoom, glowRadius, 0, Math.PI * 2); ctx.fill();
}

export function drawParticles(ctx, particles, camera, canvasWidth, canvasHeight) {
  for (const p of particles) {
    const screenX = (p.x - camera.x) * camera.zoom + canvasWidth / 2;
    const screenY = (p.y - camera.y) * camera.zoom + canvasHeight / 2;
    const size = p.size * camera.zoom * p.life;
    const alpha = p.life * 0.8;

    const glow = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, size * 3);
    glow.addColorStop(0, `hsla(${p.hue}, 100%, 70%, ${alpha})`);
    glow.addColorStop(0.5, `hsla(${p.hue}, 100%, 50%, ${alpha * 0.5})`);
    glow.addColorStop(1, `hsla(${p.hue}, 100%, 30%, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(screenX, screenY, size * 3, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = `hsla(${p.hue}, 100%, 90%, ${alpha})`;
    ctx.beginPath(); ctx.arc(screenX, screenY, size, 0, Math.PI * 2); ctx.fill();
  }
}

/**
 * Draw artifacts (pinned messages) floating above fire
 */
export function drawArtifacts(ctx, screenX, screenY, artifacts, zoom, time) {
  for (let i = 0; i < artifacts.length; i++) {
    const art = artifacts[i];
    const offY = -80 * zoom - i * 35 * zoom + Math.sin(time * 1.5 + i) * 5 * zoom;
    const px = screenX;
    const py = screenY + offY;

    // Glow
    const artGlow = ctx.createRadialGradient(px, py, 0, px, py, 40 * zoom);
    artGlow.addColorStop(0, 'rgba(255, 220, 100, 0.1)');
    artGlow.addColorStop(1, 'rgba(255, 220, 100, 0)');
    ctx.fillStyle = artGlow;
    ctx.beginPath(); ctx.arc(px, py, 40 * zoom, 0, Math.PI * 2); ctx.fill();

    // Pin icon
    ctx.font = `14px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📌', px, py);

    // User + text
    ctx.font = `${Math.max(8, 10 * zoom)}px system-ui, Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.fillStyle = 'rgba(255, 220, 100, 0.8)';
    ctx.fillText(art.user, px, py + 18 * zoom);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fillText(art.text.length > 20 ? art.text.substring(0, 17) + '...' : art.text, px, py + 32 * zoom);
  }
}

/**
 * Draw reaction particles (emojis flying up)
 */
export function drawReactionParticles(ctx, particles, camera, width, height) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    const sx = (p.x - camera.x) * camera.zoom + width / 2;
    const sy = (p.y - camera.y) * camera.zoom + height / 2;
    const age = (Date.now() - p.createdAt) / 1000;
    if (age > 2) { particles.splice(i, 1); continue; }
    const fade = age < 0.2 ? age / 0.2 : age > 1.5 ? (2 - age) / 0.5 : 1;

    ctx.globalAlpha = fade;
    ctx.font = `${16 + age * 4}px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.emoji, sx, sy - age * 40);
    ctx.globalAlpha = 1;
  }
}
