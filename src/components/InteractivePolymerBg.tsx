import React, { useEffect, useRef } from 'react';
import { usePolymer } from '../context/PolymerContext';

interface PolymerNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  kind: 'san' | 'mbs' | 'caco3';
  phase: number;
}

interface ImpactRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  compliant: boolean;
}

const GRID_SIZE = 64;
const TWO_PI = Math.PI * 2;

export const InteractivePolymerBg: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);

  const {
    smaPct,
    mbsPct,
    caco3Pct,
    isFullyCompliant,
    predictedIzod,
    extrusionProfile,
  } = usePolymer();

  const stateRef = useRef({
    smaPct,
    mbsPct,
    caco3Pct,
    isFullyCompliant,
    predictedIzod,
    screwRpm: extrusionProfile.screwSpeedRpm,
  });

  useEffect(() => {
    stateRef.current = {
      smaPct,
      mbsPct,
      caco3Pct,
      isFullyCompliant,
      predictedIzod,
      screwRpm: extrusionProfile.screwSpeedRpm,
    };
  }, [smaPct, mbsPct, caco3Pct, isFullyCompliant, predictedIzod, extrusionProfile.screwSpeedRpm]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    // Direct 1:1 pointer coordinates for zero cursor lag
    const pointer = {
      x: width * 0.5,
      y: height * 0.4,
      active: false,
      down: false,
    };

    const ripples: ImpactRipple[] = [];
    let nodes: PolymerNode[] = [];
    let rafId = 0;
    let time = 0;
    let lastTs = 0;
    let running = false;

    const updatePointerOverlays = () => {
      const spot = spotlightRef.current;
      const ret = reticleRef.current;
      if (spot) {
        spot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) scale(${pointer.down ? 1.16 : 1})`;
        spot.style.opacity = pointer.active ? (pointer.down ? '1' : '0.85') : '0';
      }
      if (ret) {
        ret.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) scale(${pointer.down ? 1.3 : 1})`;
        ret.style.opacity = pointer.active ? '1' : '0';
      }
    };

    const buildNodes = () => {
      const area = width * height;
      const count = Math.max(36, Math.min(76, Math.floor(area / 22000)));
      const nextNodes: PolymerNode[] = [];
      for (let i = 0; i < count; i++) {
        const roll = Math.random();
        const kind: PolymerNode['kind'] =
          roll < 0.62 ? 'san' : roll < 0.84 ? 'mbs' : 'caco3';
        nextNodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 26, // px/sec
          vy: (Math.random() - 0.5) * 26,
          baseRadius:
            kind === 'mbs'
              ? 3.1 + Math.random() * 2.1
              : kind === 'caco3'
              ? 1.9 + Math.random() * 1.2
              : 1.6 + Math.random() * 1.3,
          kind,
          phase: Math.random() * TWO_PI,
        });
      }
      nodes = nextNodes;
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
      if (prefersReducedMotion) drawScene(0);
    };

    const drawScene = (dt: number) => {
      const st = stateRef.current;
      time += dt;

      ctx.clearRect(0, 0, width, height);

      const primaryRgb = st.isFullyCompliant ? '16, 185, 129' : '245, 158, 11';
      const accentRgb = '6, 182, 212';

      // 1. Batched cursor-reactive grid intersection crosshairs (no full grid redraw)
      if (pointer.active) {
        const px = pointer.x;
        const py = pointer.y;
        const crossR = 192;
        const crossRSq = crossR * crossR;
        const innerRSq = 96 * 96;
        const startGx = Math.max(0, Math.floor((px - crossR) / GRID_SIZE) * GRID_SIZE);
        const endGx = Math.min(width, Math.ceil((px + crossR) / GRID_SIZE) * GRID_SIZE);
        const startGy = Math.max(0, Math.floor((py - crossR) / GRID_SIZE) * GRID_SIZE);
        const endGy = Math.min(height, Math.ceil((py + crossR) / GRID_SIZE) * GRID_SIZE);

        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = startGx; gx <= endGx; gx += GRID_SIZE) {
          const dx = gx - px;
          const dx2 = dx * dx;
          for (let gy = startGy; gy <= endGy; gy += GRID_SIZE) {
            const dy = gy - py;
            const d2 = dx2 + dy * dy;
            if (d2 < crossRSq && d2 >= innerRSq) {
              ctx.moveTo(gx - 3, gy + 0.5);
              ctx.lineTo(gx + 4, gy + 0.5);
              ctx.moveTo(gx + 0.5, gy - 3);
              ctx.lineTo(gx + 0.5, gy + 4);
            }
          }
        }
        ctx.strokeStyle = `rgba(${accentRgb}, 0.2)`;
        ctx.stroke();

        ctx.beginPath();
        for (let gx = startGx; gx <= endGx; gx += GRID_SIZE) {
          const dx = gx - px;
          const dx2 = dx * dx;
          for (let gy = startGy; gy <= endGy; gy += GRID_SIZE) {
            const dy = gy - py;
            if (dx2 + dy * dy < innerRSq) {
              ctx.moveTo(gx - 3.5, gy + 0.5);
              ctx.lineTo(gx + 4.5, gy + 0.5);
              ctx.moveTo(gx + 0.5, gy - 3.5);
              ctx.lineTo(gx + 0.5, gy + 4.5);
            }
          }
        }
        ctx.strokeStyle = `rgba(${accentRgb}, 0.44)`;
        ctx.stroke();
      }

      // 2. Click-triggered shear-yielding cavitation ripples
      if (ripples.length > 0) {
        const decay = Math.pow(0.962, dt * 60);
        for (let r = ripples.length - 1; r >= 0; r--) {
          const rip = ripples[r];
          rip.radius += 330 * dt;
          rip.alpha *= decay;

          const ripColor = rip.compliant ? '16, 185, 129' : '245, 158, 11';
          ctx.strokeStyle = `rgba(${ripColor}, ${rip.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.radius, 0, TWO_PI);
          ctx.stroke();

          if (rip.radius > 28) {
            ctx.strokeStyle = `rgba(${accentRgb}, ${(rip.alpha * 0.55).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(rip.x, rip.y, rip.radius * 0.65, 0, TWO_PI);
            ctx.stroke();
          }

          if (rip.alpha < 0.02 || rip.radius >= rip.maxRadius) {
            ripples.splice(r, 1);
          }
        }
      }

      // 3. Update node positions (delta-time scaled)
      const speedFactor = prefersReducedMotion
        ? 0
        : Math.max(0.6, Math.min(1.5, st.screwRpm / 280));
      const interactionRadius = pointer.down ? 215 : 180;
      const interactionRadiusSq = interactionRadius * interactionRadius;
      const tetherRadius = 155;
      const tetherRadiusSq = tetherRadius * tetherRadius;
      const linkRadius = 118 + st.smaPct * 14;
      const linkRadiusSq = linkRadius * linkRadius;
      const len = nodes.length;
      const px = pointer.x;
      const py = pointer.y;
      const pActive = pointer.active;
      const pForceScale = (pointer.down ? 36 : 16) * dt;

      if (!prefersReducedMotion && dt > 0) {
        const dtSpeed = dt * speedFactor;
        const driftAmp = 4.5 * dt;
        const rLen = ripples.length;

        for (let i = 0; i < len; i++) {
          const n = nodes[i];
          n.x += n.vx * dtSpeed + Math.sin(time + n.phase) * driftAmp;
          n.y += n.vy * dtSpeed + Math.cos(time + n.phase * 1.1) * driftAmp;

          if (pActive) {
            const dx = px - n.x;
            const dy = py - n.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > 196 && d2 < interactionRadiusSq) {
              const dist = Math.sqrt(d2);
              const invDist = 1 / dist;
              const force = (1 - dist / interactionRadius) * pForceScale;
              const nx = dx * invDist;
              const ny = dy * invDist;
              n.x += nx * force - ny * force * 0.35;
              n.y += ny * force + nx * force * 0.35;
            }
          }

          if (rLen > 0) {
            for (let r = 0; r < rLen; r++) {
              const rip = ripples[r];
              const dx = n.x - rip.x;
              const dy = n.y - rip.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const band = Math.abs(dist - rip.radius);
              if (dist > 1 && band < 32) {
                const push = (1 - band / 32) * 90 * dt * rip.alpha;
                n.x += (dx / dist) * push;
                n.y += (dy / dist) * push;
              }
            }
          }

          if (n.x < -20) n.x = width + 20;
          else if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          else if (n.y > height + 20) n.y = -20;
        }
      }

      // 4. Batched covalent polymer chain links (3 stroke calls total instead of 1000+)
      const ambientLinks: number[] = [];
      const activeLinks: number[] = [];
      const peakLinks: number[] = [];

      for (let i = 0; i < len; i++) {
        const a = nodes[i];
        const ax = a.x;
        const ay = a.y;
        for (let j = i + 1; j < len; j++) {
          const b = nodes[j];
          const dx = ax - b.x;
          const dy = ay - b.y;
          const d2 = dx * dx + dy * dy;

          if (d2 < linkRadiusSq) {
            if (pActive) {
              const midX = (ax + b.x) * 0.5 - px;
              const midY = (ay + b.y) * 0.5 - py;
              const pd2 = midX * midX + midY * midY;
              if (pd2 < interactionRadiusSq) {
                if (pd2 < 10000) {
                  peakLinks.push(ax, ay, b.x, b.y);
                } else {
                  activeLinks.push(ax, ay, b.x, b.y);
                }
                continue;
              }
            }
            ambientLinks.push(ax, ay, b.x, b.y);
          }
        }
      }

      if (ambientLinks.length > 0) {
        ctx.beginPath();
        for (let i = 0; i < ambientLinks.length; i += 4) {
          ctx.moveTo(ambientLinks[i], ambientLinks[i + 1]);
          ctx.lineTo(ambientLinks[i + 2], ambientLinks[i + 3]);
        }
        ctx.strokeStyle = `rgba(${accentRgb}, 0.11)`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      if (activeLinks.length > 0) {
        ctx.beginPath();
        for (let i = 0; i < activeLinks.length; i += 4) {
          ctx.moveTo(activeLinks[i], activeLinks[i + 1]);
          ctx.lineTo(activeLinks[i + 2], activeLinks[i + 3]);
        }
        ctx.strokeStyle = `rgba(${accentRgb}, 0.30)`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      if (peakLinks.length > 0) {
        ctx.beginPath();
        for (let i = 0; i < peakLinks.length; i += 4) {
          ctx.moveTo(peakLinks[i], peakLinks[i + 1]);
          ctx.lineTo(peakLinks[i + 2], peakLinks[i + 3]);
        }
        ctx.strokeStyle = `rgba(${primaryRgb}, 0.46)`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      // 5. Batched cursor tethers & nodes
      const mbsScale = 0.75 + Math.min(1.2, st.mbsPct / 10);
      const caco3Alpha = Math.min(0.68, 0.25 + st.caco3Pct / 12);

      if (pActive) {
        ctx.beginPath();
        for (let i = 0; i < len; i++) {
          const n = nodes[i];
          const dx = n.x - px;
          const dy = n.y - py;
          if (dx * dx + dy * dy < tetherRadiusSq) {
            ctx.moveTo(px, py);
            ctx.lineTo(n.x, n.y);
          }
        }
        ctx.strokeStyle = `rgba(${accentRgb}, 0.22)`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      // SAN matrix nodes (single batched fill)
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        if (n.kind !== 'san') continue;
        let boost = 0;
        if (pActive) {
          const dx = n.x - px;
          const dy = n.y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < interactionRadiusSq) {
            boost = (1 - Math.sqrt(d2) / interactionRadius) * 0.42;
          }
        }
        const r = n.baseRadius * (1 + boost);
        ctx.moveTo(n.x + r, n.y);
        ctx.arc(n.x, n.y, r, 0, TWO_PI);
      }
      ctx.fillStyle = 'rgba(148, 163, 184, 0.34)';
      ctx.fill();

      // Surface-treated Nano-CaCO3 diamond particles (single batched fill)
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        if (n.kind !== 'caco3') continue;
        let boost = 0;
        if (pActive) {
          const dx = n.x - px;
          const dy = n.y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < interactionRadiusSq) {
            boost = (1 - Math.sqrt(d2) / interactionRadius) * 0.45;
          }
        }
        const r = n.baseRadius * (1 + boost);
        ctx.moveTo(n.x, n.y - r);
        ctx.lineTo(n.x + r, n.y);
        ctx.lineTo(n.x, n.y + r);
        ctx.lineTo(n.x - r, n.y);
        ctx.closePath();
      }
      ctx.fillStyle = `rgba(245, 158, 11, ${caco3Alpha.toFixed(3)})`;
      ctx.fill();

      // Core-shell MBS rubber domains (batched inner cores + batched outer shells)
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        if (n.kind !== 'mbs') continue;
        let boost = 0;
        if (pActive) {
          const dx = n.x - px;
          const dy = n.y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < interactionRadiusSq) {
            boost = (1 - Math.sqrt(d2) / interactionRadius) * 0.35;
          }
        }
        const r = n.baseRadius * mbsScale * (1 + boost) * 0.52;
        ctx.moveTo(n.x + r, n.y);
        ctx.arc(n.x, n.y, r, 0, TWO_PI);
      }
      ctx.fillStyle = st.isFullyCompliant
        ? 'rgba(16, 185, 129, 0.42)'
        : 'rgba(56, 189, 248, 0.38)';
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        if (n.kind !== 'mbs') continue;
        let boost = 0;
        if (pActive) {
          const dx = n.x - px;
          const dy = n.y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < interactionRadiusSq) {
            boost = (1 - Math.sqrt(d2) / interactionRadius) * 0.35;
          }
        }
        const r = n.baseRadius * mbsScale * (1 + boost);
        ctx.moveTo(n.x + r, n.y);
        ctx.arc(n.x, n.y, r, 0, TWO_PI);
      }
      ctx.strokeStyle = `rgba(${accentRgb}, 0.42)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const tick = (ts: number) => {
      if (!running) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
      lastTs = ts;
      drawScene(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || prefersReducedMotion || document.hidden) return;
      running = true;
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      updatePointerOverlays();
      if (prefersReducedMotion) drawScene(0);
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.down = true;
      updatePointerOverlays();

      if (!prefersReducedMotion) {
        ripples.push({
          x: e.clientX,
          y: e.clientY,
          radius: 8,
          maxRadius: Math.min(340, Math.max(190, stateRef.current.predictedIzod * 1.35)),
          alpha: 0.55,
          compliant: stateRef.current.isFullyCompliant,
        });
        if (ripples.length > 5) ripples.shift();
      }
    };

    const handlePointerUp = () => {
      pointer.down = false;
      updatePointerOverlays();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.down = false;
      updatePointerOverlays();
      if (prefersReducedMotion) drawScene(0);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!prefersReducedMotion) {
        startLoop();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stopLoop();
        drawScene(0);
      } else {
        startLoop();
      }
    };

    handleResize();

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    if (prefersReducedMotion) {
      drawScene(0);
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="no-print fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* Static ambient gradient layer (GPU-cached, zero per-frame draw cost) */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isFullyCompliant
            ? 'bg-[radial-gradient(ellipse_65%_65%_at_18%_12%,rgba(6,182,212,0.08),rgba(16,185,129,0.03)_50%,transparent_100%)]'
            : 'bg-[radial-gradient(ellipse_65%_65%_at_18%_12%,rgba(6,182,212,0.075),rgba(245,158,11,0.03)_50%,transparent_100%)]'
        }`}
      />

      {/* Static coordinate grid layer (zero canvas stroke overhead per frame) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.042)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.042)_1px,transparent_1px)] bg-[size:64px_64px]" />

      {/* Fast batched polymer matrix canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />

      {/* Instant GPU-composited cursor spotlight (tracks pointer 1:1 with zero lerp delay) */}
      <div
        ref={spotlightRef}
        className={`absolute top-0 left-0 w-[440px] h-[440px] -ml-[220px] -mt-[220px] rounded-full opacity-0 will-change-transform transition-opacity duration-150 ${
          isFullyCompliant
            ? 'bg-[radial-gradient(circle,rgba(6,182,212,0.14)_0%,rgba(16,185,129,0.05)_45%,transparent_70%)]'
            : 'bg-[radial-gradient(circle,rgba(6,182,212,0.13)_0%,rgba(245,158,11,0.05)_45%,transparent_70%)]'
        }`}
      />

      {/* Instant GPU-composited pointer reticle */}
      <div
        ref={reticleRef}
        className={`absolute top-0 left-0 w-6 h-6 -ml-3 -mt-3 rounded-full border opacity-0 will-change-transform transition-opacity duration-150 ${
          isFullyCompliant ? 'border-emerald-400/40' : 'border-cyan-400/40'
        }`}
      />
    </div>
  );
};
