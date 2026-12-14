import { useState } from 'react'
import Countdown from './Countdown'
import HeroLot from './HeroLot'
import VenueArt from './VenueArt'
import { FEE, MEMBER_FEE, TIMES, VENUES, nextSlot, openSpots, spotName, statusOf, toDate, upcoming, venueOf, mapLink, type Reservation, type VenueId } from './logic'

// 제목, 설명, 아이콘 선
const STEPS = [
  ['자리 고르기', '주차장 도면에서 원하는 자리를 선택해요.', 'M4 4h16v16H4z M9 4v16 M15 4v16 M11 9h2v6h-2z'],
  ['결제하기', '차량번호를 입력하고 결제하면 QR 주차권이 나와요.', 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 18h2v2h-2z M18 14h2 M14 18v2'],
  ['바로 주차', '길 안내를 따라 내 자리로 가면 끝이에요.', 'M5 17v2 M19 17v2 M3 17v-5l2-5h14l2 5v5H3z M3 12h18 M7 14.500h.01 M17 14.500h.01'],
]

// 장소 종류를 묶은 필터
const FILTERS: [name: string, kinds: string[]][] = [
  ['전체', []], ['백화점', ['백화점']], ['경기장', ['경기장', '야구장']], ['공연', ['공연장']], ['테마파크', ['테마파크']],
]

const FAQ = [
  ['멤버십은 무엇이 다른가요?', '월 4,900원이면 예약비가 3,000원에서 1,000원으로 내려가요. 예약 구역과 순서, 환급 규정은 일반 회원과 같아요.'],
  ['예약비를 돌려받을 수도 있나요?', '1시간 전까지 취소하면 전액, 1시간 이내에는 50%를 환급해요. 주차를 이용했거나 30분 넘게 늦으면 환급되지 않아요. 예약비는 자리를 맡아두는 값이에요.'],
  ['예약 없이 가면 주차할 수 없나요?', '아니요. 주차장 일부만 예약제로 운영하고 나머지는 현장 방문 차량이 이용합니다.'],
  ['실제로 결제되나요?', '아니요. 학습용 시연 서비스라 결제와 입차 장비는 연동하지 않습니다.'],
]

type Props = {
  venue: VenueId
  start: (v: VenueId, when?: { date: string; time: string }) => void
  list: Reservation[]
  ratio: number
  now: number
  offset: number
  showMine: () => void
  open: (v: VenueId) => void
}

export default function Home({ venue, start, list, ratio, now, offset, showMine, open: openPlace }: Props) {
  const next = upcoming(list, now)
  const slot = nextSlot(now)
  const [place, setPlace] = useState(venue)
  const [filter, setFilter] = useState(FILTERS[0])
  const shown = VENUES.filter((v) => !filter[1].length || filter[1].includes(v.kind))
  const [date, setDate] = useState(slot.date)
  const [time, setTime] = useState(slot.time)

  return (
    <>
      {next && (
        <section className="nextup" aria-label="내 다음 예약">
          <div className="nextup-head">
            <div>
              <small>내 다음 예약</small>
              <b>{venueOf(next).name} {spotName(next.floor, next.spot, next.venue)}</b>
              <span>{next.date.slice(5).replace('-', '/')} {next.time}부터 {next.hours}시간 · {next.car}</span>
            </div>
            {statusOf(next, now) === 'arrived' && <em className="badge arrived">입차 완료</em>}
          </div>
          {statusOf(next, now) === 'reserved' && <Countdown date={next.date} time={next.time} offset={offset} />}
          <div className="ticket-actions">
            <button type="button" onClick={showMine}>주차권 보기</button>
            <a className="button" href={mapLink(venueOf(next).name)} target="_blank" rel="noreferrer">카카오맵 길찾기</a>
          </div>
        </section>
      )}
      <section className="hero">
        <div>
          <h2>출발 전에<br />주차부터 끝</h2>
          <p>영화표를 예매하듯 내 주차 자리를 미리 맡아두세요.<br />예약비는 {FEE.toLocaleString()}원, 멤버십은 {MEMBER_FEE.toLocaleString()}원이에요.</p>
        </div>
        <HeroLot />
      </section>

      <form className="search" onSubmit={(e) => { e.preventDefault(); start(place, { date, time }) }}>
        <label>어디로 가세요?
          <select value={place} onChange={(e) => setPlace(e.target.value as VenueId)}>
            {VENUES.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </label>
        <label>날짜
          <input type="date" value={date} min={toDate(now)} max={toDate(now + 14 * 86_400_000)} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>도착 시각
          <select value={time} onChange={(e) => setTime(e.target.value)}>
            {TIMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <button className="primary">자리 찾기</button>
      </form>

      <section className="section">
        <h3>어디에 주차할까요?</h3>
        <p className="hint">{slot.date.slice(5).replace('-', '/')} {slot.time} 도착 기준으로 남은 자리예요.</p>
        <div className="chips" role="group" aria-label="장소 종류">
          {FILTERS.map((f) => (
            <button type="button" key={f[0]} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f[0]}</button>
          ))}
        </div>
        <div className="venues">
          {shown.map((v) => {
            const open = openSpots(v.id, ratio, list, now)
            return (
              <button key={v.id} onClick={() => openPlace(v.id)}>
                <span className="photo">
                  <VenueArt id={v.id} />
                  <em className={open < 10 ? 'few' : ''}>{open}자리 남음</em>
                </span>
                <span className="info">
                  <b>{v.name}</b>
                  <span>{v.desc}</span>
                  <small>{v.area}</small>
                </span>
              </button>
            )
          })}
        </div>
        <p className="credit">해당 시설과 제휴하지 않은 학습용 시연이에요. 실제 주차 예약은 되지 않아요.<br />사진은 참고용이에요. 타임월드 카드는 갤러리아 EAST 사진이에요.</p>
      </section>

      <section className="section">
        <h3>이렇게 이용해요</h3>
        <ol className="how">
          {STEPS.map(([t, d, icon], i) => (
            <li key={t}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
              <div><b>{i + 1}. {t}</b><p>{d}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <h3>예약 시각을 기준으로 한 환급</h3>
        <ol className="timeline">
          <li><b>전액 환급</b><span>도착 1시간 전까지 취소</span></li>
          <li><b>50% 환급</b><span>도착 1시간 이내에 취소</span></li>
          <li><b>환급 없음</b><span>30분 넘게 미도착하면 자리는 현장 이용으로 전환</span></li>
        </ol>
      </section>

      <section className="section">
        <h3>자주 묻는 질문</h3>
        <div className="card faq">
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
    </>
  )
}
