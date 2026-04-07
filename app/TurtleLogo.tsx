export default function TurtleLogo({ size = 52 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <defs>
        <linearGradient id="shellGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="50%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <linearGradient id="shellRim" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#065f46" />
          <stop offset="100%" stopColor="#022c22" />
        </linearGradient>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <radialGradient id="shellShine" cx="40%" cy="30%" r="50%">
          <stop offset="0%" stopColor="rgba(255,255,255,.7)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>

      <ellipse cx="100" cy="108" rx="78" ry="62" fill="url(#goldGrad)" />
      <ellipse cx="100" cy="108" rx="72" ry="56" fill="url(#shellRim)" />
      <ellipse cx="100" cy="105" rx="66" ry="51" fill="url(#shellGrad)" />

      <g stroke="#064e3b" strokeWidth="1.5" fill="#0d9668" opacity=".85">
        <polygon points="100,78 115,88 115,108 100,118 85,108 85,88" />
        <polygon points="70,88 82,96 82,112 70,118 58,112 58,96" />
        <polygon points="130,88 142,96 142,112 130,118 118,112 118,96" />
        <polygon points="82,120 94,128 94,142 82,147 72,142 72,128" />
        <polygon points="118,120 130,128 130,142 118,147 106,142 106,128" />
      </g>
      <g fill="url(#goldGrad)">
        <circle cx="100" cy="98" r="3" />
        <circle cx="70" cy="103" r="2.5" />
        <circle cx="130" cy="103" r="2.5" />
        <circle cx="83" cy="133" r="2.5" />
        <circle cx="117" cy="133" r="2.5" />
      </g>
      <ellipse className="shell-highlight" cx="100" cy="105" rx="66" ry="51" fill="url(#shellShine)" />

      <ellipse cx="42" cy="140" rx="12" ry="8" fill="#065f46" />
      <ellipse cx="42" cy="138" rx="10" ry="6" fill="#10b981" />
      <ellipse cx="158" cy="140" rx="12" ry="8" fill="#065f46" />
      <ellipse cx="158" cy="138" rx="10" ry="6" fill="#10b981" />
      <ellipse cx="55" cy="62" rx="10" ry="7" fill="#065f46" />
      <ellipse cx="55" cy="60" rx="8" ry="5" fill="#10b981" />
      <ellipse cx="145" cy="62" rx="10" ry="7" fill="#065f46" />
      <ellipse cx="145" cy="60" rx="8" ry="5" fill="#10b981" />
      <polygon points="30,108 42,100 42,116" fill="#065f46" />

      <g className="turtle-head">
        <ellipse cx="170" cy="90" rx="18" ry="15" fill="#065f46" />
        <ellipse cx="170" cy="88" rx="16" ry="13" fill="#10b981" />
        <circle cx="176" cy="84" r="3.5" fill="white" />
        <circle cx="177" cy="84" r="2.2" fill="#0f172a" />
        <circle cx="177.8" cy="83.3" r=".8" fill="white" />
        <path d="M 168 94 Q 174 97 180 94" stroke="#064e3b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
