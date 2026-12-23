/**
 * Architectural illustration of the IAA modern academic building for splash and login screens.
 */
export function CampusScene({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 480 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMax slice"
        aria-label="Institute of Accountancy Arusha campus building illustration"
      >
        <defs>
          <linearGradient id="skyGrad" x1="240" y1="0" x2="240" y2="170" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6AA7E8" />
            <stop offset="0.55" stopColor="#BFD9F5" />
            <stop offset="1" stopColor="#E6F0FA" />
          </linearGradient>
          <linearGradient id="glassGrad" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#1D4E89" />
            <stop offset="0.5" stopColor="#2F6DB3" />
            <stop offset="1" stopColor="#7DB2E8" />
          </linearGradient>
          <linearGradient id="lawnGrad" x1="0" y1="185" x2="0" y2="240" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4A8B45" />
            <stop offset="1" stopColor="#245123" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width="480" height="190" fill="url(#skyGrad)" />
        {/* Soft clouds */}
        <ellipse cx="95" cy="54" rx="44" ry="12" fill="white" fillOpacity="0.65" />
        <ellipse cx="122" cy="48" rx="30" ry="11" fill="white" fillOpacity="0.7" />
        <ellipse cx="365" cy="42" rx="52" ry="13" fill="white" fillOpacity="0.55" />
        <ellipse cx="395" cy="50" rx="28" ry="10" fill="white" fillOpacity="0.6" />

        {/* Distant Mount Meru inspired ridge */}
        <path d="M0 165L80 120L160 148L240 108L330 140L410 112L480 142V188H0V165Z" fill="#7EA6D0" fillOpacity="0.45" />

        {/* Left wing */}
        <rect x="44" y="102" width="128" height="86" fill="#E8DFD1" />
        <rect x="44" y="96" width="128" height="8" fill="#B89F82" />
        {/* Left wing windows */}
        {[58, 84, 110, 136].map((x) => (
          <g key={`lw-${x}`}>
            <rect x={x} y="114" width="18" height="22" rx="1.5" fill="url(#glassGrad)" />
            <rect x={x} y="146" width="18" height="22" rx="1.5" fill="url(#glassGrad)" />
            <line x1={x + 9} y1="114" x2={x + 9} y2="136" stroke="#DBEAFE" strokeWidth="1" strokeOpacity="0.7" />
            <line x1={x + 9} y1="146" x2={x + 9} y2="168" stroke="#DBEAFE" strokeWidth="1" strokeOpacity="0.7" />
          </g>
        ))}

        {/* Right wing */}
        <rect x="308" y="102" width="128" height="86" fill="#E8DFD1" />
        <rect x="308" y="96" width="128" height="8" fill="#B89F82" />
        {[322, 348, 374, 400].map((x) => (
          <g key={`rw-${x}`}>
            <rect x={x} y="114" width="18" height="22" rx="1.5" fill="url(#glassGrad)" />
            <rect x={x} y="146" width="18" height="22" rx="1.5" fill="url(#glassGrad)" />
            <line x1={x + 9} y1="114" x2={x + 9} y2="136" stroke="#DBEAFE" strokeWidth="1" strokeOpacity="0.7" />
            <line x1={x + 9} y1="146" x2={x + 9} y2="168" stroke="#DBEAFE" strokeWidth="1" strokeOpacity="0.7" />
          </g>
        ))}

        {/* Central Academic Block */}
        <rect x="164" y="76" width="152" height="114" fill="#F2EBE0" />
        <rect x="158" y="70" width="164" height="9" fill="#0B4EA2" />
        <path d="M180 70L240 50L300 70H180Z" fill="#DCE6F2" stroke="#0B4EA2" strokeWidth="2" />
        {/* Clock medallion */}
        <circle cx="240" cy="62" r="6" fill="white" stroke="#0B4EA2" strokeWidth="1.5" />
        <line x1="240" y1="62" x2="240" y2="58.5" stroke="#0B4EA2" strokeWidth="1.2" />
        <line x1="240" y1="62" x2="243" y2="63.5" stroke="#0B4EA2" strokeWidth="1.2" />

        {/* Atrium glass curtain wall */}
        <rect x="190" y="90" width="100" height="58" rx="2" fill="url(#glassGrad)" />
        {[210, 230, 250, 270].map((x) => (
          <line key={`ag-${x}`} x1={x} y1="90" x2={x} y2="148" stroke="#E0F2FE" strokeWidth="1.2" strokeOpacity="0.75" />
        ))}
        {[110, 130].map((y) => (
          <line key={`ah-${y}`} x1="190" y1={y} x2="290" y2={y} stroke="#E0F2FE" strokeWidth="1.2" strokeOpacity="0.75" />
        ))}

        {/* Pillars & Entrance */}
        <rect x="184" y="148" width="112" height="6" fill="#B89F82" />
        {[192, 218, 256, 282].map((x) => (
          <rect key={`pl-${x}`} x={x} y="154" width="6" height="36" fill="#DCD3C6" />
        ))}
        <rect x="228" y="158" width="24" height="32" fill="#0F2B50" />
        <line x1="240" y1="158" x2="240" y2="190" stroke="#93C5FD" strokeWidth="1.2" />

        {/* Campus lawn & walkway */}
        <rect x="0" y="188" width="480" height="52" fill="url(#lawnGrad)" />
        <path d="M196 190H284L340 240H140L196 190Z" fill="#DCE3EC" />
        <path d="M236 190H244L250 240H230L236 190Z" fill="#CBD5E1" />

        {/* Courtyard trees */}
        <g>
          <rect x="24" y="150" width="8" height="44" fill="#5C4033" />
          <circle cx="28" cy="136" r="24" fill="#2F6F36" />
          <circle cx="16" cy="144" r="16" fill="#3D8341" />
          <circle cx="42" cy="144" r="16" fill="#255B2B" />
        </g>
        <g>
          <rect x="444" y="148" width="8" height="46" fill="#5C4033" />
          <circle cx="448" cy="132" r="25" fill="#2F6F36" />
          <circle cx="434" cy="140" r="17" fill="#3D8341" />
          <circle cx="462" cy="142" r="16" fill="#255B2B" />
        </g>
        {/* Hedge accents */}
        <ellipse cx="115" cy="190" rx="46" ry="10" fill="#3A7738" />
        <ellipse cx="365" cy="190" rx="46" ry="10" fill="#3A7738" />
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-[#07336E]/80 via-transparent to-[#0B4EA2]/25 pointer-events-none" />
    </div>
  );
}
