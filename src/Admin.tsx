import { useState } from 'react'
import Dialog from './Dialog'
import { FLOORS, paidOf, SPOTS_PER_FLOOR, reservedCount, statusOf, toDate, type Reservation } from './logic'

type Props = {
  list: Reservation[]
  now: number
  ratio: number
  setRatio: (n: number) => void
  shift: (ms: number) => void
  reset: () => void
}

export default function Admin({ list, now, ratio, setRatio, shift, reset }: Props) {
  const weekend = [0, 6].includes(new Date(now).getDay())
  const count = (s: string) => list.filter((r) => statusOf(r, now) === s).length
  const revenue = list
    .filter((r) => statusOf(r, now) !== 'reserved')
    .reduce((sum, r) => sum + paidOf(r) - r.refund, 0)
  const per = reservedCount(ratio)
  const [asking, setAsking] = useState(false)
  return (
    <>
      <section className="card">
        <h3>사전예약 구역 비율</h3>
        <input type="range" min={10} max={50} step={5} value={ratio} onChange={(e) => setRatio(Number(e.target.value))} aria-label="사전예약 비율" />
        <p><b>{ratio}%</b> · 층당 예약 {per}자리 / 현장 {SPOTS_PER_FLOOR - per}자리 (전체 {per * FLOORS.length}자리 예약제)</p>
        <p className="hint">{toDate(now)}은 {weekend ? '주말이라 40%' : '평일이라 30%'}를 권장합니다.</p>
      </section>
      <section className="card">
        <h3>예약 현황 (이 브라우저의 예약)</h3>
        <table>
          <tbody>
            <tr><td>예약 완료</td><td>{count('reserved')}건</td></tr>
            <tr><td>입차 완료</td><td>{count('arrived')}건</td></tr>
            <tr><td>취소</td><td>{count('cancelled')}건</td></tr>
            <tr><td>노쇼</td><td>{count('noshow')}건</td></tr>
            <tr><td>확정 예약비 수익</td><td>{revenue.toLocaleString()}원</td></tr>
          </tbody>
        </table>
      </section>
      <section className="card">
        <h3>시연용 시간 조작</h3>
        <p>현재 화면 시각: <b>{new Date(now).toLocaleString('ko-KR')}</b></p>
        <div className="row">
          <button onClick={() => shift(30 * 60_000)}>+30분</button>
          <button onClick={() => shift(60 * 60_000)}>+1시간</button>
          <button onClick={() => shift(24 * 60 * 60_000)}>+1일</button>
          <button onClick={() => setAsking(true)}>전체 초기화</button>
        </div>
      </section>
      {asking && (
        <Dialog title="전체 초기화" ok="모두 지우기" onOk={reset} onClose={() => setAsking(false)}>
          <p>예약 기록과 설정을 모두 지울까요?</p>
        </Dialog>
      )}
    </>
  )
}
