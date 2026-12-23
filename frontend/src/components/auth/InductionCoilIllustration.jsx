/**
 * Transparent technical CAD line-art illustration of a cylindrical workpiece
 * passing through a helical induction heating coil with dimension lines.
 * Placed in the bottom-right corner of the Login maroon panel.
 */
function InductionCoilIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 640 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="rodGrad" x1="0" y1="380" x2="640" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.10" />
          <stop offset="50%" stopColor="#F5A6B2" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="coilHighlight" x1="250" y1="120" x2="480" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD2D8" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#E07A88" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Diagonal Cylindrical Rod / Workpiece */}
      <g transform="rotate(-24 340 215)">
        {/* Rod body */}
        <rect
          x="-60"
          y="196"
          width="820"
          height="38"
          rx="19"
          fill="url(#rodGrad)"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="1.25"
        />
        {/* Inner longitudinal shading lines */}
        <line x1="-50" y1="205" x2="750" y2="205" stroke="#FFFFFF" strokeOpacity="0.20" strokeWidth="0.9" />
        <line x1="-50" y1="224" x2="750" y2="224" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="0.9" />
        {/* Center axis dashed line */}
        <line
          x1="-50"
          y1="215"
          x2="750"
          y2="215"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="0.8"
          strokeDasharray="10 6"
        />

        {/* Back halves of helical induction coil windings */}
        {[245, 278, 311, 344, 377, 410].map((cx) => (
          <path
            key={`back-${cx}`}
            d={`M ${cx} 152 A 22 63 0 0 0 ${cx} 278`}
            stroke="#FFFFFF"
            strokeOpacity="0.20"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
        ))}

        {/* Front halves of helical induction coil windings (hollow tube look) */}
        {[245, 278, 311, 344, 377, 410].map((cx) => (
          <g key={`front-${cx}`}>
            {/* Outer tube shadow/fill */}
            <path
              d={`M ${cx} 152 A 22 63 0 0 1 ${cx} 278`}
              stroke="#450514"
              strokeOpacity="0.55"
              strokeWidth="13"
              strokeLinecap="round"
              fill="none"
            />
            {/* Tube main wall */}
            <path
              d={`M ${cx} 152 A 22 63 0 0 1 ${cx} 278`}
              stroke="url(#coilHighlight)"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
            {/* Specular highlight line */}
            <path
              d={`M ${cx + 1.5} 158 A 20 57 0 0 1 ${cx + 1.5} 272`}
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ))}

      </g>
    </svg>
  );
}

export default InductionCoilIllustration;
