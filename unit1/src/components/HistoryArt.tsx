/** Cartoon illustration for «التاريخ»: an open scroll with the timeline of historical ages, an hourglass and a quill. */
export default function HistoryArt({ className = "" }: { className?: string }) {
  const stars = [[60, 60, 7], [140, 38, 5], [700, 50, 7], [750, 110, 5], [80, 170, 5]];
  const ages = [
    { x: 175, icon: "🪨", t: "ما قبل التاريخ", c: "#a16207" },
    { x: 325, icon: "🏛️", t: "القديمة", c: "#b45309" },
    { x: 475, icon: "🕌", t: "الإسلامية", c: "#0f766e" },
    { x: 625, icon: "🏙️", t: "الحديثة", c: "#4f46e5" },
  ];
  return (
    <svg viewBox="0 0 800 560" className={className} role="img" aria-label="رسم توضيحي لمخطوطة تاريخية عليها الخط الزمني للعصور التاريخية مع ساعة رملية وريشة" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fffdf7" /><stop offset="60%" stopColor="#eef0ff" /><stop offset="100%" stopColor="#e6f6f3" /></linearGradient>
        <linearGradient id="h-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff7e0" /><stop offset="100%" stopColor="#f3e2b3" /></linearGradient>
        <linearGradient id="h-roll" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#b8860b" /><stop offset="50%" stopColor="#ffe082" /><stop offset="100%" stopColor="#b8860b" /></linearGradient>
        <linearGradient id="h-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe082" /><stop offset="100%" stopColor="#c99312" /></linearGradient>
        <linearGradient id="h-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.9" /><stop offset="100%" stopColor="#bae6fd" stopOpacity="0.6" /></linearGradient>
      </defs>
      <rect width="800" height="560" rx="40" fill="url(#h-sky)" />
      {/* decorative squares like the textbook unit cover */}
      {[[600, 30, 18], [655, 70, -12], [710, 25, 25], [560, 85, 8]].map(([x, y, r], i) => (
        <rect key={i} x={x} y={y} width="38" height="38" fill="none" stroke="#818cf8" strokeWidth="3" opacity="0.45" transform={`rotate(${r} ${x + 19} ${y + 19})`} />
      ))}
      {stars.map(([x, y, r], i) => (
        <path key={i} d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill="#d4a017">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="2.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
        </path>
      ))}
      {/* title ribbon */}
      <g>
        <path d="M250 50 H550 L535 78 L550 106 H250 L265 78 Z" fill="#c2575a" />
        <text x="400" y="88" textAnchor="middle" fontFamily="Cairo, sans-serif" fontSize="28" fontWeight="900" fill="#fff">الوحدة الأولى: التاريخ</text>
      </g>
      {/* scroll */}
      <rect x="95" y="150" width="610" height="260" rx="10" fill="url(#h-paper)" stroke="#d6b866" strokeWidth="2" />
      <rect x="70" y="138" width="30" height="284" rx="15" fill="url(#h-roll)" />
      <rect x="700" y="138" width="30" height="284" rx="15" fill="url(#h-roll)" />
      {[0, 1, 2].map((i) => <line key={i} x1="140" y1={190 + i * 16} x2={420 - i * 60} y2={190 + i * 16} stroke="#c8a96a" strokeWidth="3" strokeLinecap="round" opacity="0.6" />)}
      <text x="660" y="200" textAnchor="end" fontFamily="Amiri, serif" fontSize="24" fontWeight="700" fill="#7c2d12">العصور التاريخية</text>
      {/* timeline */}
      <line x1="140" y1="320" x2="665" y2="320" stroke="#4f46e5" strokeWidth="6" strokeLinecap="round" />
      <path d="M140 320 l16 -9 v18 z" fill="#4f46e5" />
      {ages.map((a, i) => (
        <g key={a.t}>
          <circle cx={a.x} cy="320" r="38" fill="#fff" stroke={a.c} strokeWidth="5">
            <animate attributeName="r" values="36;39;36" dur="3s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
          </circle>
          <text x={a.x} y="334" textAnchor="middle" fontSize="36">{a.icon}</text>
          <rect x={a.x - 62} y="368" width="124" height="28" rx="14" fill={a.c} />
          <text x={a.x} y="388" textAnchor="middle" fontFamily="Cairo, sans-serif" fontSize="15" fontWeight="900" fill="#fff">{a.t}</text>
          <circle cx={a.x + 30} cy="290" r="13" fill="url(#h-gold)" />
          <text x={a.x + 30} y="296" textAnchor="middle" fontFamily="Cairo, sans-serif" fontSize="15" fontWeight="900" fill="#7c2d12">{["١", "٢", "٣", "٤"][i]}</text>
        </g>
      ))}
      {/* hourglass */}
      <g transform="translate(120 470)">
        <rect x="-36" y="-62" width="72" height="10" rx="4" fill="#92400e" />
        <rect x="-36" y="52" width="72" height="10" rx="4" fill="#92400e" />
        <path d="M-28 -52 H28 Q28 -10 4 0 Q28 10 28 52 H-28 Q-28 10 -4 0 Q-28 -10 -28 -52 Z" fill="url(#h-glass)" stroke="#7dd3fc" strokeWidth="2" />
        <path d="M-20 -40 H20 Q16 -16 0 -4 Q-16 -16 -20 -40 Z" fill="#f59e0b">
          <animate attributeName="opacity" values="1;0.6;1" dur="3s" repeatCount="indefinite" />
        </path>
        <path d="M-22 48 Q0 22 22 48 Z" fill="#f59e0b" />
        <line x1="0" y1="-4" x2="0" y2="40" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3 4">
          <animate attributeName="stroke-dashoffset" values="0;-14" dur="0.8s" repeatCount="indefinite" />
        </line>
      </g>
      {/* quill + ink */}
      <g transform="translate(680 485)">
        <path d="M-24 18 h48 l-6 26 h-36 z" fill="#1e293b" />
        <ellipse cx="0" cy="18" rx="24" ry="6" fill="#334155" />
        <path d="M2 14 C30 -40 60 -70 80 -78 C70 -50 44 -14 6 18 Z" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
        <path d="M6 16 L60 -60" stroke="#94a3b8" strokeWidth="2" />
      </g>
      <text x="400" y="520" textAnchor="middle" fontFamily="Amiri, serif" fontSize="28" fontWeight="700" fill="#0b4f3f">مَنْ لا ماضِيَ لَهُ لا حاضِرَ لَهُ</text>
    </svg>
  );
}
