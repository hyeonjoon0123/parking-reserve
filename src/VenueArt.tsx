import { useState } from 'react'
import type { VenueId } from './logic'

// 장소 카드의 그림. 실제 시설이 아니라 직접 그린 저녁 풍경이다.
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
// 같은 위치는 항상 같은 밝기가 나오게 하는 간단한 섞기
const lit = (a: number, b: number) => (a * 7 + b * 13 + a * b * 3) % 10

type Stops = [offset: number, color: string, opacity?: number][]
const Grad = ({ id, stops, side }: { id: string; stops: Stops; side?: boolean }) => (
  <linearGradient id={id} x1="0" y1="0" x2={side ? 1 : 0} y2={side ? 0 : 1}>
    {stops.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}
  </linearGradient>
)
const Glow = ({ id, color }: { id: string; color: string }) => (
  <radialGradient id={id}>
    <stop offset="0" stopColor={color} stopOpacity=".95" />
    <stop offset=".3" stopColor={color} stopOpacity=".45" />
    <stop offset="1" stopColor={color} stopOpacity="0" />
  </radialGradient>
)

function Car({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="22" cy="17" rx="25" ry="3" fill="#000" opacity=".4" />
      <path d="M1 14 V9 Q2 7 7 6.5 L13 1.5 Q14 .5 17 .5 H29 Q32 .5 34 2.500 L38 7 Q43 8 43.500 10 V14 Z" fill={color} />
      <path d="M13.500 6.5 L17 2.5 H23 V6.500 Z M25 2.5 H29 Q31 2.500 32.500 4 L34.500 6.5 H25 Z" fill="#b9d3ee" />
      <path d="M2 10 H43" stroke="#fff" strokeOpacity=".3" strokeWidth=".8" />
      <circle cx="10" cy="14" r="3.8" fill="#10131a" /><circle cx="34" cy="14" r="3.8" fill="#10131a" />
      <circle cx="10" cy="14" r="1.5" fill="#aab2c0" /><circle cx="34" cy="14" r="1.5" fill="#aab2c0" />
      <rect x="41" y="9.5" width="2.5" height="2" fill="#fff3c0" /><rect x="1" y="9.5" width="2" height="2" fill="#ff5a4f" />
    </g>
  )
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.500" y="-8" width="3" height="10" fill="#3b2b20" />
      <circle cy="-18" r="11" fill="#1f4a38" /><circle cx="-6" cy="-13" r="8" fill="#245441" /><circle cx="6" cy="-14" r="8" fill="#1a3f30" />
      <circle cx="-3" cy="-22" r="5" fill="#35705a" opacity=".8" />
    </g>
  )
}

function People({ y, xs }: { y: number; xs: number[] }) {
  return (
    <g fill="#10131c">
      {xs.map((x, i) => (
        <g key={x} transform={`translate(${x} ${y + (i % 3)})`}>
          <circle cy="-9" r="2.1" /><path d="M-2.600 0 L-2 -6 Q0 -8 2 -6 L2.600 0 H1 L0 -3 L-1 0 Z" />
        </g>
      ))}
    </g>
  )
}

const Sky = ({ id }: { id: string }) => (
  <>
    <Grad id={`${id}-sky`} stops={[[0, '#18264a'], [.55, '#4a5d93'], [.82, '#c98d8a'], [1, '#f4bd84']]} />
    <rect width="400" height="220" fill={`url(#${id}-sky)`} />
    {range(14).map((i) => <circle key={i} cx={(i * 67 + 23) % 400} cy={(i * 29) % 55 + 6} r={i % 3 ? 0.6 : 1} fill="#fff" opacity=".7" />)}
  </>
)

