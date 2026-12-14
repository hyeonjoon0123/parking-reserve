// 모의 카드 입력창. 실제 카드 정보가 들어올 수 없도록 테스트 값만 입력되게 막는다.
// 입력한 값은 저장하지도, 어디로 보내지도 않는다.
export type Card = { number: string; expiry: string; cvc: string }
export const EMPTY_CARD: Card = { number: '', expiry: '', cvc: '' }
const TEST_NUMBER = '4242424242424242'
const TEST_CVC = '123'

const digits = (v: string) => v.replace(/\D/g, '')
const group = (v: string) => v.replace(/(.{4})(?=.)/g, '$1 ')

// 문제가 있으면 안내문을 돌려준다
export function cardError(card: Card, now: number) {
  if (digits(card.number) !== TEST_NUMBER) return '테스트 카드번호 4242 4242 4242 4242를 입력해 주세요.'
  const [month, year] = card.expiry.split('/').map(Number)
  if (!/^\d\d\/\d\d$/.test(card.expiry) || month < 1 || month > 12 || new Date(2000 + year, month, 1).getTime() <= now)
    return '유효기간을 MM/YY 형식의 앞으로 남은 달로 입력해 주세요.'
  if (card.cvc !== TEST_CVC) return '테스트 CVC 123을 입력해 주세요.'
  return ''
}

export default function CardForm({ company, card, setCard }: { company: string; card: Card; setCard: (c: Card) => void }) {
  return (
    <div className="cardform">
      <div className="plastic" aria-hidden="true">
        <span>{company}</span>
        <i />
        <b>{group(digits(card.number).padEnd(16, '•'))}</b>
        <small>{card.expiry || 'MM/YY'}</small>
      </div>
      <p className="alert">실제 카드 정보는 입력할 수 없어요. 테스트 카드만 사용해요.</p>
      <button type="button" className="fill" onClick={() => setCard({ number: group(TEST_NUMBER), expiry: '12/30', cvc: TEST_CVC })}>
        테스트 카드 자동 입력
      </button>
      <label>카드번호
        <input inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" value={card.number}
          onChange={(e) => {
            const v = digits(e.target.value)
            if (TEST_NUMBER.startsWith(v)) setCard({ ...card, number: group(v) })
          }} />
      </label>
      <div className="pair">
        <label>유효기간
          <input inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={card.expiry}
            onChange={(e) => {
              const v = digits(e.target.value).slice(0, 4)
              setCard({ ...card, expiry: v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v })
            }} />
        </label>
        <label>CVC
          <input inputMode="numeric" autoComplete="off" placeholder="123" value={card.cvc}
            onChange={(e) => {
              const v = digits(e.target.value)
              if (TEST_CVC.startsWith(v)) setCard({ ...card, cvc: v })
            }} />
        </label>
      </div>
    </div>
  )
}
