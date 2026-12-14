import { useEffect, useState } from 'react'
import { GRACE_MIN, countdownText, deadlineOf } from './logic'

// offset: 시연용으로 당기거나 민 시간
export default function Countdown({ date, time, offset }: { date: string; time: string; offset: number }) {
  const [clock, setClock] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setClock(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const left = deadlineOf({ date, time }) - (clock + offset)
  // 예약 시각이 지나 유예 시간에 들어서면 눈에 띄게 바꾼다
  const urgent = left <= GRACE_MIN * 60_000
  return (
    <p className={urgent ? 'countdown urgent' : 'countdown'}>
      <span>{urgent ? '지금 입차하지 않으면 노쇼가 돼요' : '입차 마감까지'}</span>
      <b role="timer">{countdownText(left)}</b>
    </p>
  )
}