function Store() {
  return (
    <>
      <defs>
        <Grad id="st-wall" stops={[[0, '#d9cfc0'], [1, '#a2958a']]} />
        <Grad id="st-side" side stops={[[0, '#7c716b'], [1, '#5b534f']]} />
        <Grad id="st-glass" stops={[[0, '#ffeab0'], [1, '#f2a94a']]} />
        <Grad id="st-road" stops={[[0, '#3b404c'], [1, '#1d2129']]} />
        <Glow id="st-glow" color="#ffd27a" />
      </defs>
      <Sky id="st" />
      {/* 뒤쪽 건물들 */}
      {[[0, 92, 46], [40, 112, 30], [330, 80, 42], [366, 104, 34]].map(([x, y, w]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={180 - y} fill="#283354" />
          {range(Math.floor((172 - y) / 10)).map((r) => range(Math.floor(w / 10)).map((c) => (
            lit(r, c + x) > 5 && <rect key={`${r}-${c}`} x={x + 3 + c * 10} y={y + 5 + r * 10} width="4" height="5" fill="#ffd98a" opacity=".55" />
          )))}
        </g>
      ))}
      {/* 본관과 옆면 */}
      <path d="M300 46 L332 58 V180 H300 Z" fill="url(#st-side)" />
      <rect x="70" y="46" width="230" height="134" fill="url(#st-wall)" />
      <rect x="66" y="41" width="238" height="7" fill="#efe7da" />
      <path d="M300 41 L336 54 V60 L300 48 Z" fill="#8d8279" />
      {range(5).map((i) => <path key={i} d={`M300 ${68 + i * 20} L332 ${77 + i * 19}`} stroke="#ffd98a" strokeWidth="5" opacity=".35" />)}
      {/* 층마다 불 켜진 창 */}
      {range(4).map((r) => range(10).map((c) => (
        <g key={`${r}-${c}`}>
          <rect x={78 + c * 22} y={74 + r * 20} width="18" height="14" fill={lit(r, c) > 2 ? 'url(#st-glass)' : '#46567a'} />
          <path d={`M${87 + c * 22} ${74 + r * 20} v14`} stroke="#6d625a" strokeWidth=".8" />
          <path d={`M${79 + c * 22} ${84 + r * 20} l7 -9 h4 l-8 10 z`} fill="#fff" opacity=".22" />
        </g>
      )))}
      <rect x="128" y="52" width="114" height="17" rx="2" fill="#1b2340" />
      <text x="185" y="64.500" textAnchor="middle" fill="#ffe9b8" fontSize="11" fontWeight="700" letterSpacing="2">HANBIT</text>
      {/* 1층 쇼윈도와 출입구 */}
      <ellipse cx="185" cy="176" rx="120" ry="34" fill="url(#st-glow)" opacity=".6" />
      <rect x="76" y="154" width="218" height="26" fill="url(#st-glass)" />
      {range(12).map((i) => <rect key={i} x={76 + i * 19.8} y="154" width="2" height="26" fill="#5f5148" />)}
      <rect x="164" y="156" width="42" height="24" fill="#fff4d2" /><path d="M185 156 v24" stroke="#5f5148" strokeWidth="1.500" />
      <path d="M150 149 H220 L226 156 H144 Z" fill="#2b3150" />
      {/* 주차장 입구 */}
      <path d="M304 180 V152 H330 V180 Z" fill="#141821" />
      <rect x="307" y="141" width="20" height="9" rx="1.500" fill="#1d4ed8" /><text x="317" y="148.500" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="800">P</text>
      <path d="M305 169 L328 165" stroke="#e5484d" strokeWidth="2.500" strokeDasharray="5 3" />
      <rect y="180" width="400" height="8" fill="#8f8a86" />
      <rect y="188" width="400" height="32" fill="url(#st-road)" />
      <path d="M0 206 H400" stroke="#f5c542" strokeWidth="1.500" strokeDasharray="16 12" opacity=".8" />
      <Tree x={60} y={181} /><Tree x={352} y={182} s={1.150} /><Tree x={24} y={182} s={.8} />
      <People y={185} xs={[96, 108, 134, 172, 196, 240, 252, 280]} />
      <Car x={72} y={190} color="#c33d3d" /><Car x={232} y={196} s={1.150} color="#e8ebf0" />
    </>
  )
}

