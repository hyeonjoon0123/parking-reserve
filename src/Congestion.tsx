import { hourlyLoad, type Reservation, type VenueId } from './logic'

type Props = {
  venue: VenueId; date: string; time: string; ratio: number; list: Reservation[]; now: number
  onPick: (time: string) => void
}

export default function Congestion({ venue, date, time, ratio, list, now, onPick }: Props) {
  if (!date) return null
  const data = hourlyLoad(venue, date, ratio, list, now)
  const peak = data.reduce((x, y) => (y.load > x.load ? y : x))
  const calm = data.reduce((x, y) => (y.load < x.load ? y : x))
  return (
    <section className="card">
      <h3>시간대별 혼잡도</h3>
      <p>가장 붐빔 <b>{peak.time}</b> ({peak.load}%) · 가장 한가 <b>{calm.time}</b> ({calm.load}%)</p>
      <div className="chart">
        {data.map((d) => (
          <button type="button" key={d.time} className={d.time.slice(0, 2) === time.slice(0, 2) ? 'now' : ''}
            onClick={() => onPick(d.time)} aria-label={`${d.time} 예약 구역 ${d.load}% 참`} title={`${d.load}%`}>
            <span className="bar"><i className={d.load >= 70 ? 'high' : d.load >= 40 ? 'mid' : 'low'} style={{ height: `${d.load}%` }} /></span>
            <small>{d.time.slice(0, 2)}</small>
          </button>
        ))}
      </div>
      <p className="hint">막대가 높을수록 예약 구역이 많이 찬 시간이에요. 누르면 도착 시각이 바뀝니다. (가상 데이터)</p>
    </section>
  )
}
