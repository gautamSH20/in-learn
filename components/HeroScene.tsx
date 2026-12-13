/**
 * Night-sky hero: tree, bench, hills, and a big lamp post that is the only light.
 * Classes starting with "intro-" / "c-" are the hooks HeroEnter animates: a child walks in from
 * the right, kicks the lamp, the lamp flickers then glows steady, and the light spreads out.
 * With no JS or reduced motion the markup below is the finished, lit scene.
 */
export function HeroScene() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 600"
      preserveAspectRatio="xMaxYMax slice"
      className="hero-svg absolute inset-x-0 bottom-0 h-[430px] w-full sm:inset-0 sm:h-full"
    >
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff0b8" stopOpacity="0.95" />
          <stop offset="18%" stopColor="#ffe9a8" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="groundPool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
        {/* Darkness over the scene with a hole around the lamp; HeroEnter grows the hole's radius. */}
        <radialGradient
          id="dimGrad"
          gradientUnits="userSpaceOnUse"
          cx="1285"
          cy="190"
          r="1500"
        >
          <stop offset="0%" stopColor="#020912" stopOpacity="0" />
          <stop offset="65%" stopColor="#020912" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#020912" stopOpacity="0.93" />
        </radialGradient>
        <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f4c75" />
          <stop offset="100%" stopColor="#0a2a47" />
        </linearGradient>
        <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#082238" />
          <stop offset="100%" stopColor="#040d1a" />
        </linearGradient>
      </defs>

      {/* hills */}
      <path d="M0 470 C 220 410 420 450 640 430 C 880 408 1080 450 1440 400 L1440 600 L0 600 Z" fill="url(#hillBack)" />
      <path d="M0 520 C 260 480 520 515 760 500 C 1020 484 1230 520 1440 490 L1440 600 L0 600 Z" fill="url(#hillFront)" />

      <g transform="translate(380 0)">
        {/* bare tree */}
        <g stroke="#03101f" strokeLinecap="round" fill="none">
          <path d="M455 505 C 452 440 458 380 462 320" strokeWidth="14" />
          <path d="M460 400 C 430 370 400 350 372 322" strokeWidth="7" />
          <path d="M461 360 C 492 330 520 316 552 296" strokeWidth="7" />
          <path d="M462 322 C 462 290 470 262 468 232" strokeWidth="6" />
          <path d="M372 322 C 352 312 338 298 324 280" strokeWidth="4" />
          <path d="M552 296 C 572 296 590 286 608 272" strokeWidth="4" />
          <path d="M418 358 C 400 366 384 366 366 360" strokeWidth="3.5" />
          <path d="M498 322 C 512 340 528 346 548 346" strokeWidth="3.5" />
        </g>
        <g fill="#03101f">
          <circle cx="324" cy="278" r="3" />
          <circle cx="608" cy="270" r="3" />
          <circle cx="468" cy="228" r="3" />
          <circle cx="360" cy="362" r="2.5" />
          <circle cx="552" cy="348" r="2.5" />
          <ellipse cx="380" cy="430" rx="4" ry="2" transform="rotate(30 380 430)" />
          <ellipse cx="525" cy="455" rx="4" ry="2" transform="rotate(-20 525 455)" />
          <ellipse cx="350" cy="480" rx="4" ry="2" />
        </g>
        {/* bench */}
        <g fill="#03101f">
          <rect x="220" y="488" width="70" height="6" rx="2" />
          <rect x="224" y="470" width="62" height="5" rx="2" />
          <rect x="228" y="494" width="4" height="14" />
          <rect x="278" y="494" width="4" height="14" />
        </g>
      </g>

      {/* Darkness: lifts as the lamp's light spreads. */}
      <rect className="intro-dim" x="0" y="0" width="1440" height="600" fill="url(#dimGrad)" />

      {/* Lamp light: soft halo, a pool on the ground and the lit bulb. */}
      <g className="intro-light">
        <circle cx="1285" cy="185" r="520" fill="url(#lampGlow)" />
        <ellipse cx="1285" cy="514" rx="300" ry="30" fill="url(#groundPool)" />
        <circle className="intro-lamp-head" cx="1285" cy="178" r="15" fill="#fff4c4" />
      </g>

      {/* Lamp post, scaled up 1.8x from its base so it is the hero of the scene. */}
      <g className="intro-lamp">
        <g transform="translate(1285 510) scale(1.8) translate(-905 -508)" className="intro-sil">
          <rect x="902" y="332" width="6" height="176" />
          <rect x="894" y="326" width="22" height="8" rx="3" />
          <rect x="898" y="500" width="14" height="8" rx="2" />
        </g>
      </g>

      {/* The child, facing left. HeroEnter walks it in from the right and plays the kick. */}
      <g className="intro-child" transform="translate(1328 510)">
        <g transform="scale(1.4)" className="intro-sil">
          <g className="c-arm-b" transform="translate(0 -50)">
            <rect x="-2.5" y="0" width="5" height="22" rx="2.5" />
          </g>
          <g className="c-leg-b" transform="translate(0 -26)">
            <rect x="-3.5" y="0" width="7" height="24" rx="3" />
            <rect x="-10" y="22" width="13" height="4" rx="2" />
          </g>
          <g className="c-body">
            <rect x="-8" y="-54" width="16" height="30" rx="5" />
            <circle cx="0" cy="-62" r="8" />
          </g>
          <g className="c-leg-f" transform="translate(0 -26)">
            <rect x="-3.5" y="0" width="7" height="24" rx="3" />
            <rect x="-10" y="22" width="13" height="4" rx="2" />
          </g>
          <g className="c-arm-f" transform="translate(0 -50)">
            <rect x="-2.5" y="0" width="5" height="22" rx="2.5" />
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
