import { useEffect, useRef, useState, useCallback } from 'react';
import { useWorldStore } from '../store/worldStore.js';
import { screenToWorld } from '../utils/math.js';
import { drawGround, drawCampfire, drawAmbientGlow, drawParticles, drawAvatars, drawSpeechBubbles } from '../utils/renderer.js';

export default function MapCanvas() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const dragStart = useRef({ x: 0, y: 0 });
  const [cursor, setCursor] = useState('grab');
  const particlesRef = useRef([]);
  const pinchStart = useRef({ dist: 0, zoom: 0 });

  const panCamera = useWorldStore((s) => s.panCamera);
  const zoomCamera = useWorldStore((s) => s.zoomCamera);
  const animateToCampfire = useWorldStore((s) => s.animateToCampfire);
  const setShowProfile = useWorldStore((s) => s.setShowProfile);
  const getState = useCallback(() => useWorldStore.getState(), []);

  // Canvas render loop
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
      const { camera, campfires, users, speechBubbles, showProfile } = useWorldStore.getState();
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);
      drawGround(ctx, w, h, camera);

      const sorted = [...campfires].sort((a, b) => a.activity - b.activity);
      const timeSec = time / 1000;

      for (const cf of sorted) {
        drawAmbientGlow(ctx, cf, camera, w, h, timeSec);
      }

      // Track avatar positions for click detection
      const avatarPositions = [];

      for (const cf of sorted) {
        const screenX = (cf.x - camera.x) * camera.zoom + w / 2;
        const screenY = (cf.y - camera.y) * camera.zoom + h / 2;

        const margin = 250;
        if (screenX < -margin || screenX > w + margin || screenY < -margin || screenY > h + margin) continue;

        drawCampfire(ctx, screenX, screenY, cf.activity, camera.zoom, timeSec, cf.name, cf.participants);

        // Draw avatars
        if (camera.zoom > 0.5 && cf.userIds) {
          const userList = cf.userIds.map((uid) => users.find((u) => u.id === uid)).filter(Boolean);
          drawAvatars(ctx, screenX, screenY, userList, camera.zoom, timeSec, showProfile);

          // Store positions for click detection
          const count = userList.length;
          const radius = 65 * camera.zoom;
          const avatarSize = 14 * camera.zoom;
          for (let i = 0; i < count; i++) {
            const angle = (i / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
            avatarPositions.push({
              x: screenX + Math.cos(angle) * radius,
              y: screenY + Math.sin(angle) * radius,
              radius: avatarSize + 4,
              userId: userList[i].id,
              user: userList[i],
              campfireId: cf.id,
            });
          }

          // Draw speech bubbles
          const cfBubbles = speechBubbles.filter((b) => b.campfireId === cf.id);
          drawSpeechBubbles(ctx, screenX, screenY, userList, cfBubbles, camera.zoom);
        }
      }

      // Update particles
      updateParticles(dt, campfires);
      drawParticles(ctx, particlesRef.current, camera, w, h);

      // Store avatar positions on canvas element for click handler
      canvas._avatarPositions = avatarPositions;

      animationRef.current = requestAnimationFrame(render);
    }

    function updateParticles(dt, campfires) {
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
            vx: (Math.random() - 0.5) * 15,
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
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.98;
        p.vy += 15 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      if (particles.length > 500) particles.splice(0, particles.length - 500);
    }

    animationRef.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resize);
    };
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
    }

    function handleMouseMove(e) {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      panCamera(-dx, -dy);
      lastMouse.current = { x: e.clientX, y: e.clientY };
    }

    function handleMouseUp(e) {
      if (!isDragging.current) return;
      isDragging.current = false;
      setCursor('grab');
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (Math.sqrt(dx * dx + dy * dy) < 5) {
        handleCanvasClick(e.clientX, e.clientY);
      }
    }

    function handleWheel(e) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      zoomCamera(factor, e.clientX, e.clientY);
    }

    function handleCanvasClick(clientX, clientY) {
      const { camera, campfires } = useWorldStore.getState();

      // Check avatar clicks first
      const avatars = canvas._avatarPositions || [];
      for (const av of avatars) {
        const dist = Math.sqrt((clientX - av.x) ** 2 + (clientY - av.y) ** 2);
        if (dist < av.radius) {
          setShowProfile(av.user);
          return;
        }
      }

      const worldPos = screenToWorld(clientX, clientY, camera, window.innerWidth, window.innerHeight);
      for (const cf of campfires) {
        const dx = worldPos.x - cf.x;
        const dy = worldPos.y - cf.y;
        if (Math.sqrt(dx * dx + dy * dy) < 120 / camera.zoom) {
          animateToCampfire(cf.id);
          return;
        }
      }
    }

    // Touch support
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
        const newZoom = Math.max(0.1, Math.min(3, pinchStart.current.zoom * factor));
        useWorldStore.getState().zoomCamera(newZoom / useWorldStore.getState().camera.zoom, centerX, centerY);
      }
    }

    function handleTouchEnd(e) {
      if (e.changedTouches.length === 1 && isDragging.current) {
        isDragging.current = false;
        const t = e.changedTouches[0];
        const dx = t.clientX - dragStart.current.x;
        const dy = t.clientY - dragStart.current.y;
        if (Math.sqrt(dx * dx + dy * dy) < 10) {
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
  }, [panCamera, zoomCamera, animateToCampfire, setShowProfile]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        cursor: cursor,
        zIndex: 1,
        touchAction: 'none',
      }}
    />
  );
}
