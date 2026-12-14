import CardForm, { EMPTY_CARD, cardError, type Card } from './CardForm'
import { PAY_METHODS, PAY_OPTIONS } from './logic'

// 예약 결제와 멤버십 가입이 함께 쓰는 모의 결제 수단 선택
export type Payment = { pay: (typeof PAY_METHODS)[number]; detail: string; card: Card }
export const EMPTY_PAYMENT: Payment = { pay: PAY_METHODS[0], detail: '', card: EMPTY_CARD }
export const payLabel = (p: Payment) => `${p.pay} · ${p.detail}`

export function payError(p: Payment, now: number) {
  if (!p.detail) return `${PAY_OPTIONS[p.pay].label}를 선택해 주세요.`
  return p.pay === PAY_METHODS[0] ? cardError(p.card, now) : ''
}

export default function PayPicker({ value, onChange }: { value: Payment; onChange: (p: Payment) => void }) {
  const { pay, detail, card } = value
  return (
    <>
      {PAY_METHODS.map((m) => (
        <label key={m} className={`method ${m === pay ? 'on' : ''}`}>
          <input type="radio" name="pay" checked={m === pay} onChange={() => onChange({ ...EMPTY_PAYMENT, pay: m })} />{m}
        </label>
      ))}
      <h3 className="sub">{PAY_OPTIONS[pay].label} 선택</h3>
      <div className="choices" role="group" aria-label={PAY_OPTIONS[pay].label}>
        {PAY_OPTIONS[pay].items.map((item) => (
          <button type="button" key={item} aria-pressed={item === detail} onClick={() => onChange({ ...value, detail: item })}>{item}</button>
        ))}
      </div>
      {pay === PAY_METHODS[0] && detail && <CardForm company={detail} card={card} setCard={(c) => onChange({ ...value, card: c })} />}
    </>
  )
}
