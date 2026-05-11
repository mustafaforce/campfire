import { useRef, useEffect, useCallback } from 'react';
import { useWorldStore } from '../store/worldStore.js';
import { latLngToWorld, drawWorldMap } from '../utils/worldMap.js';

const MINI_W = 200;
const MINI_H = 120;

// World bounds (approximate for all campfire locations)
const WORLD_MIN_X = -12000;
const WORLD_MAX_X = 14000;
const WORLD_MIN_Y = -6000;
const WORLD_MAX_Y = 4000;
const WORLD_W = WORLD_MAX_X - WORLD_MIN_X;
const WORLD_H = WORLD_MAX_Y - WORLD_MIN_Y;

function worldToMini(wx, wy) {
  return {
    x: ((wx - WORLD_MIN_X) / WORLD_W) * MINI_W,
    y: ((wy - WORLD_MIN_Y) / WORLD_H) * MINI_H,
  };
}

export default function MiniMap() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const selectedCampfireId = useWorldStore((s) => s.selectedCampfireId);

  const getState = useCallback(() => useWorldStore.getState(), []);

  useEffect(() => {
    if (selectedCampfireId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = MINI_W * dpr;
    canvas.height = MINI_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    function render() {
      const { camera, campfires } = getState();
      ctx.clearRect(0, 0, MINI_W, MINI_H);

      // Background
      ctx.fillStyle = '#0a0a14';
      ctx.fillRect(0, 0, MINI_W, MINI_H);

      // Draw mini continent outlines
      drawMiniContinents(ctx);

      // Draw fires as dots
      for (const cf of campfires) {
        const pos = worldToMini(cf.x, cf.y);
        if (pos.x < 0 || pos.x > MINI_W || pos.y < 0 || pos.y > MINI_H) continue;
        const r = 2 + cf.activity * 3;

        // Glow
        const glow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, r * 3);
        glow.addColorStop(0, `rgba(255, 140, 0, ${0.4 + cf.activity * 0.3})`);
        glow.addColorStop(1, 'rgba(255, 80, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r * 3, 0, Math.PI * 2);
        ctx.fill();

        // Dot
        ctx.fillStyle = `rgba(255, ${120 + cf.activity * 80}, 0, 1)`;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Viewport rectangle
      const w = window.innerWidth;
      const h = window.innerHeight;
      const viewLeft = camera.x - w / (2 * camera.zoom);
      const viewTop = camera.y - h / (2 * camera.zoom);
      const viewRight = camera.x + w / (2 * camera.zoom);
      const viewBottom = camera.y + h / (2 * camera.zoom);

      const tl = worldToMini(viewLeft, viewTop);
      const br = worldToMini(viewRight, viewBottom);

      const rectW = Math.max(4, br.x - tl.x);
      const rectH = Math.max(4, br.y - tl.y);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        Math.max(0, Math.min(MINI_W - 4, tl.x)),
        Math.max(0, Math.min(MINI_H - 4, tl.y)),
        Math.min(MINI_W, rectW),
        Math.min(MINI_H, rectH)
      );

      animRef.current = requestAnimationFrame(render);
    }

    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [getState, selectedCampfireId]);

  function handleClick(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Convert mini coords to world coords
    const wx = (mx / MINI_W) * WORLD_W + WORLD_MIN_X;
    const wy = (my / MINI_H) * WORLD_H + WORLD_MIN_Y;

    const { campfires, animateToCampfire } = useWorldStore.getState();

    // Check if clicked near a fire
    for (const cf of campfires) {
      const pos = worldToMini(cf.x, cf.y);
      if (Math.sqrt((mx - pos.x) ** 2 + (my - pos.y) ** 2) < 10) {
        animateToCampfire(cf.id);
        return;
      }
    }

    // Pan camera to clicked world position
    useWorldStore.setState((s) => ({
      camera: { ...s.camera, targetX: wx, targetY: wy, isAnimating: true },
    }));
  }

  if (selectedCampfireId) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        width: MINI_W,
        height: MINI_H,
        borderRadius: 10,
        overflow: 'hidden',
        boxShadow: 'rgba(0, 0, 0, 0.4) 0px 4px 16px 0px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        cursor: 'pointer',
        zIndex: 100,
      }}
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        style={{ width: MINI_W, height: MINI_H, display: 'block' }}
      />
    </div>
  );
}

// Simplified continent shapes for mini map (very low detail)
function drawMiniContinents(ctx) {
  const shapes = [
    // North America (simplified)
    [[-130,55],[-90,70],[-60,55],[-80,30],[-100,20],[-120,35],[-130,55]],
    // South America
    [[-80,10],[-50,-5],[-35,-10],[-50,-35],[-70,-55],[-75,5],[-80,10]],
    // Europe
    [[-10,36],[15,38],[30,45],[35,60],[15,70],[0,55],[-10,50],[-10,36]],
    // Africa
    [[-17,15],[10,37],[40,10],[50,12],[35,-35],[18,-35],[5,5],[-17,15]],
    // Asia
    [[40,42],[60,25],[80,10],[105,2],[120,25],[140,40],[170,65],[100,72],[40,55],[40,42]],
    // Australia
    [[115,-12],[150,-15],[153,-35],[115,-35],[115,-12]],
  ];

  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 0.5;

  for (const shape of shapes) {
    ctx.beginPath();
    for (let i = 0; i < shape.length; i++) {
      const [lng, lat] = shape[i];
      // Simple Mercator for mini map
      const SCALE = 80;
      const wx = lng * SCALE;
      const latRad = (lat * Math.PI) / 180;
      const mercY = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
      const wy = -(mercY * (180 / Math.PI)) * SCALE;
      const pos = worldToMini(wx, wy);
      if (i === 0) ctx.moveTo(pos.x, pos.y);
      else ctx.lineTo(pos.x, pos.y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