function Stadium() {
  return (
    <>
      <defs>
        <Grad id="sd-wall" side stops={[[0, '#56627f'], [.5, '#d7deea'], [1, '#4c5874']]} />
        <Grad id="sd-inner" stops={[[0, '#202a46'], [1, '#46557c']]} />
        <Grad id="sd-lot" stops={[[0, '#40454f'], [1, '#1c2028']]} />
        <Grad id="sd-beam" stops={[[0, '#fdfbe6', .5], [1, '#fdfbe6', 0]]} />
        <Glow id="sd-glow" color="#fffbe0" />
        <Glow id="sd-field" color="#b8ffb0" />
      </defs>
      <Sky id="sd" />
      {/* 조명탑과 빛줄기 */}
      {[46, 120, 280, 354].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 36 L${x < 200 ? x + 30 : x - 80} 120 L${x < 200 ? x + 80 : x - 30} 120 Z`} fill="url(#sd-beam)" opacity=".55" />
          <path d={`M${x - 3} 130 L${x - 1} 36 H${x + 1} L${x + 3} 130 Z`} fill="#222a40" />
          <circle cx={x} cy={i % 3 ? 34 : 30} r="26" fill="url(#sd-glow)" />
          <rect x={x - 13} y={i % 3 ? 27 : 23} width="26" height="13" rx="2" fill="#2b3450" />
          {range(2).map((r) => range(5).map((c) => <circle key={`${r}-${c}`} cx={x - 9 + c * 4.500} cy={(i % 3 ? 31 : 27) + r * 5} r="1.600" fill="#fffdf0" />))}
        </g>
      ))}
      {/* 경기장 안쪽과 외벽 */}
      <ellipse cx="200" cy="104" rx="170" ry="30" fill="url(#sd-inner)" />
      <ellipse cx="200" cy="102" rx="100" ry="20" fill="url(#sd-field)" opacity=".75" />
      {range(60).map((i) => <circle key={i} cx={44 + (i * 47) % 312} cy={92 + (i * 11) % 14} r=".9" fill={['#ffd98a', '#fff', '#ff8a80'][i % 3]} opacity=".8" />)}
      <path d="M30 104 Q200 152 370 104 L356 172 Q200 196 44 172 Z" fill="url(#sd-wall)" />
      {range(27).map((i) => {
        const t = (i + 0.500) / 27
        const x = 36 + t * 328
        const top = 104 + 96 * t * (1 - t)
        return (
          <g key={i}>
            <path d={`M${x} ${top + 3} L${200 + (x - 200) * .96} ${170 + 46 * t * (1 - t)}`} stroke="#3d4763" strokeWidth="3.500" />
            <rect x={x + 2} y={top + 34} width="7" height="12" rx="3" fill="#ffd27a" opacity={lit(i, 2) > 3 ? .9 : .35} />
          </g>
        )
      })}
      <path d="M30 104 Q200 152 370 104" fill="none" stroke="#f4f7fc" strokeWidth="6" />
      <path d="M36 116 Q200 164 364 116" fill="none" stroke="#e5484d" strokeWidth="4" />
      <rect x="150" y="131" width="100" height="16" rx="2" fill="#141b33" />
      <text x="200" y="142.500" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" letterSpacing="2">SAEBIT</text>
      <path d="M170 184 V164 Q200 154 230 164 V184 Z" fill="#ffe3a3" />
      {[180, 190, 200, 210, 220].map((x) => <path key={x} d={`M${x} 161 V184`} stroke="#6b5a3c" />)}
      {/* 광장과 주차장 */}
      <path d="M0 184 Q200 172 400 184 V220 H0 Z" fill="url(#sd-lot)" />
      {range(12).map((i) => <path key={i} d={`M${8 + i * 35} 220 L${40 + i * 29} 196`} stroke="#d9dde5" strokeWidth=".9" opacity=".5" />)}
      <People y={188} xs={[118, 130, 142, 158, 166, 182, 194, 212, 224, 236, 250, 262, 276]} />
      {[['#2f62c9', 14], ['#e8ebf0', 74], ['#3a3f4c', 134], ['#c33d3d', 230], ['#d8b23c', 290], ['#e8ebf0', 346]].map(([c, x]) => (
        <Car key={x} x={x as number} y={200} color={c as string} />
      ))}
      <Tree x={20} y={186} /><Tree x={382} y={186} />
    </>
  )
}

function Hall() {
  return (
    <>
      <defs>
        <Grad id="hl-shell" stops={[[0, '#ffffff'], [1, '#a9a6c4']]} />
        <Grad id="hl-shell2" stops={[[0, '#d9d5ee'], [1, '#77719c']]} />
        <Grad id="hl-glass" stops={[[0, '#fff0c2'], [1, '#e7933f']]} />
        <Grad id="hl-water" stops={[[0, '#394a78'], [1, '#141c34']]} />
        <Glow id="hl-glow" color="#ffcf80" />
        <Glow id="hl-violet" color="#b794ff" />
      </defs>
      <Sky id="hl" />
      <ellipse cx="200" cy="120" rx="190" ry="90" fill="url(#hl-violet)" opacity=".4" />
      {/* 겹친 곡면 지붕 */}
      <path d="M38 168 Q70 62 196 56 Q150 98 150 168 Z" fill="url(#hl-shell2)" />
      <path d="M362 168 Q334 70 214 48 Q260 100 254 168 Z" fill="url(#hl-shell2)" />
      <path d="M78 168 Q100 40 262 36 Q206 80 204 168 Z" fill="url(#hl-shell)" />
      <path d="M322 168 Q316 84 236 58 Q262 110 244 168 Z" fill="url(#hl-shell)" />
      <path d="M78 168 Q100 40 262 36" fill="none" stroke="#fff" strokeWidth="1.500" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${98 + i * 24} 168 Q${118 + i * 24} ${66 + i * 8} ${250 - i * 4} ${40 + i * 6}`} fill="none" stroke="#8d88ad" strokeWidth=".8" opacity=".6" />)}
      {/* 유리 로비 */}
      <ellipse cx="200" cy="164" rx="130" ry="40" fill="url(#hl-glow)" opacity=".7" />
      <path d="M92 168 V132 Q200 96 308 132 V168 Z" fill="url(#hl-glass)" />
      {range(19).map((i) => <path key={i} d={`M${100 + i * 11.100} ${133 - 17 * Math.sin((Math.PI * (i + .7)) / 20)} V168`} stroke="#6c4a34" strokeWidth="1.200" />)}
      <path d="M92 150 H308" stroke="#6c4a34" strokeWidth="1.200" />
      <path d="M92 132 Q200 96 308 132" fill="none" stroke="#3b3357" strokeWidth="3" />
      <rect x="166" y="119" width="68" height="14" rx="2" fill="#2a2148" />
      <text x="200" y="129.500" textAnchor="middle" fill="#fff" fontSize="9.500" fontWeight="700" letterSpacing="3">NURI</text>
      {[62, 328].map((x) => (
        <g key={x}>
          <rect x={x} y="112" width="14" height="50" fill="#a3324f" /><rect x={x + 2} y="117" width="10" height="3" fill="#ffe3a3" />
          <rect x={x + 2} y="124" width="10" height="1.500" fill="#fff" opacity=".7" /><path d={`M${x + 7} 162 V172`} stroke="#222a40" strokeWidth="2" />
        </g>
      ))}
      {/* 계단 */}
      {range(4).map((i) => <rect key={i} x={84 - i * 9} y={168 + i * 4} width={232 + i * 18} height="4" fill={i % 2 ? '#8e89a0' : '#b7b2c6'} />)}
      <People y={178} xs={[122, 140, 186, 196, 214, 258, 272]} />
      {/* 수면과 반영 */}
      <rect y="184" width="400" height="36" fill="url(#hl-water)" />
      {range(26).map((i) => (
        <rect key={i} x={96 + ((i * 37) % 200)} y={188 + ((i * 7) % 28)} width={6 + (i % 4) * 6} height="1.200" fill={i % 4 ? '#ffd48a' : '#d9d5ee'} opacity={.65 - ((i * 7) % 28) / 60} />
      ))}
      <Tree x={24} y={184} s={1.200} /><Tree x={50} y={184} s={.8} /><Tree x={352} y={184} s={.85} /><Tree x={378} y={184} s={1.200} />
    </>
  )
}

