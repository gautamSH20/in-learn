/**
 * The alley illustration: a lamp post just right of centre and a boy with a lantern.
 * The wall and floor are CSS (.alley-wall / .alley-floor); this is only what stands in front of them.
 * "intro-*" and "c-*" classes are the hooks HeroEnter animates. With no JS this is the finished scene:
 * lamp lit, boy standing by the post.
 */
export function HeroScene() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 600"
      className="hero-svg absolute left-1/2 z-20 -translate-x-1/2 overflow-visible"
      style={{ height: "var(--sh)", aspectRatio: "1000 / 600", bottom: "calc(var(--sh) * -0.2167)" }}
    >
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff0b8" stopOpacity="0.9" />
          <stop offset="20%" stopColor="#ffd98a" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#ffb866" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ffb866" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="groundPool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe3a0" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffe3a0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd27a" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffb040" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Light from the lamp: halo on the wall, a wet pool on the floor, the lit bulb. */}
      <g className="intro-light">
        <circle cx="650" cy="205" r="380" fill="url(#lampGlow)" />
        <ellipse cx="650" cy="520" rx="230" ry="20" fill="url(#groundPool)" />
        <circle className="intro-lamp-head" cx="650" cy="198" r="12" fill="#fff4c4" />
      </g>

      {/* Lamp post. HeroEnter shakes it when the boy kicks it. */}
      <g className="intro-lamp">
        <g className="intro-sil">
          <rect x="646" y="212" width="8" height="298" />
          <rect x="636" y="203" width="28" height="11" rx="4" />
          <rect x="640" y="498" width="20" height="12" rx="2" />
        </g>
      </g>

      {/* The boy, facing left, lantern in his front hand. */}
      <g className="intro-child" transform="translate(692 510)">
        <g transform="scale(1.5)">
          <g className="intro-sil">
            <g className="c-arm-b" transform="translate(0 -50)">
              <rect x="-2.5" y="0" width="5" height="22" rx="2.5" />
            </g>
            <g className="c-leg-b" transform="translate(0 -26)">
              <rect x="-3.5" y="0" width="7" height="24" rx="3" />
              <rect x="-10" y="22" width="13" height="4" rx="2" />
            </g>
            <g className="c-body">
              <rect x="-8" y="-54" width="16" height="30" rx="5" />
              <g className="c-head">
                <circle cx="0" cy="-62" r="8" />
                <path d="M-7 -64 L-12.5 -60.5 L-7 -58.5 Z" />
              </g>
            </g>
            <g className="c-leg-f" transform="translate(0 -26)">
              <rect x="-3.5" y="0" width="7" height="24" rx="3" />
              <rect x="-10" y="22" width="13" height="4" rx="2" />
            </g>
            {/* front arm held out, carrying the lantern */}
            <g className="c-arm-f" transform="translate(0 -50) rotate(72)">
              <rect x="-2.5" y="0" width="5" height="22" rx="2.5" />
            </g>
          </g>
          <g transform="translate(-24 -42)">
            <circle r="30" fill="url(#lanternGlow)" />
            <path d="M-3 -4 q3 -5 6 0" fill="none" stroke="#caa456" strokeWidth="1.2" />
            <rect className="c-lantern-lamp" x="-4" y="-3" width="8" height="10" rx="1.5" fill="#ffd27a" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** A lit window in a brick wall with someone studying inside: the "capstone" section picture. */
export function WindowScene() {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 360" className="h-auto w-full max-w-sm">
      <defs>
        <pattern id="winBricks" width="36" height="18" patternUnits="userSpaceOnUse">
          <rect width="36" height="18" fill="#140a08" />
          <rect x="0.5" y="0.5" width="17" height="8" rx="0.5" fill="#4a2a22" />
          <rect x="18.5" y="0.5" width="17" height="8" rx="0.5" fill="#3d231c" />
          <rect x="-8.5" y="9.5" width="17" height="8" rx="0.5" fill="#3d231c" />
          <rect x="9.5" y="9.5" width="17" height="8" rx="0.5" fill="#4a2a22" />
          <rect x="27.5" y="9.5" width="17" height="8" rx="0.5" fill="#3d231c" />
        </pattern>
        <radialGradient id="winHalo" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#ffd98a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffb866" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="winGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe3a0" />
          <stop offset="100%" stopColor="#f0a94f" />
        </linearGradient>
        <clipPath id="winClip">
          <path d="M112 300 V160 a68 68 0 0 1 136 0 V300 Z" />
        </clipPath>
      </defs>
      <rect width="360" height="360" rx="18" fill="url(#winBricks)" />
      <circle cx="180" cy="190" r="190" fill="url(#winHalo)" />
      <path d="M112 300 V160 a68 68 0 0 1 136 0 V300 Z" fill="url(#winGlass)" />
      {/* someone at a desk, reading by a lamp */}
      <g clipPath="url(#winClip)" fill="#1a0f0b">
        <circle cx="172" cy="232" r="15" />
        <path d="M140 300 q4 -44 32 -44 q28 0 32 44 Z" />
        <rect x="186" y="280" width="46" height="8" rx="2" />
        <path d="M222 280 l8 -26 l8 0 l-4 26 Z" />
      </g>
      <g stroke="#2a1812" strokeWidth="6" fill="none">
        <path d="M112 300 V160 a68 68 0 0 1 136 0 V300 Z" />
        <path d="M180 92 V300 M112 215 H248" strokeWidth="4" />
      </g>
      <rect x="98" y="300" width="164" height="14" rx="2" fill="#2a1812" />
    </svg>
  );
}
