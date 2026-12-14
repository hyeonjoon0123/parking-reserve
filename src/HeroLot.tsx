// 첫 화면 그림: 위에서 본 주차장. 내 차가 예약석으로 들어온다.
const SPOTS = [50, 102, 154, 206, 258, 310]
const PARKED: Record<number, string> = { 50: '#e5e9f0', 154: '#64748b', 310: '#94a3b8' }

function TopCar({ color }: { color: string }) {
  return (
    <g>
      <rect x="-17" y="-31" width="34" height="66" rx="12" fill="#000" opacity=".35" />
      <rect x="-18" y="-34" width="36" height="66" rx="12" fill={color} />
      <path d="M-13 -15 Q0 -22 13 -15 L11 -5 H-11 Z" fill="#0f172a" opacity=".85" />
      <rect x="-11" y="-4" width="22" height="17" rx="4" fill="#fff" opacity=".22" />
      <path d="M-11 15 H11 L13 23 Q0 27 -13 23 Z" fill="#0f172a" opacity=".85" />
      <rect x="-14" y="-33" width="7" height="3" rx="1.500" fill="#fef3c7" /><rect x="7" y="-33" width="7" height="3" rx="1.500" fill="#fef3c7" />
    </g>
  )
}

export default function HeroLot() {
  return (
    <svg className="lot" viewBox="0 0 360 182" aria-hidden="true">
      <rect x="180" y="10" width="52" height="106" fill="#ffc61a" opacity=".18" />
      {[24, 76, 128, 180, 232, 284, 336].map((x) => <rect key={x} x={x - 1.500} y="10" width="3" height="106" rx="1.500" fill="#fff" opacity=".35" />)}
      <rect x="22" y="8" width="316" height="4" rx="2" fill="#fff" opacity=".35" />
      {SPOTS.map((x) => PARKED[x] && <g key={x} transform={`translate(${x} 62)`}><TopCar color={PARKED[x]} /></g>)}
      <text x="206" y="108" textAnchor="middle" fill="#ffc61a" fontSize="11" fontWeight="800">예약석</text>
      <path d="M12 164 H348" stroke="#ffc61a" strokeWidth="2" strokeDasharray="12 10" opacity=".55" />
      <g className="mycar"><TopCar color="#3b82f6" /></g>
      <g className="tag">
        <rect x="236" y="120" width="92" height="28" rx="14" fill="#fff" />
        <text x="282" y="138.500" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">✓ 주차 완료</text>
      </g>
    </svg>
  )
}
