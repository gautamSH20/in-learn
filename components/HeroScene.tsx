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
      className="hero-svg absolute bottom-0 left-1/2 -translate-x-1/2 overflow-visible"
      style={{ height: "var(--sh)", aspectRatio: "1000 / 600" }}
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
        <circle cx="560" cy="205" r="380" fill="url(#lampGlow)" />
        <ellipse cx="560" cy="520" rx="230" ry="20" fill="url(#groundPool)" />
        <circle className="intro-lamp-head" cx="560" cy="198" r="12" fill="#fff4c4" />
      </g>

      {/* Lamp post. HeroEnter shakes it when the boy kicks it. */}
      <g className="intro-lamp">
        <g className="intro-sil">
          <rect x="556" y="212" width="8" height="298" />
          <rect x="546" y="203" width="28" height="11" rx="4" />
          <rect x="550" y="498" width="20" height="12" rx="2" />
        </g>
      </g>

      {/* The boy, facing left, lantern in his front hand. */}
      <g className="intro-child" transform="translate(602 510)">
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

/** Glowing planet with a small astronaut, used in the "see more" section. */
export function PlanetScene() {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 360" className="h-auto w-full max-w-sm">
      <defs>
        <radialGradient id="planetGlow" cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor="#5eead4" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="planetBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="55%" stopColor="#0e7490" />
          <stop offset="100%" stopColor="#0b3a55" />
        </linearGradient>
        <clipPath id="planetClip">
          <circle cx="190" cy="165" r="120" />
        </clipPath>
      </defs>
      <circle cx="190" cy="165" r="165" fill="url(#planetGlow)" />
      <circle cx="190" cy="165" r="120" fill="url(#planetBody)" />
      <g clipPath="url(#planetClip)" stroke="#5eead4" strokeOpacity="0.35" strokeWidth="5" fill="none">
        <path d="M60 110 C 130 90 230 140 330 105" />
        <path d="M60 150 C 140 130 240 180 330 148" />
        <path d="M60 195 C 140 172 240 225 330 192" />
        <path d="M60 240 C 140 220 240 268 330 238" />
      </g>
      <circle cx="318" cy="40" r="9" fill="#fff6cf" />
      <circle cx="318" cy="40" r="26" fill="#fff6cf" opacity="0.2" />
      <g fill="#03101f">
        <circle cx="150" cy="248" r="14" />
        <path d="M132 264 h36 l8 58 h-52 z" />
        <rect x="134" y="318" width="12" height="30" />
        <rect x="154" y="318" width="12" height="30" />
      </g>
    </svg>
  );
}
