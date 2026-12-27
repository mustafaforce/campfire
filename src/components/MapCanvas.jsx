import { useEffect, useRef, useState, useCallback } from 'react';
import { useWorldStore, getDayNight } from '../store/worldStore.js';
import { screenToWorld } from '../utils/math.js';
import {
  drawGround, drawCampfire, drawAmbientGlow, drawParticles, drawAvatars,
  drawSpeechBubbles, drawFootprints, drawConstellations, drawArtifacts,
  drawReactionParticles,
} from '../utils/renderer.js';

export default function MapCanvas() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const dragStart = useRef({ x: 0, y: 0 });
  const [cursor, setCursor] = useState('grab');
  const particlesRef = useRef([]);
  const avatarPosRef = useRef([]);
  const pinchStart = useRef({ dist: 0, zoom: 0 });

  const panCamera = useWorldStore((s) => s.panCamera);
  const zoomCamera = useWorldStore((s) => s.zoomCamera);
  const animateToCampfire = useWorldStore((s) => s.animateToCampfire);
  const setShowProfile = useWorldStore((s) => s.setShowProfile);
  const createCampfireAtPosition = useWorldStore((s) => s.createCampfireAtPosition);
  const getState = useCallback(() => useWorldStore.getState(), []);
  const longPressTimer = useRef(null);
  const longPressPos = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let lastTime = performance.now();

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    function render(time) {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const state = getState();
      state.updateCameraAnimation(dt);
      const {
        camera, campfires, users, speechBubbles, showProfile,
        footprintTrails, clusterNames, reactionParticles,
        weather, fireThemes, unreadCounts,
      } = useWorldStore.getState();
      const { isNight } = getDayNight();
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);
      drawGround(ctx, w, h, camera, isNight, weather);

      // Footprints
      drawFootprints(ctx, footprintTrails, campfires, camera, w, h);

      // Constellations
      drawConstellations(ctx, campfires, clusterNames, camera, w, h, camera.zoom);

      // Ambient glow
      const sorted = [...campfires].sort((a, b) => a.activity - b.activity);
      const timeSec = time / 1000;
      for (const cf of sorted) {
        drawAmbientGlow(ctx, cf, camera, w, h, timeSec, isNight);
      }

      const avatarPositions = [];

      for (const cf of sorted) {
        const sx = (cf.x - camera.x) * camera.zoom + w / 2;
        const sy = (cf.y - camera.y) * camera.zoom + h / 2;

        const margin = 250;
        if (sx < -margin || sx > w + margin || sy < -margin || sy > h + margin) continue;

        drawCampfire(ctx, sx, sy, cf.activity, camera.zoom, timeSec, cf.name, cf.participants, isNight, cf.ghostMessage, fireThemes[cf.theme || 'classic'], cf.city);

        // Unread badge
        const unread = unreadCounts[cf.id] || 0;
        if (unread > 0 && camera.zoom > 0.3) {
          const badgeX = sx + 30 * camera.zoom;
          const badgeY = sy - 50 * camera.zoom;
          const badgeR = Math.max(10, 12 * camera.zoom);
          ctx.beginPath();
          ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
          ctx.fillStyle = '#FF4500';
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = `bold ${Math.max(9, 10 * camera.zoom)}px system-ui`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(unread > 99 ? '99+' : String(unread), badgeX, badgeY);
        }

        // Artifacts (pinned messages)
        if (cf.artifacts && cf.artifacts.length > 0 && camera.zoom > 0.6) {
          drawArtifacts(ctx, sx, sy, cf.artifacts, camera.zoom, timeSec);
        }

        // Avatars
        if (camera.zoom > 0.5 && cf.userIds) {
          const userList = cf.userIds.map((uid) => users.find((u) => u.id === uid)).filter(Boolean);
          drawAvatars(ctx, sx, sy, userList, camera.zoom, timeSec, showProfile);

          const count = userList.length;
          const radius = 65 * camera.zoom;
          const avatarSize = 14 * camera.zoom;
          for (let i = 0; i < count; i++) {
            const angle = (i / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
            avatarPositions.push({
              x: sx + Math.cos(angle) * radius,
              y: sy + Math.sin(angle) * radius,
              radius: avatarSize + 4,
              userId: userList[i].id,
              user: userList[i],
              campfireId: cf.id,
            });
          }

          const cfBubbles = speechBubbles.filter((b) => b.campfireId === cf.id);
          drawSpeechBubbles(ctx, sx, sy, userList, cfBubbles, camera.zoom);
        }
      }

      // Reaction particles
      drawReactionParticles(ctx, reactionParticles, camera, w, h);

      // Weather wind pushes ember particles
      const windStrength = weather.type === 'wind' ? 40 * weather.intensity : weather.type === 'rain' ? 10 * weather.intensity : 0;

      updateParticles(dt, campfires, windStrength);
      drawParticles(ctx, particlesRef.current, camera, w, h);

      avatarPosRef.current = avatarPositions;
      animRef.current = requestAnimationFrame(render);
    }

    function updateParticles(dt, campfires, windX) {
      const particles = particlesRef.current;
      for (const cf of campfires) {
        const spawnRate = cf.activity * 12;
        const spawnCount = Math.floor(spawnRate * dt + Math.random());
        for (let i = 0; i < spawnCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = 15 + Math.random() * 25;
          particles.push({
            x: cf.x + Math.cos(angle) * dist,
            y: cf.y + Math.sin(angle) * dist * 0.5,
            vx: (Math.random() - 0.5) * 15 + windX,
            vy: -40 - Math.random() * 60,
            life: 1,
            decay: 0.4 + Math.random() * 0.6,
            size: 1.5 + Math.random() * 2.5,
            hue: 10 + Math.random() * 40,
          });
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt + windX * dt;
        p.y += p.vy * dt;
        p.vx *= 0.98;
        p.vy += 15 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      if (particles.length > 500) particles.splice(0, particles.length - 500);
    }

    animRef.current = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener('resize', resize); };
  }, [getState]);

  // Mouse/Touch handlers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function handleMouseDown(e) {
      isDragging.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      dragStart.current = { x: e.clientX, y: e.clientY };
      setCursor('grabbing');
      // Long-press to create campfire
      longPressPos.current = { x: e.clientX, y: e.clientY };
      longPressTimer.current = setTimeout(() => {
        const dx = e.clientX - longPressPos.current.x;
        const dy = e.clientY - longPressPos.current.y;
        if (Math.sqrt(dx * dx + dy * dy) < 10) {
          const { camera } = useWorldStore.getState();
          const worldPos = screenToWorld(longPressPos.current.x, longPressPos.current.y, camera, window.innerWidth, window.innerHeight);
          createCampfireAtPosition(worldPos.x, worldPos.y);
          isDragging.current = false;
          setCursor('grab');
        }
      }, 800);
    }
    function handleMouseMove(e) {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      panCamera(-dx, -dy);
      lastMouse.current = { x: e.clientX, y: e.clientY };
      // Cancel long-press if moved
      if (longPressTimer.current) {
        const movedDist = Math.sqrt((e.clientX - longPressPos.current.x) ** 2 + (e.clientY - longPressPos.current.y) ** 2);
        if (movedDist > 10) { clearTimeout(longPressTimer.current); longPressTimer.current = null; }
      }
    }
    function handleMouseUp(e) {
      if (longPressTimer.current) { clearTimeout(longPressTimer.current); longPressTimer.current = null; }
      if (!isDragging.current) return;
      isDragging.current = false;
      setCursor('grab');
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (Math.sqrt(dx * dx + dy * dy) < 5) handleCanvasClick(e.clientX, e.clientY);
    }
    function handleWheel(e) {
      e.preventDefault();
      zoomCamera(e.deltaY < 0 ? 1.1 : 0.9, e.clientX, e.clientY);
    }
    function handleCanvasClick(clientX, clientY) {
      const { camera, campfires } = useWorldStore.getState();
      const avatars = avatarPosRef.current || [];
      for (const av of avatars) {
        if (Math.sqrt((clientX - av.x) ** 2 + (clientY - av.y) ** 2) < av.radius) {
          setShowProfile(av.user);
          return;
        }
      }
      const worldPos = screenToWorld(clientX, clientY, camera, window.innerWidth, window.innerHeight);
      for (const cf of campfires) {
        if (Math.sqrt((worldPos.x - cf.x) ** 2 + (worldPos.y - cf.y) ** 2) < 120 / camera.zoom) {
          animateToCampfire(cf.id);
          return;
        }
      }
    }

    // Touch
    function handleTouchStart(e) {
      if (e.touches.length === 1) {
        isDragging.current = true;
        lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
        isDragging.current = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStart.current = { dist: Math.sqrt(dx * dx + dy * dy), zoom: useWorldStore.getState().camera.zoom };
      }
    }
    function handleTouchMove(e) {
      e.preventDefault();
      if (e.touches.length === 1 && isDragging.current) {
        const dx = e.touches[0].clientX - lastMouse.current.x;
        const dy = e.touches[0].clientY - lastMouse.current.y;
        panCamera(-dx, -dy);
        lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const factor = dist / pinchStart.current.dist;
        const centerX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const centerY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        const newZoom = Math.max(0.03, Math.min(3, pinchStart.current.zoom * factor));
        useWorldStore.getState().zoomCamera(newZoom / useWorldStore.getState().camera.zoom, centerX, centerY);
      }
    }
    function handleTouchEnd(e) {
      if (e.changedTouches.length === 1 && isDragging.current) {
        isDragging.current = false;
        const t = e.changedTouches[0];
        if (Math.sqrt((t.clientX - dragStart.current.x) ** 2 + (t.clientY - dragStart.current.y) ** 2) < 10) {
          handleCanvasClick(t.clientX, t.clientY);
        }
      }
    }

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);
    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [panCamera, zoomCamera, animateToCampfire, setShowProfile, createCampfireAtPosition]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        cursor: cursor, zIndex: 1, touchAction: 'none',
      }}
    />
  );
}
