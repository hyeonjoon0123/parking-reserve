export const FLOORS = ['B1', 'B2', 'B3'] as const
export type Floor = (typeof FLOORS)[number]
export const SPOTS_PER_FLOOR = 40
export const VENUES = [
  { id: 'hanbit', name: '대전신세계 백화점', short: '신세계', kind: '백화점', area: '대전 유성구 엑스포로 1', desc: '주말마다 붐비는 쇼핑 명소' },
  { id: 'saebit', name: '대전월드컵경기장', short: '월드컵경기장', kind: '경기장', area: '대전 유성구 월드컵대로 32', desc: '경기 시작 전 입차 대기 없이' },
  { id: 'nuri', name: '대전예술의전당', short: '예술의전당', kind: '공연장', area: '대전 서구 둔산대로 135', desc: '공연 시간에 늦지 않게' },
  { id: 'galleria', name: '갤러리아 타임월드', short: '타임월드', kind: '백화점', area: '대전 서구 대덕대로 211', desc: '둔산동 쇼핑, 대기 줄 없이' },
  { id: 'ballpark', name: '대전 한화생명 볼파크', short: '볼파크', kind: '야구장', area: '대전 중구 대종로 373', desc: '매진 경기 날에도 내 자리 확보' },
  { id: 'oworld', name: '대전 오월드', short: '오월드', kind: '테마파크', area: '대전 중구 사정공원로 70', desc: '주말 나들이, 주차 걱정 없이' },
] as const
export type VenueId = (typeof VENUES)[number]['id']
// 저장하는 층 코드는 같고, 야외 주차장인 오월드만 P1~P3로 보여준다
export const floorName = (floor: Floor, venue?: VenueId) => (venue === 'oworld' ? floor.replace('B', 'P') : floor)
export const PAY_METHODS = ['신용·체크카드', '간편결제', '휴대폰 결제'] as const
// 결제 수단별로 한 번 더 고르는 항목. 이름만 쓰고 카드번호는 받지 않는다
export const PAY_OPTIONS: Record<(typeof PAY_METHODS)[number], { label: string; items: string[] }> = {
  '신용·체크카드': { label: '카드사', items: ['신한카드', '삼성카드', 'KB국민카드', '현대카드', '롯데카드', '하나카드', '우리카드', 'NH농협카드', 'BC카드'] },
  '간편결제': { label: '간편결제 서비스', items: ['카카오페이', '네이버페이', '토스페이'] },
  '휴대폰 결제': { label: '통신사', items: ['SKT', 'KT', 'LG U+'] },
}
// 도착 시각 선택지: 10:00 ~ 20:30, 30분 간격
export const TIMES = Array.from({ length: 22 }, (_, i) => `${String(10 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)
// 장소 기능 전에 저장된 예약은 백화점으로 본다
export const venueOf = (r: { venue?: VenueId }) => VENUES.find((v) => v.id === r.venue) ?? VENUES[0]
export const ticketNo = (id: string) => `MP-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`
export const FEE = 3000
export const MEMBER_PRICE = 4900 // 프리미엄 멤버십 월 요금
export const MEMBER_FEE = 1000 // 멤버십 가입자의 예약비
export const feeFor = (member: boolean) => (member ? MEMBER_FEE : FEE)
// 예약할 때 낸 금액. 금액 기록이 없는 예전 예약은 일반 요금이다
export const paidOf = (r: { fee?: number }) => r.fee ?? FEE
export const GRACE_MIN = 30
const MIN = 60_000

export type Reservation = {
  id: string
  venue?: VenueId
  date: string // YYYY-MM-DD
  time: string // HH:MM
  hours: number
  floor: Floor
  spot: number
  car: string
  pay?: string // 모의 결제 수단
  status: 'reserved' | 'arrived' | 'cancelled'
  refund: number
  fee?: number
}
export type Status = Reservation['status'] | 'noshow'
export type SpotState = 'open' | 'booked' | 'mine' | 'released' | 'walkin'

export const startOf = (date: string, time: string) => new Date(`${date}T${time}:00`).getTime()

export const toDate = (ms: number) => {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// 예약 시각에서 30분이 지나도록 도착하지 않으면 노쇼
export function statusOf(r: Reservation, now: number): Status {
  if (r.status === 'reserved' && now > startOf(r.date, r.time) + GRACE_MIN * MIN) return 'noshow'
  return r.status
}

// 취소 환급: 1시간 전까지 전액, 그 이후는 50%
export function cancelRefund(r: Reservation, now: number) {
  return now <= startOf(r.date, r.time) - 60 * MIN ? paidOf(r) : paidOf(r) / 2
}

export const reservedCount = (ratio: number) => Math.round((SPOTS_PER_FLOOR * ratio) / 100)

export const spotName = (floor: Floor, spot: number, venue?: VenueId) => `${floorName(floor, venue)}-${String(spot).padStart(2, '0')}`

export const isCarNumber = (v: string) => /^\d{2,3}[가-힣]\d{4}$/.test(v.replace(/\s/g, ''))

export const overlaps = (aStart: number, aHours: number, bStart: number, bHours: number) =>
  aStart < bStart + bHours * 60 * MIN && bStart < aStart + aHours * 60 * MIN

// 시연용 가상 예약(다른 고객). 같은 날짜·자리는 항상 같은 결과가 나온다.
function hash(text: string) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  // 비트를 한 번 더 섞어 비슷한 입력도 고르게 퍼지게 한다
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return (h ^ (h >>> 16)) >>> 0
}

export function sampleBooking(date: string, floor: Floor, spot: number, venue: VenueId = 'hanbit') {
  const h = hash(`${venue}/${date}/${floor}/${spot}`)
  if (h % 100 >= 70) return null
  const time = `${String(10 + ((h >>> 8) % 9)).padStart(2, '0')}:00`
  return { time, hours: 2 + ((h >>> 16) % 3), noShow: (h >>> 24) % 8 === 0 }
}

export function spotState(
  spot: number,
  floor: Floor,
  date: string,
  time: string,
  hours: number,
  ratio: number,
  mine: Reservation[],
  now: number,
  venue: VenueId = 'hanbit',
): SpotState {
  const start = startOf(date, time)
  const here = mine.filter(
    (r) => venueOf(r).id === venue && r.floor === floor && r.spot === spot && overlaps(start, hours, startOf(r.date, r.time), r.hours),
  )
  // 비율을 줄여도 이미 받은 예약은 유지한다
  if (here.some((r) => ['reserved', 'arrived'].includes(statusOf(r, now)))) return 'mine'
  if (spot > reservedCount(ratio)) return 'walkin'
  if (here.some((r) => statusOf(r, now) === 'noshow')) return 'released'
  const other = sampleBooking(date, floor, spot, venue)
  if (other && overlaps(start, hours, startOf(date, other.time), other.hours)) {
    const late = now > startOf(date, other.time) + GRACE_MIN * MIN
    return other.noShow && late ? 'released' : 'booked'
  }
  return 'open'
}

// 지금 이후 가장 빠른 예약 시각. 오늘이 끝났으면 내일 첫 시각.
export function nextSlot(now: number) {
  const today = toDate(now)
  const next = TIMES.find((t) => startOf(today, t) > now)
  return next ? { date: today, time: next } : { date: toDate(now + 86_400_000), time: TIMES[0] }
}

// 한 장소의 모든 층에서 가장 빠른 시각에 2시간 예약할 수 있는 자리 수
export function openSpots(venue: VenueId, ratio: number, mine: Reservation[], now: number) {
  const { date, time } = nextSlot(now)
  let count = 0
  for (const floor of FLOORS)
    for (let n = 1; n <= SPOTS_PER_FLOOR; n++)
      if (spotState(n, floor, date, time, 2, ratio, mine, now, venue) === 'open') count++
  return count
}

export const HOURS = Array.from({ length: 11 }, (_, i) => `${10 + i}:00`)

// 시간대별 예약 구역 혼잡도(0~100). 모든 층에서 예약할 수 없는 자리의 비율.
export function hourlyLoad(venue: VenueId, date: string, ratio: number, mine: Reservation[], now: number) {
  return HOURS.map((time) => {
    let busy = 0
    for (const floor of FLOORS)
      for (let n = 1; n <= reservedCount(ratio); n++)
        if (['booked', 'mine'].includes(spotState(n, floor, date, time, 1, ratio, mine, now, venue))) busy++
    return { time, load: Math.round((busy / (reservedCount(ratio) * FLOORS.length)) * 100) }
  })
}

// 같은 자리를 다른 시간으로 옮길 수 있는지 검사한다. 안 되면 이유를 돌려준다.
export function moveError(
  r: Reservation, date: string, time: string, hours: number, list: Reservation[], ratio: number, now: number,
) {
  const start = startOf(date, time)
  const others = list.filter((x) => x.id !== r.id)
  // 이미 입차한 예약은 시작 시각이 지난 것이 정상이다
  if (r.status === 'reserved' && !(start > now)) return '지난 시간으로는 바꿀 수 없습니다.'
  if (spotState(r.spot, r.floor, date, time, hours, ratio, others, now, venueOf(r).id) !== 'open')
    return '그 시간에는 이 자리를 사용할 수 없습니다.'
  const dup = others.some(
    (x) => x.car === r.car && ['reserved', 'arrived'].includes(statusOf(x, now)) &&
      overlaps(start, hours, startOf(x.date, x.time), x.hours),
  )
  return dup ? '같은 차량으로 겹치는 시간의 예약이 있습니다.' : ''
}

// 입차 마감: 예약 시각 30분 뒤
export const deadlineOf = (r: { date: string; time: string }) => startOf(r.date, r.time) + GRACE_MIN * MIN

// 남은 시간 표기. 하루 이상이면 일·시간, 한 시간 이상이면 시간·분, 그 아래는 분:초
export function countdownText(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  if (s >= 86_400) return `${Math.floor(s / 86_400)}일 ${Math.floor((s % 86_400) / 3600)}시간`
  if (s >= 3600) return `${Math.floor(s / 3600)}시간 ${Math.floor((s % 3600) / 60)}분`
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

// 아직 끝나지 않은 예약 중 가장 이른 것
export function upcoming(list: Reservation[], now: number) {
  return list
    .filter((r) => ['reserved', 'arrived'].includes(statusOf(r, now)) && startOf(r.date, r.time) + r.hours * 60 * MIN > now)
    .sort((a, b) => startOf(a.date, a.time) - startOf(b.date, b.time))[0]
}

export const mapLink = (name: string) => `https://map.kakao.com/link/search/${encodeURIComponent(name)}`

// 휴대폰 캘린더에 넣는 일정 파일(iCalendar). 시각은 UTC로 적는다
export function calendarFile(r: Reservation, now: number) {
  const utc = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')
  const text = (v: string) => v.replace(/([\\;,])/g, '\\$1')
  const place = venueOf(r)
  const start = startOf(r.date, r.time)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//miriparking//demo//KO', 'BEGIN:VEVENT',
    `UID:${r.id}@miriparking`, `DTSTAMP:${utc(now)}`, `DTSTART:${utc(start)}`, `DTEND:${utc(start + r.hours * 60 * MIN)}`,
    `SUMMARY:${text(`주차 예약 ${place.name} ${spotName(r.floor, r.spot, place.id)}`)}`,
    `LOCATION:${text(place.area)}`,
    `DESCRIPTION:${text(`${ticketNo(r.id)} · ${r.car} · ${GRACE_MIN}분 넘게 늦으면 노쇼 처리됩니다. (시연용)`)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:주차 예약 30분 전', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}
