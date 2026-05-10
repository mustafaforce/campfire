import { useEffect, useRef, useState, useCallback } from 'react';
import { useWorldStore } from '../store/worldStore.js';
import { screenToWorld } from '../utils/math.js';
import { drawGround, drawCampfire, drawAmbientGlow, drawParticles } from '../utils/renderer.js';

export default function MapCanvas() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const dragStart = useRef({ x: 0, y: 0 });
  const [cursor, setCursor] = useState('grab');
  const particlesRef = useRef([]);

  // Get store actions (stable references)
  const panCamera = useWorldStore((s) => s.panCamera);
  const zoomCamera = useWorldStore((s) => s.zoomCamera);
  const animateToCampfire = useWorldStore((s) => s.animateToCampfire);

  // Read state directly from store inside animation loop to avoid React re-renders
  const getState = useCallback(() => useWorldStore.getState(), []);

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

      // Update camera animation
      state.updateCameraAnimation(dt);

      // Get fresh state after animation update
      const { camera, campfires } = useWorldStore.getState();

      // Clear
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Draw ground
      drawGround(ctx, window.innerWidth, window.innerHeight, camera);

      // Sort campfires by activity (draw less active first)
      const sortedCampfires = [...campfires].sort((a, b) => a.activity - b.activity);

      const timeSec = time / 1000;

      // Draw ambient glow for each campfire first (behind flames)
      for (const campfire of sortedCampfires) {
        drawAmbientGlow(ctx, campfire, camera, window.innerWidth, window.innerHeight, timeSec);
      }

      // Draw campfires
      for (const campfire of sortedCampfires) {
        const screenX = (campfire.x - camera.x) * camera.zoom + window.innerWidth / 2;
        const screenY = (campfire.y - camera.y) * camera.zoom + window.innerHeight / 2;

        // Skip if off-screen
        const margin = 200;
        if (
          screenX < -margin ||
          screenX > window.innerWidth + margin ||
          screenY < -margin ||
          screenY > window.innerHeight + margin
        ) {
          continue;
        }

        drawCampfire(
          ctx,
          screenX,
          screenY,
          campfire.activity,
          camera.zoom,
          timeSec,
          campfire.name,
          campfire.participants
        );
      }

      // Update and draw particles
      updateParticles(dt, campfires);
      drawParticles(ctx, particlesRef.current, camera, window.innerWidth, window.innerHeight);

      animationRef.current = requestAnimationFrame(render);
    }

    function updateParticles(dt, campfires) {
      const particles = particlesRef.current;

      // Spawn new particles from active campfires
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
            campfireId: cf.id,
          });
        }
      }

      // Update existing particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.98;
        p.vy += 15 * dt;
        p.life -= p.decay * dt;

        if (p.life <= 0) {
          particles.splice(i, 1);
        }
      }

      // Limit total particles for performance
      if (particles.length > 500) {
        particles.splice(0, particles.length - 500);
      }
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

      // Check if it was a click (minimal movement)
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

      const clickX = clientX;
      const clickY = clientY;

      // Check if clicked on a campfire
      const worldPos = screenToWorld(clickX, clickY, camera, window.innerWidth, window.innerHeight);

      for (const campfire of campfires) {
        const dx = worldPos.x - campfire.x;
        const dy = worldPos.y - campfire.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const hitRadius = 120 / camera.zoom;

        if (dist < hitRadius) {
          animateToCampfire(campfire.id);
          return;
        }
      }
    }

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [panCamera, zoomCamera, animateToCampfire]);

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
      }}
    />
  );
}
