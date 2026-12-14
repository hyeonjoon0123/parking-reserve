import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import Countdown from './Countdown'
import { toast } from './toast'
import { calendarFile, mapLink, spotName, ticketNo, venueOf, type Reservation } from './logic'

export default function Ticket({ r, offset }: { r: Reservation; offset: number }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    QRCode.toDataURL(ticketNo(r.id), { margin: 1, width: 240 }).then(setSrc).catch(() => setSrc(''))
  }, [r.id])
  const place = venueOf(r)

  function addToCalendar() {
    const url = URL.createObjectURL(new Blob([calendarFile(r, Date.now())], { type: 'text/calendar;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `parking-${ticketNo(r.id)}.ics` })
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('일정 파일을 만들었어요. 열면 캘린더에 추가돼요.')
  }

  return (
    <>
      <div className="ticket">
        <div className="ticket-main">
          <small>{place.name}</small>
          <b className="ticket-spot">{spotName(r.floor, r.spot, place.id)}</b>
          <dl>
            <div><dt>날짜</dt><dd>{r.date.slice(5).replace('-', '/')}</dd></div>
            <div><dt>시간</dt><dd>{r.time} · {r.hours}시간</dd></div>
            <div><dt>차량</dt><dd>{r.car}</dd></div>
          </dl>
        </div>
        <div className="ticket-stub">
          {src && <img src={src} width={104} height={104} alt="입차 확인용 QR 코드" />}
          <p><b>{ticketNo(r.id)}</b><small>입차할 때 보여주세요 (시연용)</small></p>
        </div>
      </div>
      {r.status === 'reserved' && <Countdown date={r.date} time={r.time} offset={offset} />}
      <div className="ticket-actions">
        <a className="button" href={mapLink(place.name)} target="_blank" rel="noreferrer">카카오맵 길찾기</a>
        <button type="button" onClick={addToCalendar}>캘린더에 추가</button>
      </div>
    </>
  )
}
