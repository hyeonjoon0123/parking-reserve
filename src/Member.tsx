import { useState } from 'react'
import Dialog from './Dialog'
import PayPicker, { EMPTY_PAYMENT, payError, payLabel } from './PayPicker'
import { useStored } from './storage'
import { FEE, MEMBER_FEE, MEMBER_PRICE, isCarNumber } from './logic'

const won = (n: number) => `${n.toLocaleString()}원`
// 이 횟수부터 아낀 금액이 월 요금보다 크다
const BREAK_EVEN = Math.ceil(MEMBER_PRICE / (FEE - MEMBER_FEE))

const isText = (v: unknown) => typeof v === 'string'

// 멤버십 혜택: 차량 2대까지 등록
function Cars() {
  const [first, setFirst] = useStored('parking.car', '', isText)
  const [second, setSecond] = useStored('parking.car2', '', isText)
  const [a, setA] = useState(first)
  const [b, setB] = useState(second)
  const [message, setMessage] = useState('')

  function save(e: React.FormEvent) {
    e.preventDefault()
    const [x, y] = [a, b].map((v) => v.replace(/\s/g, ''))
    if ([x, y].some((v) => v && !isCarNumber(v))) return setMessage('차량번호를 12가3456 형식으로 입력해 주세요.')
    if (x && x === y) return setMessage('두 차량의 번호가 같아요.')
    setFirst(x)
    setSecond(y)
    setMessage('저장했어요. 예약할 때 골라 쓸 수 있어요.')
  }

  return (
    <form className="card" noValidate onSubmit={save} onChange={() => setMessage('')}>
      <h3>내 차량 (최대 2대)</h3>
      <label>첫 번째 차량<input value={a} onChange={(e) => setA(e.target.value)} placeholder="예: 12가3456" /></label>
      <label>두 번째 차량<input value={b} onChange={(e) => setB(e.target.value)} placeholder="예: 34나5678" /></label>
      {message && <p className="hint" role="status">{message}</p>}
      <button className="primary">차량 저장</button>
    </form>
  )
}

type Props = { since: string; now: number; join: () => void; leave: () => void }

export default function Member({ since, now, join, leave }: Props) {
  const [payment, setPayment] = useState(EMPTY_PAYMENT)
  const [method, setMethod] = useStored('parking.memberPay', '', isText)
  const [error, setError] = useState('')
  const [agree, setAgree] = useState(false)
  const [asking, setAsking] = useState(false)

  function subscribe() {
    const problem = payError(payment, now)
    if (problem) return setError(problem)
    setMethod(payLabel(payment))
    setPayment(EMPTY_PAYMENT) // 카드 입력값은 남기지 않는다
    setAgree(false)
    join()
    window.scrollTo(0, 0)
  }

  return (
    <div className="narrow">
      <section className="plan">
        <h2>프리미엄 멤버십</h2>
        <p className="price"><b>{won(MEMBER_PRICE)}</b> / 월</p>
        <p>예약비가 {won(FEE)}에서 <strong>{won(MEMBER_FEE)}</strong>으로 내려가요.<br />한 달에 {BREAK_EVEN}번 이상 예약하면 이득이에요.</p>
      </section>

      <section className="card">
        <table>
          <tbody>
            <tr><td></td><td>일반</td><td>멤버십</td></tr>
            <tr><td>예약비</td><td>{won(FEE)}</td><td>{won(MEMBER_FEE)}</td></tr>
            <tr><td>등록 차량</td><td>1대</td><td>2대</td></tr>
            <tr><td>예약 구역·예약 순서</td><td>같음</td><td>같음</td></tr>
            <tr><td>환급·노쇼 규정</td><td>같음</td><td>같음</td></tr>
          </tbody>
        </table>
        <p className="hint">멤버십은 가격을 낮추고 차량을 하나 더 등록할 뿐이에요. 예약 자리를 늘리거나 먼저 예약할 수 없어서 현장 방문객의 자리는 그대로예요.</p>
      </section>

      {since && <Cars />}

      {since ? (
        <section className="card">
          <h3>이용 중이에요</h3>
          <p>{since}에 가입했어요. 지금부터 예약비는 {won(MEMBER_FEE)}이에요.</p>
          {method && <p className="hint">결제 수단: {method} · 월 {won(MEMBER_PRICE)} (모의)</p>}
          <button onClick={() => setAsking(true)}>멤버십 해지</button>
        </section>
      ) : (
        <section className="card">
          <h3>결제 수단</h3>
          <PayPicker value={payment} onChange={(p) => { setPayment(p); setError('') }} />
          <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />월 {won(MEMBER_PRICE)} 정기 결제(모의)에 동의합니다</label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" disabled={!agree} onClick={subscribe}>{won(MEMBER_PRICE)} 결제하고 가입하기 (모의)</button>
          <p className="hint">학습용 모의 결제라 실제 돈은 빠져나가지 않고, 정기 결제도 되지 않아요.</p>
        </section>
      )}

      {asking && (
        <Dialog title="멤버십을 해지할까요?" ok="해지하기" onClose={() => setAsking(false)} onOk={leave}>
          <p>해지하면 다음 예약부터 예약비가 {won(FEE)}이에요. 이미 한 예약은 그대로예요.</p>
        </Dialog>
      )}
    </div>
  )
}