function Galleria() {
  return (
    <>
      <defs>
        <Grad id="gl-wall" side stops={[[0, '#3c4a6e'], [.5, '#8fa0c4'], [1, '#35415f']]} />
        <Glow id="gl-glow" color="#ffd98a" />
      </defs>
      <Sky id="gl" />
      {[[14, 108, 50], [332, 96, 56]].map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height={184 - y} fill="#27324f" />)}
      <rect x="92" y="30" width="216" height="154" rx="6" fill="url(#gl-wall)" />
      {range(9).map((r) => range(14).map((c) => (
        <rect key={`${r}-${c}`} x={99 + c * 14.600} y={40 + r * 13} width="11" height="9" fill={lit(r, c) > 4 ? '#ffe3a0' : '#2c3859'} opacity=".85" />
      )))}
      <ellipse cx="200" cy="172" rx="140" ry="34" fill="url(#gl-glow)" opacity=".7" />
      <rect x="92" y="156" width="216" height="28" fill="#ffe9b4" />
      {range(12).map((i) => <rect key={i} x={92 + i * 19.500} y="156" width="2" height="28" fill="#6b5a3c" />)}
      <rect x="170" y="149" width="60" height="8" fill="#1b2340" />
      <rect y="184" width="400" height="36" fill="#262b36" />
      <path d="M0 204 H400" stroke="#f5c542" strokeWidth="1.500" strokeDasharray="16 12" />
      <Tree x={52} y={184} /><Tree x={340} y={184} s={1.100} />
      <People y={188} xs={[112, 128, 176, 190, 224, 260, 284]} />
      <Car x={60} y={192} color="#2f62c9" /><Car x={270} y={196} color="#e8ebf0" />
    </>
  )
}

