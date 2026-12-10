/** Layered creative frames: decorative vector artwork, sharp at every size. */
export function CreativeOrbit() {
  return <svg className="closing-artwork" viewBox="0 0 520 440" fill="none" aria-hidden="true">
    <ellipse cx="275" cy="369" rx="160" ry="24" fill="#263620" opacity=".08" />
    <g stroke="#678246" strokeWidth="1" opacity=".35">
      <ellipse cx="266" cy="219" rx="222" ry="109" transform="rotate(-29 266 219)" />
      <ellipse cx="266" cy="219" rx="203" ry="150" transform="rotate(24 266 219)" />
      <circle cx="266" cy="219" r="172" strokeDasharray="2 9" />
      <path d="M45 219H487M266 26V409" strokeDasharray="3 9" />
    </g>
    <g transform="translate(122 56) rotate(-17 126 156)">
      <rect x="18" y="20" width="244" height="298" rx="28" fill="#273b25" opacity=".12" />
      <rect width="244" height="298" rx="28" fill="#ccdca1" stroke="#7f995b" />
      {Array.from({length:9},(_,i)=><path key={i} d={`M20 ${45+i*25}H224`} stroke="#a0b879" strokeWidth="1" />)}
    </g>
    <g transform="translate(177 94) rotate(10 121 145)">
      <rect x="8" y="9" width="226" height="276" rx="24" fill="#273b25" opacity=".14" />
      <rect width="226" height="276" rx="24" fill="#f4f6e8" stroke="#809961" />
      <rect x="14" y="14" width="198" height="219" rx="15" fill="#24382d" />
      <circle cx="139" cy="78" r="39" fill="#dceaa5" />
      <circle cx="139" cy="78" r="51" stroke="#dceaa5" opacity=".22" />
      <path d="M14 191L77 100L146 201L184 146L212 186V218Q212 233 197 233H29Q14 233 14 218Z" fill="#6d8a62" />
      <path d="M14 213L73 160L128 211L170 184L212 215V218Q212 233 197 233H29Q14 233 14 218Z" fill="#aac18c" />
      <path d="M27 252H112M27 260H76" stroke="#7e936c" strokeWidth="3" strokeLinecap="round" />
      <circle cx="194" cy="255" r="7" fill="#b9ce94" />
    </g>
    <g transform="translate(79 254) rotate(-8 52 37)">
      <rect x="4" y="6" width="104" height="74" rx="20" fill="#24382d" opacity=".12" />
      <rect width="104" height="74" rx="20" fill="#304633" stroke="#71875a" />
      <path d="M43 24L65 37L43 50Z" fill="#e7f1c5" />
      <path d="M15 14H89M15 60H89" stroke="#829d68" strokeWidth="2" strokeDasharray="4 7" />
    </g>
    <circle cx="434" cy="128" r="12" fill="#496c42" />
    <circle cx="87" cy="148" r="5" fill="#708d4e" />
    <circle cx="386" cy="365" r="7" fill="#7b9654" />
    <circle cx="446" cy="291" r="20" stroke="#6f8a50" strokeWidth="1.5" />
    <circle cx="446" cy="291" r="10" stroke="#6f8a50" strokeWidth="1.5" />
  </svg>;
}
