/**
 * 2D stand-in for the 3D globe (no WebGL, scene turned off, reduced motion while loading):
 * a flat globe with route arcs, in the tropical palette.
 */
export function StaticPage() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <circle cx="200" cy="200" r="128" fill="rgb(var(--c-primary))" />
      <path
        d="M120 150l30-22 34 8 10 26-22 20-30-4zM214 118l40-6 26 20-8 30-34 6-20-20zM230 220l34-6 22 26-12 40-30 8-20-30zM128 236l26-8 18 22-10 30-24-6z"
        fill="rgb(var(--c-pop))"
      />
      <g fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5">
        <ellipse cx="200" cy="200" rx="128" ry="44" />
        <ellipse cx="200" cy="200" rx="56" ry="128" />
        <path d="M72 200h256M200 72v256" />
      </g>
      <g fill="none" stroke="rgb(var(--c-sun))" strokeWidth="5" strokeLinecap="round">
        <path d="M140 150Q190 70 250 128" />
        <path d="M250 128Q330 170 262 250" />
        <path d="M150 262Q170 330 262 250" />
      </g>
      <g fill="#ffffff">
        <circle cx="140" cy="150" r="7" />
        <circle cx="250" cy="128" r="7" />
        <circle cx="262" cy="250" r="7" />
        <circle cx="150" cy="262" r="7" />
      </g>
    </svg>
  );
}