function Ballpark() {
  return (
    <>
      <defs>
        <Grad id="bp-brick" stops={[[0, '#b4603f'], [1, '#7a3a28']]} />
        <Glow id="bp-glow" color="#fffbe0" />
      </defs>
      <Sky id="bp" />
      {[40, 130, 270, 360].map((x) => (
        <g key={x}>
          <path d={`M${x} 130 V40`} stroke="#222a40" strokeWidth="4" />
          <circle cx={x} cy="36" r="28" fill="url(#bp-glow)" />
          <rect x={x - 14} y="28" width="28" height="14" rx="2" fill="#2b3450" />
          {range(5).map((c) => <circle key={c} cx={x - 9 + c * 4.500} cy="35" r="1.700" fill="#fffdf0" />)}
        </g>
      ))}
      <path d="M34 92 L120 78 H280 L366 92 V184 H34 Z" fill="url(#bp-brick)" />
      <path d="M34 92 L120 78 H280 L366 92" fill="none" stroke="#f4f7fc" strokeWidth="5" />
      {range(16).map((i) => <path key={i} d={`M${46 + i * 20.500} 184 V140 Q${52 + i * 20.500} 130 ${58 + i * 20.500} 140 V184 Z`} fill="#ffd27a" opacity={lit(i, 3) > 3 ? .95 : .45} />)}
      {range(18).map((i) => <rect key={i} x={50 + i * 17} y="104" width="9" height="14" fill="#ffe3a3" opacity=".6" />)}
      {/* 야구공 장식 */}
      <circle cx="200" cy="96" r="15" fill="#fff" />
      <path d="M190 85 Q198 96 190 107 M210 85 Q202 96 210 107" fill="none" stroke="#e5484d" strokeWidth="1.500" strokeDasharray="2 2" />
      <rect y="184" width="400" height="36" fill="#262b36" />
      {range(12).map((i) => <path key={i} d={`M${8 + i * 35} 220 L${40 + i * 29} 198`} stroke="#d9dde5" strokeWidth=".9" opacity=".5" />)}
      <People y={188} xs={[80, 96, 108, 150, 162, 178, 192, 206, 222, 236, 252, 296, 314]} />
      <Car x={30} y={200} color="#e8772e" /><Car x={120} y={200} color="#e8ebf0" /><Car x={240} y={200} color="#3a3f4c" /><Car x={330} y={200} color="#c33d3d" />
    </>
  )
}

