import React, { useMemo } from 'react';

interface Particle {
  id: number;
  left: string;
  top: string;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

/**
 * Restores the signature deep-indigo + breathing golden aura and drifting
 * golden light particles ("boondein") using lightweight GPU-composited CSS
 * animations (transform + opacity) — zero WebGL lag, full visual beauty!
 */
export const ShaderBackground: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const clamped = Math.max(0.2, Math.min(1, intensity));

  const particles = useMemo<Particle[]>(() => {
    // Deterministic pseudo-random distribution so particles never jump on re-render
    const seed = (n: number) => {
      const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };

    return Array.from({ length: 42 }, (_, i) => {
      const r1 = seed(i + 1);
      const r2 = seed(i + 101);
      const r3 = seed(i + 201);
      const r4 = seed(i + 301);
      const r5 = seed(i + 401);
      const r6 = seed(i + 501);
      return {
        id: i,
        left: `${(r1 * 100).toFixed(2)}%`,
        top: `${(r2 * 100).toFixed(2)}%`,
        size: 2.5 + r3 * 4.5, // 2.5px – 7px glowing golden drops
        opacity: 0.3 + r4 * 0.55,
        duration: 6 + r5 * 8, // 6s – 14s smooth gentle float
        delay: -(r6 * 12), // staggered so all particles are already mid-flight on load
        driftX: (r3 - 0.5) * 44, // gentle horizontal drift
        driftY: -(26 + r5 * 48), // gentle upward divine float
      };
    });
  }, []);

  return (
    <div
      className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden bg-[#0b1326]"
      aria-hidden="true"
    >
      {/* Inline keyframes scoped cleanly for breathing aura + floating golden particles */}
      <style>{`
        @keyframes dpAuraPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.72; }
          50% { transform: translate(-50%, -50%) scale(1.16); opacity: 1; }
        }
        @keyframes dpParticleFloat {
          0% { transform: translate3d(0, 0, 0) scale(0.75); opacity: 0; }
          18% { opacity: var(--p-opacity); }
          75% { opacity: var(--p-opacity); }
          100% { transform: translate3d(var(--p-dx), var(--p-dy), 0) scale(1.15); opacity: 0; }
        }
      `}</style>

      {/* Deep indigo & pulsing golden center aura */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full will-change-transform"
        style={{
          width: '125vmax',
          height: '125vmax',
          opacity: clamped,
          background:
            'radial-gradient(circle, rgba(242, 202, 80, 0.24) 0%, rgba(242, 202, 80, 0.08) 28%, rgba(11, 19, 38, 0) 62%)',
          animation: 'dpAuraPulse 5.5s ease-in-out infinite',
        }}
      />

      {/* Secondary subtle warm corner glow */}
      <div
        className="absolute inset-0"
        style={{
          opacity: clamped,
          background:
            'radial-gradient(circle at 15% 85%, rgba(245, 158, 11, 0.10), transparent 45%), radial-gradient(circle at 85% 20%, rgba(126, 34, 206, 0.10), transparent 48%)',
        }}
      />

      {/* Drifting golden particles ("boondein") */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full will-change-transform"
          style={
            {
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background:
                'radial-gradient(circle, rgba(255, 243, 180, 1) 0%, rgba(242, 202, 80, 0.85) 45%, rgba(242, 202, 80, 0) 100%)',
              boxShadow: `0 0 ${Math.round(p.size * 2.2)}px rgba(242, 202, 80, 0.65)`,
              '--p-opacity': (p.opacity * clamped).toFixed(2),
              '--p-dx': `${p.driftX.toFixed(1)}px`,
              '--p-dy': `${p.driftY.toFixed(1)}px`,
              animation: `dpParticleFloat ${p.duration.toFixed(2)}s ease-in-out ${p.delay.toFixed(2)}s infinite`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
