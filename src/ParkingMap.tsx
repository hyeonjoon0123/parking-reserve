import { useLayoutEffect, useRef, useState } from 'react'
import { floorName, spotName, type Floor, type SpotState, type VenueId } from './logic'

export const TEXT: Record<SpotState, string> = {
  open: '예약 가능', booked: '예약됨', mine: '내 예약', released: '노쇼 → 현장 전환', walkin: '현장 방문 전용',
}
const ZONES = ['A', 'B', 'C', 'D']
export const zoneOf = (n: number) => ZONES[Math.floor((n - 1) / 10)]
// 현장 방문 구역에 있는 특수 칸 (예약 비율이 최대 50%여도 31번부터는 예약 대상이 아니다)
const SPECIAL: Record<number, [mark: string, name: string, kind: string]> = {
  31: ['♿', '장애인 전용', 'access'],
  32: ['♿', '장애인 전용', 'access'],
  39: ['EV', '전기차 충전', 'ev'],
  40: ['EV', '전기차 충전', 'ev'],
}

type Props = {
  floor: Floor
  venue: VenueId
  stateOf: (n: number) => SpotState
  selected: number | null
  onSelect: (n: number) => void
}

// 위에서 본 차 모양 (주차된 자리에 표시)
function Car() {
  return (
    <svg className="car" viewBox="0 0 24 44" aria-hidden="true">
      <rect x="2" y="1" width="20" height="42" rx="7" />
      <path d="M5 13 Q12 9 19 13 L18 18 H6 Z M6 31 H18 L19 35 Q12 38 5 35 Z" fill="#fff" opacity=".85" />
    </svg>
  )
}

