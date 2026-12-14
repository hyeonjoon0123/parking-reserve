import { useState } from 'react'
import Dialog from './Dialog'
import ParkingMap from './ParkingMap'
import Ticket from './Ticket'
import { toast } from './toast'
import {
  venueOf, paidOf, GRACE_MIN, TIMES, cancelRefund, moveError, spotName, spotState, startOf, statusOf, toDate, type Reservation,
} from './logic'

type Props = {
  list: Reservation[]
  ratio: number
  now: number
  offset: number
  update: (id: string, patch: Partial<Reservation>) => void
  jump: (to: number) => void
}

const NAME = { reserved: '예약 완료', arrived: '입차 완료', cancelled: '취소됨', noshow: '노쇼' }

export default function Mine({ list, ratio, now, offset, update, jump }: Props) {
  const [routeId, setRouteId] = useState('')
  const [cancel, setCancel] = useState<Reservation | null>(null)
  const [edit, setEdit] = useState<{ r: Reservation; date: string; time: string; hours: number } | null>(null)
  const [notice, setNotice] = useState<{ id: string; text: string } | null>(null)
  const editError = edit ? moveError(edit.r, edit.date, edit.time, edit.hours, list, ratio, now) : ''

  function extend(r: Reservation) {
    const problem = moveError(r, r.date, r.time, r.hours + 1, list, ratio, now)
    if (!problem) update(r.id, { hours: r.hours + 1 })
    if (problem) return setNotice({ id: r.id, text: problem })
    setNotice(null)
    toast('이용 시간을 1시간 늘렸어요.')
  }
  if (!list.length) return <p className="card empty">아직 예약이 없습니다. '자리 예약'에서 자리를 골라 보세요.</p>
  return (
    <>
      {[...list].reverse().map((r) => {
        const s = statusOf(r, now)
        const start = startOf(r.date, r.time)
        const canArrive = now >= start - GRACE_MIN * 60_000
        return (
          <article className="card" key={r.id}>
            {s === 'reserved' || s === 'arrived' ? (
              <div className="res-head"><span className={`badge ${s}`}>{NAME[s]}</span><small>{r.pay && `${r.pay}(모의) · ${paidOf(r).toLocaleString()}원`}</small></div>
            ) : (
              <>
                <h3>{spotName(r.floor, r.spot, r.venue)} <span className={`badge ${s}`}>{NAME[s]}</span></h3>
                <p><b>{venueOf(r).name}</b><br />{r.date} {r.time}부터 {r.hours}시간 · {r.car}{r.pay && ` · ${r.pay}(모의)`}</p>
              </>
            )}
            {(s === 'reserved' || s === 'arrived') && (
              <>
                <Ticket r={r} offset={offset} />
                <div className="row">
                  <button onClick={() => setRouteId(routeId === r.id ? '' : r.id)} aria-expanded={routeId === r.id}>
                    {routeId === r.id ? '길 안내 닫기' : '내 자리까지 길 안내'}
                  </button>
                  {s === 'reserved' && (
                    <button disabled={now > start - 60 * 60_000} onClick={() => setEdit({ r, date: r.date, time: r.time, hours: r.hours })}>시간 변경</button>
                  )}
                  {s === 'arrived' && <button disabled={r.hours >= 4} onClick={() => extend(r)}>1시간 연장</button>}
                </div>
                {s === 'reserved' && now > start - 60 * 60_000 && <p className="hint">시간 변경은 예약 1시간 전까지 가능합니다.</p>}
                {notice?.id === r.id && <p className="alert" role="status">{notice.text}</p>}
                {routeId === r.id && (
                  <>
                    <ParkingMap floor={r.floor} venue={venueOf(r).id} selected={r.spot} onSelect={() => {}}
                      stateOf={(n) => spotState(n, r.floor, r.date, r.time, r.hours, ratio, list, Math.min(now, start), venueOf(r).id)} />
                    <p className="hint">차량 입구에서 노란 선을 따라 {spotName(r.floor, r.spot, r.venue)} 자리로 이동하세요.</p>
                  </>
                )}
              </>
            )}
            {s === 'noshow' && <p>예약비 {paidOf(r).toLocaleString()}원은 환급되지 않으며, 자리는 현장 이용으로 전환되었습니다.</p>}
            {(s === 'cancelled' || r.refund > 0) && <p>환급액 {r.refund.toLocaleString()}원</p>}
            {s === 'reserved' && (
              <>
                <div className="row">
                  <button disabled={!canArrive} onClick={() => { update(r.id, { status: 'arrived' }); toast('입차를 확인했어요.') }}>도착(입차) 확인</button>
                  <button onClick={() => setCancel(r)}>예약 취소</button>
                </div>
                {!canArrive && <p className="hint">도착 확인은 예약 시각 {GRACE_MIN}분 전부터 가능합니다.</p>}
                <p className="hint">
                  시연용:{' '}
                  <button className="link" onClick={() => jump(start)}>예약 시각으로 이동</button>{' · '}
                  <button className="link" onClick={() => jump(start + (GRACE_MIN + 1) * 60_000)}>31분 지각</button>
                </p>
              </>
            )}
          </article>
        )
      })}
      {cancel && (
        <Dialog title="예약을 취소할까요?" ok="예약 취소하기" onClose={() => setCancel(null)}
          onOk={() => {
            const refund = cancelRefund(cancel, now)
            update(cancel.id, { status: 'cancelled', refund })
            toast(`예약을 취소했어요. ${refund.toLocaleString()}원이 환급돼요. (모의)`)
          }}>
          <p>{venueOf(cancel).name} {spotName(cancel.floor, cancel.spot, cancel.venue)}<br />{cancel.date} {cancel.time}</p>
          <p className="total"><span>환급액</span><b>{cancelRefund(cancel, now).toLocaleString()}원</b></p>
        </Dialog>
      )}
      {edit && (
        <Dialog title="예약 시간 변경" ok="변경하기" onClose={() => setEdit(null)}
          onOk={() => {
            if (editError) return setNotice({ id: edit.r.id, text: editError })
            update(edit.r.id, { date: edit.date, time: edit.time, hours: edit.hours })
            setNotice(null)
            toast('예약 시간을 변경했어요.')
          }}>
          <label>날짜<input type="date" value={edit.date} min={toDate(now)} max={toDate(now + 14 * 86_400_000)} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></label>
          <label>도착 시각
            <select value={edit.time} onChange={(e) => setEdit({ ...edit, time: e.target.value })}>
              {TIMES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>이용 시간
            <select value={edit.hours} onChange={(e) => setEdit({ ...edit, hours: Number(e.target.value) })}>
              {[1, 2, 3, 4].map((h) => <option key={h} value={h}>{h}시간</option>)}
            </select>
          </label>
          {editError ? <p className="error" role="alert">{editError}</p> : <p className="hint">{spotName(edit.r.floor, edit.r.spot, edit.r.venue)} 자리를 그대로 사용할 수 있어요.</p>}
        </Dialog>
      )}
    </>
  )
}
