/** Night-sky hero illustration: moon, bare tree, lamp post, hills and a shooting star. */
export function HeroScene() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 600"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#a9a2ff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6d5ce8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b2a9c" />
          <stop offset="100%" stopColor="#1b1060" />
        </linearGradient>
        <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a1058" />
          <stop offset="100%" stopColor="#0a0626" />
        </linearGradient>
        <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* shooting star */}
      <g className="shooting-star">
        <rect x="980" y="78" width="130" height="3" rx="1.5" fill="url(#trail)" transform="rotate(28 980 78)" />
        <circle cx="1096" cy="128" r="3.5" fill="#fff" />
      </g>

      {/* moon (shifted right so the headline has room) */}
      <g transform="translate(380 0)">
      <circle cx="560" cy="250" r="190" fill="url(#moonGlow)" />
      <circle cx="560" cy="250" r="78" fill="#f6f3ff" />
      <circle cx="535" cy="232" r="14" fill="#e3deff" opacity="0.7" />
      <circle cx="590" cy="276" r="10" fill="#e3deff" opacity="0.6" />
      <circle cx="580" cy="222" r="6" fill="#e3deff" opacity="0.55" />
      </g>

      {/* hills */}
      <path d="M0 470 C 220 410 420 450 640 430 C 880 408 1080 450 1440 400 L1440 600 L0 600 Z" fill="url(#hillBack)" />
      <path d="M0 520 C 260 480 520 515 760 500 C 1020 484 1230 520 1440 490 L1440 600 L0 600 Z" fill="url(#hillFront)" />

      <g transform="translate(380 0)">
      {/* bare tree */}
      <g stroke="#0d0733" strokeLinecap="round" fill="none">
        <path d="M455 505 C 452 440 458 380 462 320" strokeWidth="14" />
        <path d="M460 400 C 430 370 400 350 372 322" strokeWidth="7" />
        <path d="M461 360 C 492 330 520 316 552 296" strokeWidth="7" />
        <path d="M462 322 C 462 290 470 262 468 232" strokeWidth="6" />
        <path d="M372 322 C 352 312 338 298 324 280" strokeWidth="4" />
        <path d="M552 296 C 572 296 590 286 608 272" strokeWidth="4" />
        <path d="M418 358 C 400 366 384 366 366 360" strokeWidth="3.5" />
        <path d="M498 322 C 512 340 528 346 548 346" strokeWidth="3.5" />
      </g>
      <g fill="#0d0733">
        <circle cx="324" cy="278" r="3" />
        <circle cx="608" cy="270" r="3" />
        <circle cx="468" cy="228" r="3" />
        <circle cx="360" cy="362" r="2.5" />
        <circle cx="552" cy="348" r="2.5" />
        {/* falling leaves */}
        <ellipse cx="380" cy="430" rx="4" ry="2" transform="rotate(30 380 430)" />
        <ellipse cx="525" cy="455" rx="4" ry="2" transform="rotate(-20 525 455)" />
        <ellipse cx="350" cy="480" rx="4" ry="2" />
      </g>

      {/* bench */}
      <g fill="#0d0733">
        <rect x="220" y="488" width="70" height="6" rx="2" />
        <rect x="224" y="470" width="62" height="5" rx="2" />
        <rect x="228" y="494" width="4" height="14" />
        <rect x="278" y="494" width="4" height="14" />
      </g>

      {/* lone figure */}
      <g fill="#0d0733">
        <circle cx="690" cy="436" r="9" />
        <path d="M680 446 h20 l6 44 h-32 z" />
        <rect x="683" y="488" width="6" height="20" />
        <rect x="692" y="488" width="6" height="20" />
      </g>

      {/* lamp post */}
      <circle cx="905" cy="318" r="62" fill="url(#lampGlow)" />
      <g fill="#0d0733">
        <rect x="902" y="332" width="6" height="176" />
        <rect x="894" y="326" width="22" height="8" rx="3" />
        <rect x="898" y="500" width="14" height="8" rx="2" />
      </g>
      <circle cx="905" cy="322" r="7" fill="#fff4c4" />

      {/* grass tufts */}
      <g stroke="#0d0733" strokeWidth="2" strokeLinecap="round">
        <path d="M1010 510 l-6 -22 M1014 510 l0 -26 M1018 510 l6 -20" />
        <path d="M1100 506 l-5 -18 M1104 506 l1 -22 M1108 506 l6 -16" />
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
          <stop offset="60%" stopColor="#8fa0ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#8fa0ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="planetBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6c6bd6" />
          <stop offset="55%" stopColor="#3e3a9e" />
          <stop offset="100%" stopColor="#241d6b" />
        </linearGradient>
        <clipPath id="planetClip">
          <circle cx="190" cy="165" r="120" />
        </clipPath>
      </defs>
      <circle cx="190" cy="165" r="165" fill="url(#planetGlow)" />
      <circle cx="190" cy="165" r="120" fill="url(#planetBody)" />
      <g clipPath="url(#planetClip)" stroke="#8d8cf0" strokeOpacity="0.35" strokeWidth="5" fill="none">
        <path d="M60 110 C 130 90 230 140 330 105" />
        <path d="M60 150 C 140 130 240 180 330 148" />
        <path d="M60 195 C 140 172 240 225 330 192" />
        <path d="M60 240 C 140 220 240 268 330 238" />
      </g>
      <circle cx="318" cy="40" r="9" fill="#fff6cf" />
      <circle cx="318" cy="40" r="26" fill="#fff6cf" opacity="0.2" />
      <g fill="#0d0733">
        <circle cx="150" cy="248" r="14" />
        <path d="M132 264 h36 l8 58 h-52 z" />
        <rect x="134" y="318" width="12" height="30" />
        <rect x="154" y="318" width="12" height="30" />
      </g>
    </svg>
  );
}