// 자리 번호와 구역(10칸 단위)은 모든 장소가 같고, 도면 구조만 장소마다 다르다.
// 백화점: 엘리베이터 홀 앞 가로 4열 / 경기장: 게이트와 중앙 보행로 양옆 4블록 / 공연장: 로비를 둘러싼 ㄷ자
// 갤러리아: 가운데 엘리베이터 홀 / 야구장: 가운데 4블록과 위아래 가로열 / 오월드: 녹지가 있는 야외 주차장
export default function ParkingMap({ floor, venue, stateOf, selected, onSelect }: Props) {
  const [zoom, setZoom] = useState(false)
  const map = useRef<HTMLDivElement>(null)
  const [route, setRoute] = useState('')

  // 차량 입구 → 왼쪽 통로 → 자리 앞 통로 → 선택한 자리. 화면의 실제 위치를 재서 그린다.
  useLayoutEffect(() => {
    const root = map.current
    if (!root) return
    const draw = () => {
      const spot = root.querySelector<HTMLElement>('.spot.selected')
      if (!spot) return setRoute('')
      const base = root.getBoundingClientRect()
      const box = (el: Element) => {
        const r = el.getBoundingClientRect()
        const x = r.left - base.left - root.clientLeft
        const y = r.top - base.top - root.clientTop
        return { x, y, w: r.width, h: r.height, cx: x + r.width / 2, cy: y + r.height / 2 }
      }
      const to = box(spot)
      const gate = box(root.querySelector('.ramps > div')!)
      const sideX = box(root.querySelector('.side')!).cx
      const lanes = [...root.querySelectorAll('.lane')].map((el) => box(el).cy)
      const laneY = lanes.reduce((a, b) => (Math.abs(b - to.cy) < Math.abs(a - to.cy) ? b : a))
      const column = spot.parentElement!.classList.contains('column')
      const left = spot.parentElement!.classList.contains('left')
      const end = column
        ? [[left ? to.x + to.w + 8 : to.x - 8, laneY], [left ? to.x + to.w + 8 : to.x - 8, to.cy], [to.cx, to.cy]]
        : [[to.cx, laneY], [to.cx, to.cy]]
      setRoute([[gate.cx, gate.y], [sideX, gate.y], [sideX, laneY], ...end].map((p) => p.join(',')).join(' '))
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(root)
    return () => observer.disconnect()
  }, [selected, floor, venue, zoom])

  const bay = (n: number, style?: React.CSSProperties) => {
    const s = stateOf(n)
    const picked = selected === n
    const special = SPECIAL[n]
    const label = `${spotName(floor, n, venue)} ${special ? `${special[1]}, ` : ''}${TEXT[s]}`
    return (
      <button type="button" key={n} disabled={s !== 'open'} onClick={() => onSelect(n)}
        className={`spot ${s} ${picked ? 'selected' : ''} ${special?.[2] ?? ''}`} style={style}
        aria-pressed={picked} aria-label={label} title={label}>
        {(s === 'booked' || s === 'mine' || picked) && <Car />}
        {special && <b>{special[0]}</b>}
        <span>{n}</span>
      </button>
    )
  }
  const range = (from: number, count: number) => Array.from({ length: count }, (_, i) => from + i)
  const row = (from: number, side: 'top' | 'bottom') => (
    <div className={`bays ${side}`}>
      {range(from, 10).map((n, i) => bay(n, { gridColumn: i < 5 ? i + 1 : i + 2 }))}
      <i className="pillar" aria-hidden="true">{zoneOf(from)}</i>
    </div>
  )
  const half = (from: number, side: 'top' | 'bottom') => <div className={`five ${side}`}>{range(from, 5).map((n) => bay(n))}</div>
  const column = (from: number, side: 'left' | 'right') => <div className={`column ${side}`}>{range(from, 5).map((n) => bay(n))}</div>
  const zone = (name: string, note: string) => <p className="zone"><b>{name}구역</b> {note}</p>
  const lane = (arrows: string) => (
    <div className="lane" aria-hidden="true">
      <span>{arrows}</span><em /><span>{arrows}</span>
    </div>
  )

  return (
    <>
      <div className="plan-head">
        <b>{floorName(floor, venue)} 주차장 도면 (예시)</b>
        <button type="button" onClick={() => setZoom(!zoom)} aria-pressed={zoom}>{zoom ? '한눈에 보기' : '크게 보기'}</button>
      </div>
      <div className="plan-scroll">
        <div className={`map ${zoom ? 'zoom' : ''}`} ref={map}>
          {route && (
            <svg className="route" aria-hidden="true">
              <polyline points={route} />
              <circle cx={route.split(' ').at(-1)!.split(',')[0]} cy={route.split(' ').at(-1)!.split(',')[1]} r="5" />
            </svg>
          )}
          {venue === 'hanbit' && (
            <>
              <div className="hall">
                <span className="stairs">계단</span>
                <span className="lift">엘리베이터<br /><b>백화점 입구</b></span>
                <span className="kiosk">사전<br />정산기</span>
                <span className="stairs">계단</span>
              </div>
              <div className="floorplan">
                <div className="side" aria-hidden="true"><span>↑</span><span>↑</span><span>↑</span></div>
                <div>
                  {zone('A', '입구 앞 · 사전예약 우선')}
                  {row(1, 'top')}
                  {lane('→ →')}
                  {zone('B', '')}
                  {row(11, 'bottom')}
                  {row(21, 'top')}
                  {zone('C', '')}
                  {lane('← ←')}
                  {zone('D', '현장 방문 · 장애인 · 전기차')}
                  {row(31, 'bottom')}
                </div>
                <div className="side" aria-hidden="true"><span>↓</span><span>↓</span><span>↓</span></div>
              </div>
            </>
          )}
          {venue === 'saebit' && (
            <>
              <div className="hall gates">
                <span className="lift"><b>GATE 1</b>홈 응원석</span>
                <span className="stairs">계단</span>
                <span className="kiosk">매표소</span>
                <span className="lift"><b>GATE 2</b>원정 응원석</span>
              </div>
              <div className="floorplan">
                <div className="side" aria-hidden="true"><span>↑</span><span>↑</span><span>↑</span></div>
                <div>
              {lane('→ →')}
              <div className="blocks">
                <div>{zone('A', 'GATE 1 앞')}{half(1, 'top')}{half(6, 'bottom')}</div>
                <div className="walk" aria-hidden="true">관람객 보행로</div>
                <div>{zone('B', 'GATE 2 앞')}{half(11, 'top')}{half(16, 'bottom')}</div>
              </div>
              {lane('← ←')}
              <div className="blocks">
                <div>{zone('C', '')}{half(21, 'top')}{half(26, 'bottom')}</div>
                <div className="walk" aria-hidden="true">보행로</div>
                <div>{zone('D', '장애인 · 전기차')}{half(31, 'top')}{half(36, 'bottom')}</div>
              </div>
              {lane('→ →')}
                </div>
                <div className="side" aria-hidden="true"><span>↓</span><span>↓</span><span>↓</span></div>
              </div>
            </>
          )}
          {venue === 'nuri' && (
            <>
              <div className="floorplan">
                <div className="side" aria-hidden="true"><span>↑</span><span>↑</span><span>↑</span></div>
                <div>
              {zone('A', '로비 뒤편 · 사전예약 우선')}
              {row(1, 'top')}
              {lane('← ←')}
              {zone('B', '로비 양옆')}
              <div className="court">
                {column(11, 'left')}
                <div className="lobby">
                  <b>공연장 로비</b>
                  <span>티켓 창구</span>
                  <span>엘리베이터 · 계단</span>
                </div>
                {column(16, 'right')}
              </div>
              {lane('→ →')}
              {zone('C', '')}
              {row(21, 'bottom')}
              {row(31, 'top')}
              {zone('D', '현장 방문 · 장애인 · 전기차')}
              {lane('← ←')}
                </div>
                <div className="side" aria-hidden="true"><span>↓</span><span>↓</span><span>↓</span></div>
              </div>
            </>
          )}
          {venue === 'galleria' && (
            <div className="floorplan">
              <div className="side" aria-hidden="true"><span>↑</span><span>↑</span><span>↑</span></div>
              <div>
                {zone('A', '사전예약 우선')}
                {row(1, 'top')}
                {lane('→ →')}
                {zone('B', '')}
                {row(11, 'bottom')}
                <div className="hall core">
                  <span className="stairs">계단</span>
                  <span className="lift">중앙 엘리베이터 홀<br /><b>백화점 입구</b></span>
                  <span className="stairs">계단</span>
                </div>
                {zone('C', '')}
                {row(21, 'top')}
                {lane('← ←')}
                {zone('D', '현장 방문 · 장애인 · 전기차')}
                {row(31, 'bottom')}
              </div>
              <div className="side" aria-hidden="true"><span>↓</span><span>↓</span><span>↓</span></div>
            </div>
          )}
          {venue === 'ballpark' && (
            <>
              <div className="hall gates">
                <span className="lift"><b>1루 게이트</b>홈 응원석</span>
                <span className="stairs">계단</span>
                <span className="kiosk">매표소</span>
                <span className="lift"><b>3루 게이트</b>원정 응원석</span>
              </div>
              <div className="floorplan">
                <div className="side" aria-hidden="true"><span>↑</span><span>↑</span><span>↑</span></div>
                <div>
                  {zone('A', '게이트 앞 · 사전예약 우선')}
                  {row(1, 'top')}
                  {lane('→ →')}
                  <div className="blocks">
                    <div>{zone('B', '1루 쪽')}{half(11, 'top')}{half(16, 'bottom')}</div>
                    <div className="walk" aria-hidden="true">응원객 보행로</div>
                    <div>{zone('C', '3루 쪽')}{half(21, 'top')}{half(26, 'bottom')}</div>
                  </div>
                  {lane('← ←')}
                  {zone('D', '현장 방문 · 장애인 · 전기차')}
                  {row(31, 'bottom')}
                </div>
                <div className="side" aria-hidden="true"><span>↓</span><span>↓</span><span>↓</span></div>
              </div>
            </>
          )}
          {venue === 'oworld' && (
            <>
              <div className="hall park">
                <span className="kiosk">셔틀<br />정류장</span>
                <span className="lift"><b>정문 · 매표소</b>걸어서 입장</span>
                <span className="kiosk">유모차<br />대여</span>
              </div>
              <div className="floorplan">
                <div className="side" aria-hidden="true"><span>↑</span><span>↑</span><span>↑</span></div>
                <div>
                  {zone('A', '정문 앞 · 사전예약 우선')}
                  {row(1, 'top')}
                  {lane('→ →')}
                  {zone('B', '')}
                  {row(11, 'bottom')}
                  <div className="trees">가로수 녹지</div>
                  {zone('C', '')}
                  {row(21, 'top')}
                  {lane('← ←')}
                  {zone('D', '현장 방문 · 장애인 · 전기차')}
                  {row(31, 'bottom')}
                </div>
                <div className="side" aria-hidden="true"><span>↓</span><span>↓</span><span>↓</span></div>
              </div>
            </>
          )}
          <div className="ramps">
            <div><i className="barrier" />▲ 차량 입구<small>번호판 인식</small></div>
            <b>{floorName(floor, venue)}</b>
            <div><i className="barrier" />차량 출구 ▼<small>자동 정산</small></div>
          </div>
        </div>
      </div>
    </>
  )
}
