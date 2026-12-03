import React, { useEffect, useRef } from 'react';

interface LivingCellCanvasProps {
  perturbed: boolean;
}

interface Particle {
  angle: number;
  radiusRatio: number;
  speed: number;
  size: number;
  hue: 'cyan' | 'teal' | 'violet' | 'rose';
  phase: number;
}

export const LivingCellCanvas: React.FC<LivingCellCanvasProps> = ({ perturbed }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const perturbedRef = useRef(perturbed);
  perturbedRef.current = perturbed;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let time = 0;

    const particles: Particle[] = Array.from({ length: 58 }, (_, i) => {
      const hues: Particle['hue'][] = ['cyan', 'teal', 'violet', 'rose'];
      return {
        angle: (i / 58) * Math.PI * 2 + (i % 5) * 0.14,
        radiusRatio: 0.24 + ((i * 19) % 66) / 100,
        speed: 0.0014 + ((i * 7) % 10) * 0.00025,
        size: 1.5 + (i % 4) * 0.75,
        hue: hues[i % hues.length],
        phase: i * 0.7,
      };
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.36;
      const isPerturbed = perturbedRef.current;

      ctx.clearRect(0, 0, w, h);

      // Ambient deep-space cell aura
      const auraGrad = ctx.createRadialGradient(cx, cy, baseR * 0.1, cx, cy, baseR * 1.45);
      auraGrad.addColorStop(
        0,
        isPerturbed ? 'rgba(45, 212, 191, 0.16)' : 'rgba(34, 211, 238, 0.12)'
      );
      auraGrad.addColorStop(0.55, 'rgba(167, 139, 250, 0.05)');
      auraGrad.addColorStop(1, 'rgba(5, 8, 15, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Organic undulating lipid bilayer membrane
      const points = 72;
      ctx.beginPath();
      for (let i = 0; i <= points; i += 1) {
        const theta = (i / points) * Math.PI * 2;
        const wobble =
          Math.sin(theta * 5 + time * 1.3) * (isPerturbed ? 5.5 : 3.2) +
          Math.cos(theta * 3 - time * 0.9) * 2.4;
        const r = baseR + wobble;
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = isPerturbed ? 'rgba(45, 212, 191, 0.48)' : 'rgba(34, 211, 238, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Inner membrane glow ring
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.93, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Nucleus core
      const nucR = baseR * 0.34;
      const nucGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, nucR);
      nucGrad.addColorStop(0, isPerturbed ? 'rgba(167, 139, 250, 0.38)' : 'rgba(34, 211, 238, 0.30)');
      nucGrad.addColorStop(1, 'rgba(13, 19, 33, 0.25)');
      ctx.fillStyle = nucGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, nucR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isPerturbed ? 'rgba(167, 139, 250, 0.55)' : 'rgba(34, 211, 238, 0.42)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Expanding perturbation pulse rings when perturbed
      if (isPerturbed) {
        for (let k = 0; k < 2; k += 1) {
          const progress = ((time * 0.45 + k * 0.5) % 1);
          const pulseR = baseR * (0.35 + progress * 0.72);
          ctx.beginPath();
          ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(45, 212, 191, ${(1 - progress) * 0.38})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }

      // Floating molecular structures & particles + subtle connections
      const coords: { x: number; y: number; hue: Particle['hue'] }[] = [];
      for (const p of particles) {
        const theta = p.angle + time * p.speed * (isPerturbed ? 1.8 : 1.0) * 60;
        const radialOsc = Math.sin(time * 1.4 + p.phase) * (isPerturbed ? 8 : 4);
        const r = baseR * p.radiusRatio + radialOsc;
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        coords.push({ x, y, hue: p.hue });

        let color = 'rgba(34, 211, 238, 0.75)';
        if (p.hue === 'teal') color = 'rgba(45, 212, 191, 0.8)';
        if (p.hue === 'violet') color = 'rgba(167, 139, 250, 0.75)';
        if (p.hue === 'rose') {
          color = isPerturbed ? 'rgba(251, 113, 133, 0.85)' : 'rgba(34, 211, 238, 0.45)';
        }

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Faint molecular signaling links between nearby particles
      ctx.lineWidth = 0.75;
      for (let i = 0; i < coords.length; i += 2) {
        const a = coords[i];
        const b = coords[(i + 3) % coords.length];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < baseR * 0.65) {
          ctx.strokeStyle = isPerturbed
            ? 'rgba(45, 212, 191, 0.16)'
            : 'rgba(148, 163, 184, 0.10)';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      if (!prefersReducedMotion) {
        time += 0.016;
        animationId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Conceptual animated cellular environment"
      className="h-full w-full block"
    />
  );
};
