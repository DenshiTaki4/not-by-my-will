import type { CSSProperties } from "react";

const particles = Array.from({ length: 35 }, (_, i) => ({
  left: `${(i * 73 + 17) % 100}%`,
  delay: `${-(i * 1.7)}s`,
  duration: `${15 + (i % 12)}s`,
  size: `${1 + (i % 3)}px`,
}));

export default function AstralBackground() {
  return (
    <div className="astral-background" aria-hidden="true">
      <div className="astral-landscape" />
      <div className="astral-nebula" />
      <div className="astral-vignette" />

      <div className="astral-particles">
        {particles.map((particle, index) => (
          <span
            key={index}
            className="ash-particle"
            style={
              {
                left: particle.left,
                animationDelay: particle.delay,
                animationDuration: particle.duration,
                "--particle-size": particle.size,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
