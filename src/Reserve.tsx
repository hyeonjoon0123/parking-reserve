import { useEffect, useRef, useState } from 'react'
import PayPicker, { EMPTY_PAYMENT, payError, payLabel } from './PayPicker'
import Congestion from './Congestion'
import { useStored } from './storage'
import ParkingMap, { TEXT, zoneOf } from './ParkingMap'
import Ticket from './Ticket'
import Verify from './Verify'
import Weather from './Weather'
import {
  FLOORS, feeFor, paidOf, SPOTS_PER_FLOOR, TIMES, VENUES, floorName, isCarNumber, nextSlot, overlaps, spotName, spotState,
  startOf, statusOf, toDate, type Floor, type Reservation, type SpotState, type VenueId,
} from './logic'

const STEPS = ['장소·시간', '자리 선택', '차량 정보', '결제']
type Props = {
  member: boolean
  initial?: { date: string; time: string }
  venue: VenueId
  setVenue: (v: VenueId) => void
  list: Reservation[]
  ratio: number
  now: number
  offset: number
  onReserve: (r: Reservation) => void
  showMine: () => void
}

export default function Reserve({ member, initial, venue, setVenue, list, ratio, now, offset, onReserve, showMine }: Props) {
  const fee = feeFor(member)
  const [step, setStep] = useState(0)
  const [date, setDate] = useState(() => initial?.date ?? nextSlot(now).date)
  const [time, setTime] = useState(() => initial?.time ?? nextSlot(now).time)
  const [hours, setHours] = useState(2)
  const [floor, setFloor] = useState<Floor>('B1')
  const [spot, setSpot] = useState<number | null>(null)
  const [saved, setSaved] = useStored('parking.car', '', (v) => typeof v === 'string')
  const [car, setCar] = useState(saved)
  const [verified, setVerified] = useStored<string[]>('parking.verified', [], (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'))
  const [second] = useStored('parking.car2', '', (v) => typeof v === 'string')
  const myCars = member ? [saved, second].filter(Boolean) : []
  const [remember, setRemember] = useState(true)
  const [agree, setAgree] = useState(false)
  const [payment, setPayment] = useState(EMPTY_PAYMENT)
  const [error, setError] = useState('')
  const [done, setDone] = useState<Reservation | null>(null)

  const place = VENUES.find((v) => v.id === venue) ?? VENUES[0]
  const stateOf = (n: number) => spotState(n, floor, date, time, hours, ratio, list, now, venue)
  const spots = Array.from({ length: SPOTS_PER_FLOOR }, (_, i) => i + 1)
  const openCount = spots.filter((n) => stateOf(n) === 'open').length
  const selected = spot !== null && stateOf(spot) === 'open' ? spot : null
  const plate = car.replace(/\s/g, '')

  // 현재 단계까지의 입력을 검사한다. 문제가 있으면 안내문을 돌려준다.
  function check(upto: number) {
    const start = startOf(date, time)
    if (!date || !(start > now)) return '지난 시간은 예약할 수 없습니다.'
    if (date > toDate(now + 14 * 86_400_000)) return '오늘부터 14일 이내만 예약할 수 있습니다.'
    if (upto >= 1 && selected === null) return '배치도에서 초록색 자리를 선택해 주세요.'
    if (upto >= 2) {
      if (!isCarNumber(plate)) return '차량번호를 12가3456 형식으로 입력해 주세요.'
      if (!verified.includes(plate)) return '본인·차량 인증을 완료해 주세요.'
      const dup = list.some(
        (r) => r.car === plate && ['reserved', 'arrived'].includes(statusOf(r, now)) &&
          overlaps(start, hours, startOf(r.date, r.time), r.hours),
      )
      if (dup) return '같은 차량으로 겹치는 시간의 예약이 있습니다.'
      if (!agree) return '환급 규정에 동의해 주세요.'
    }
    if (upto >= 3) return payError(payment, now)
    return ''
  }

  // 단계마다 방문 기록을 남겨서 휴대폰의 뒤로가기가 이전 단계로 가게 한다
  const reset = useRef(false)
  useEffect(() => {
    // 새로고침하거나 다른 화면에서 돌아오면 입력이 비므로 1단계 기록으로 되돌린다
    if (!reset.current && history.state?.step > 0) history.go(-history.state.step)
    reset.current = true
    const back = (e: PopStateEvent) => {
      setError('')
      setStep((s) => Math.min(s, e.state?.step ?? 0))
      window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [])

  function move(to: number) {
    setError('')
    if (to < step) return history.go(to - step)
    history.pushState({ step: to }, '')
    setStep(to)
    window.scrollTo(0, 0)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const problem = check(step)
    if (problem) return setError(problem)
    if (step < 3) return move(step + 1)
    const r: Reservation = {
      id: crypto.randomUUID(), venue, date, time, hours, floor, spot: selected!, car: plate, pay: payLabel(payment), status: 'reserved', refund: 0, fee,
    }
    // 멤버십의 두 번째 차량으로 예약하면 저장해 둔 첫 번째 차량은 그대로 둔다
    if (!(member && plate === second)) setSaved(remember ? plate : '')
    onReserve(r)
    setDone(r)
    history.go(-step) // 예약을 마쳤으면 지난 단계로 돌아가지 않는다
    window.scrollTo(0, 0)
  }

  if (done) {
    return (
      <section className="card done">
        <svg className="check-mark" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" /><path d="m16 29 8 8 16-17" /></svg>
        <h2>예약이 완료됐어요</h2>
        <Ticket r={done} offset={offset} />
        <p className="hint">{done.pay} · {paidOf(done).toLocaleString()}원 (모의 결제라 실제 돈은 빠져나가지 않았어요)</p>
        <button className="primary" onClick={showMine}>내 예약 보기</button>
      </section>
    )
  }

  return (
    <form noValidate onSubmit={submit} onChange={() => setError('')}>
      <ol className="progress">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'now' : i < step ? 'past' : ''} aria-current={i === step ? 'step' : undefined}>
            <i>{i + 1}</i>{s}
          </li>
        ))}
      </ol>

      <div className="split">
        <div>
          {step === 0 && (
            <>
              <section className="card fields">
                <label>장소
                  <select value={venue} onChange={(e) => { setVenue(e.target.value as VenueId); setSpot(null) }}>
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
                <label>이용 시간
                  <select value={hours} onChange={(e) => setHours(Number(e.target.value))}>
                    {[1, 2, 3, 4].map((h) => <option key={h} value={h}>{h}시간</option>)}
                  </select>
                </label>
              </section>
              <Weather date={date} />
              <Congestion venue={venue} date={date} time={time} ratio={ratio} list={list} now={now}
                onPick={(t) => { setTime(t); setSpot(null); setError('') }} />
            </>
          )}

          {step === 1 && (
            <section className="card">
              <div className="floors">
                {FLOORS.map((f) => (
                  <button type="button" key={f} className={f === floor ? 'on' : ''} onClick={() => { setFloor(f); setSpot(null) }}>{floorName(f, venue)}</button>
                ))}
                <span>예약 가능 <b>{openCount}</b>자리</span>
              </div>
              <ParkingMap floor={floor} venue={venue} stateOf={stateOf} selected={selected}
                onSelect={(n) => { setSpot(n); setError('') }} />
              <ul className="legend">
                {(Object.keys(TEXT) as SpotState[]).map((s) => <li key={s}><i className={`spot ${s}`} />{TEXT[s]}</li>)}
                <li><i className="spot access" />장애인 전용</li>
                <li><i className="spot ev" />전기차 충전</li>
              </ul>
            </section>
          )}

          {step === 2 && (
            <section className="card">
              {myCars.length > 1 && (
                <div className="mycars" role="group" aria-label="등록한 차량">
                  {myCars.map((c) => (
                    <button type="button" key={c} aria-pressed={c === plate} onClick={() => { setCar(c); setError('') }}>{c}</button>
                  ))}
                </div>
              )}
              <label>차량번호
                <input value={car} onChange={(e) => setCar(e.target.value)} placeholder="예: 12가3456" autoFocus />
              </label>
              <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />이 브라우저에 차량번호 저장</label>
              {isCarNumber(plate) && (verified.includes(plate)
                ? <p className="verified" role="status">✓ {plate} 본인·차량 인증 완료 (모의)</p>
                : <Verify key={plate} plate={plate} done={() => { setVerified([...verified, plate]); setError('') }} />)}
              <table>
                <tbody>
                  <tr><td>1시간 전까지 취소</td><td>전액 환급</td></tr>
                  <tr><td>1시간 이내 취소</td><td>50% 환급</td></tr>
                  <tr><td>30분 넘게 미도착</td><td>환급 없음, 현장 자리 전환</td></tr>
                </tbody>
              </table>
              <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />노쇼 시 환급 불가 등 위 규정에 동의합니다</label>
            </section>
          )}

          {step === 3 && (
            <fieldset className="card">
              <legend className="sr">결제 수단</legend>
              <h3>결제 수단</h3>
              <PayPicker value={payment} onChange={(p) => { setPayment(p); setError('') }} />
              <p className="alert">학습용 모의 결제입니다. 실제 돈은 빠져나가지 않고, 선택한 시설에 예약이 접수되지도 않아요.</p>
            </fieldset>
          )}
        </div>

        <aside className="card summary">
          <h3>예약 내용</h3>
          <dl>
            <dt>장소</dt><dd>{place.name}</dd>
            <dt>일시</dt><dd>{date} {time} · {hours}시간</dd>
            <dt>자리</dt><dd>{selected === null ? '아직 선택 전' : `${spotName(floor, selected, venue)} (${zoneOf(selected)}구역)`}</dd>
            {step >= 2 && <><dt>차량</dt><dd>{plate || '입력 전'}</dd></>}
          </dl>
          <p className="total"><span>예약비</span><b>{fee.toLocaleString()}원</b></p>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary">{step === 3 ? `${fee.toLocaleString()}원 결제하기 (모의)` : '다음'}</button>
          {step > 0 && <button type="button" className="back" onClick={() => move(step - 1)}>이전</button>}
        </aside>
      </div>

      {/* 좁은 화면에서는 선택한 내용과 다음 버튼을 아래에 고정한다 */}
      <div className="actionbar">
        {error && <p className="error" role="alert">{error}</p>}
        <div>
          <span>
            {selected === null ? place.short : `${place.short} ${spotName(floor, selected, venue)}`}
            <b>{fee.toLocaleString()}원</b>
          </span>
          <button className="primary">{step === 3 ? '결제하기 (모의)' : '다음'}</button>
        </div>
      </div>
    </form>
  )
}
