import { useState } from 'react'
import VenueArt from './VenueArt'
import Weather from './Weather'
import {
  FEE, FLOORS, MEMBER_FEE, TIMES, VENUES, floorName, mapLink, nextSlot, openSpots, reservedCount, startOf, toDate,
  type Reservation, type VenueId,
} from './logic'

type Props = {
  id: VenueId
  list: Reservation[]
  ratio: number
  now: number
  start: (v: VenueId, when: { date: string; time: string }) => void
  home: () => void
}

export default function Venue({ id, list, ratio, now, start, home }: Props) {
  const place = VENUES.find((v) => v.id === id)!
  const slot = nextSlot(now)
  const [date, setDate] = useState(slot.date)
  const [picked, setTime] = useState(slot.time)
  // 이미 지난 시각은 고르지 못하게 한다
  const options = TIMES.filter((t) => startOf(date, t) > now)
  const times = options.length ? options : TIMES
  const time = times.includes(picked) ? picked : times[0]
  const open = openSpots(id, ratio, list, now)

  return (
    <div className="narrow place">
      <button className="link place-back" onClick={home}>‹ 전체 장소</button>
      <div className="place-photo"><span className="photo"><VenueArt id={id} /></span></div>
      <h2>{place.name}</h2>
      <p className="hint">{place.kind} · {place.area}</p>
      <p>{place.desc}</p>

      <section className="card">
        <table>
          <tbody>
            <tr><td>지금 예약 가능</td><td>{open}자리</td></tr>
            <tr><td>예약 구역</td><td>{FLOORS.map((f) => floorName(f, id)).join('·')} 층마다 {reservedCount(ratio)}자리</td></tr>
            <tr><td>예약 가능한 도착 시각</td><td>{TIMES[0]}~{TIMES[TIMES.length - 1]}</td></tr>
            <tr><td>예약비</td><td>{FEE.toLocaleString()}원 (멤버십 {MEMBER_FEE.toLocaleString()}원)</td></tr>
          </tbody>
        </table>
        <a className="button wide" href={mapLink(place.name)} target="_blank" rel="noreferrer">카카오맵에서 위치 보기</a>
      </section>

      <section className="card">
        <label>방문 날짜
          <input type="date" value={date} min={toDate(now)} max={toDate(now + 14 * 86_400_000)} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>도착 시각
          <select value={time} onChange={(e) => setTime(e.target.value)}>
            {times.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <Weather date={date} />
      </section>

      <div className="place-cta">
        <button className="primary" onClick={() => start(id, { date, time })}>
          {date.slice(5).replace('-', '/')} {time} 도착으로 예약하기
        </button>
      </div>
    </div>
  )
}