function ThemePark() {
  return (
    <>
      <defs><Glow id="ow-glow" color="#ffd27a" /></defs>
      <Sky id="ow" />
      {/* 대관람차 */}
      <g stroke="#e8ebf0" strokeWidth="2" fill="none">
        <path d="M270 184 L300 92 L330 184" />
        <circle cx="300" cy="92" r="58" />
        {range(6).map((i) => <path key={i} d="M242 92 H358" transform={`rotate(${i * 30} 300 92)`} />)}
      </g>
      {range(12).map((i) => <circle key={i} cx={300 + 58 * Math.cos((i * Math.PI) / 6)} cy={92 + 58 * Math.sin((i * Math.PI) / 6)} r="7" fill={['#ff8a80', '#ffd98a', '#8fd0ff'][i % 3]} />)}
      {/* 놀이열차 선로 */}
      <path d="M10 160 Q60 60 110 130 T230 140" fill="none" stroke="#e5484d" strokeWidth="5" />
      {[24, 52, 84, 118, 160, 196].map((x, i) => <path key={x} d={`M${x} ${[137, 111, 107, 135, 152, 134][i]} V184`} stroke="#c9ced9" strokeWidth="2" />)}
      {/* 정문 */}
      <ellipse cx="160" cy="174" rx="90" ry="34" fill="url(#ow-glow)" opacity=".7" />
      <path d="M112 184 V142 Q160 112 208 142 V184 H190 V154 Q160 138 130 154 V184 Z" fill="#f3e7c9" />
      <path d="M112 142 Q160 112 208 142" fill="none" stroke="#3f7a55" strokeWidth="7" />
      <rect y="184" width="400" height="36" fill="#262b36" />
      {range(12).map((i) => <path key={i} d={`M${8 + i * 35} 220 L${40 + i * 29} 198`} stroke="#d9dde5" strokeWidth=".9" opacity=".5" />)}
      <Tree x={22} y={184} s={1.300} /><Tree x={70} y={184} /><Tree x={240} y={184} /><Tree x={380} y={184} s={1.300} />
      <People y={188} xs={[122, 134, 146, 164, 178, 196, 214]} />
      <Car x={40} y={198} color="#d8b23c" /><Car x={250} y={198} color="#e8ebf0" /><Car x={320} y={198} color="#2f62c9" />
    </>
  )
}

const ART = { hanbit: Store, saebit: Stadium, nuri: Hall, galleria: Galleria, ballpark: Ballpark, oworld: ThemePark }

// public/venues/<장소>.jpg 사진이 있으면 사진을, 없으면 그림을 보여준다.
export default function VenueArt({ id }: { id: VenueId }) {
  const [noPhoto, setNoPhoto] = useState(false)
  const Scene = ART[id]
  if (!noPhoto) {
    return (
      <span className="shot">
        <img src={`/venues/${id}.jpg`} alt="" onError={() => setNoPhoto(true)} />
      </span>
    )
  }
  return (
    <svg viewBox="0 0 400 220" aria-hidden="true">
      <Scene />
    </svg>
  )
}
