import { useState } from 'react'

// 모의 본인·차량 인증. 실제 인증기관과 연결하지 않고, 문자도 보내지 않는다.
// 실제 개인정보가 들어오지 않도록 휴대폰 번호는 테스트 번호만 받고, 이름과 번호는 저장하지 않는다.
const TEST_PHONE = '01000000000'
const TEST_CODE = '123456'
const digits = (v: string) => v.replace(/\D/g, '')
const hyphen = (v: string) => [v.slice(0, 3), v.slice(3, 7), v.slice(7)].filter(Boolean).join('-')

export default function Verify({ plate, done }: { plate: string; done: () => void }) {
  const [phone, setPhone] = useState('')
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [owner, setOwner] = useState(false)
  const [message, setMessage] = useState('')

  function send() {
    if (digits(phone) !== TEST_PHONE) return setMessage('테스트 번호 010-0000-0000을 입력해 주세요.')
    setSent(true)
    setMessage('')
  }

  function confirm() {
    if (code !== TEST_CODE) return setMessage('인증번호가 맞지 않아요.')
    if (!owner) return setMessage('차량 사용 권한을 확인해 주세요.')
    done()
  }

  return (
    <div className="verify" onChange={() => setMessage('')}>
      <h3>본인·차량 인증 (모의)</h3>
      <p className="hint">{plate} 차량으로 처음 예약할 때 한 번만 해요. 실제 개인정보는 받지 않아요.</p>
      <label>휴대폰 번호
        <input inputMode="numeric" autoComplete="off" placeholder="010-0000-0000" value={phone}
          onChange={(e) => {
            const v = digits(e.target.value)
            if (TEST_PHONE.startsWith(v)) { setPhone(hyphen(v)); setSent(false) }
          }} />
      </label>
      <button type="button" className="fill" onClick={() => { setPhone(hyphen(TEST_PHONE)); setSent(false); setMessage('') }}>테스트 번호 자동 입력</button>
      {!sent && <button type="button" className="fill" onClick={send}>인증번호 받기</button>}
      {sent && (
        <>
          <p className="alert" role="status">시연용이라 문자를 보내지 않아요. 인증번호는 <b>{TEST_CODE}</b>이에요.</p>
          <label>인증번호
            <input inputMode="numeric" autoComplete="off" placeholder="6자리" value={code} onChange={(e) => setCode(digits(e.target.value).slice(0, 6))} />
          </label>
          <label className="check"><input type="checkbox" checked={owner} onChange={(e) => setOwner(e.target.checked)} />본인 또는 사용 허락을 받은 차량이에요</label>
          <button type="button" className="primary" onClick={confirm}>인증하기</button>
        </>
      )}
      {message && <p className="error" role="alert">{message}</p>}
    </div>
  )
}
