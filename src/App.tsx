import { useEffect, useState } from 'react'
import Admin from './Admin'
import Home from './Home'
import Member from './Member'
import Mine from './Mine'
import Reserve from './Reserve'
import Toaster from './Toaster'
import Venue from './Venue'
import { toast } from './toast'
import { useRoute } from './useRoute'
import { useStored } from './storage'
import { FLOORS, VENUES, type Reservation, type VenueId } from './logic'

const isList = (v: unknown) =>
  Array.isArray(v) && v.every((r) => r && FLOORS.includes(r.floor) && typeof r.date === 'string' && typeof r.time === 'string')
const isNumber = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const TABS = ['홈', '자리 예약', '내 예약', '멤버십'] as const
type Tab = (typeof TABS)[number] | '관리자'
const PATHS: Record<Tab, string> = { '홈': '', '자리 예약': 'reserve', '내 예약': 'mine', '멤버십': 'member', '관리자': 'admin' }
const ICONS = {
  '홈': 'M3 11 12 4l9 7v9h-6v-6H9v6H3z',
  '자리 예약': 'M6 3h12v18H6zM10 17V7h3a3 3 0 0 1 0 6h-3',
  '멤버십': 'm12 3 2.700 5.600 6.100.800-4.500 4.200 1.100 6.100L12 16.800l-5.400 2.900 1.100-6.100-4.500-4.200 6.100-.800z',
  '내 예약': 'M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4zM14 7v10',
}

export default function App() {
  const [list, setList] = useStored<Reservation[]>('parking.list', [], isList)
  const [ratio, setRatio] = useStored('parking.ratio', 30, isNumber)
  const [member, setMember] = useStored('parking.member', '', (v) => typeof v === 'string')
  const [offset, setOffset] = useStored('parking.offset', 0, isNumber)
  const [route, navigate] = useRoute()
  // place/장소 는 홈에서 들어가는 상세 화면. 모르는 주소는 홈으로 본다
  const place = VENUES.find((v) => route === `place/${v.id}`)
  const tab = (Object.keys(PATHS) as Tab[]).find((t) => PATHS[t] === route) ?? '홈'
  const [venue, setVenue] = useState<VenueId>('hanbit')
  const [preset, setPreset] = useState<{ date: string; time: string }>()
  const [clock, setClock] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setClock(Date.now()), 10_000)
    return () => clearInterval(id)
  }, [])
  const now = clock + offset

  useEffect(() => {
    const name = place?.name ?? (tab === '홈' ? '' : tab)
    document.title = name ? `${name} · 미리파킹` : '미리파킹 · 주차 자리 사전예약'
  }, [place, tab])

  function go(to: Tab) {
    setPreset(undefined)
    navigate(PATHS[to])
  }

  function start(v: VenueId, when?: { date: string; time: string }) {
    setVenue(v)
    setPreset(when)
    navigate(PATHS['자리 예약'])
  }

  return (
    <>
      <header className="topbar">
        <div className="wrap">
          <button className="brand" onClick={() => go('홈')}>
            <i aria-hidden="true">P</i>미리파킹
          </button>
          <nav>
            {TABS.map((t) => (
              <button key={t} className={t === tab ? 'on' : ''} aria-current={t === tab ? 'page' : undefined} onClick={() => go(t)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[t]} /></svg>{t}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="wrap">
      {offset !== 0 && (
        <p className="alert">시연 시각: {new Date(now).toLocaleString('ko-KR')} <button className="link" onClick={() => setOffset(0)}>실제 시간으로</button></p>
      )}
      {tab === '홈' && !place && (
        <Home list={list} ratio={ratio} now={now} venue={venue} offset={offset} showMine={() => go('내 예약')}
          open={(v) => navigate(`place/${v}`)} start={start} />
      )}
      {place && <Venue key={place.id} id={place.id} list={list} ratio={ratio} now={now} start={start} home={() => go('홈')} />}
      {tab === '자리 예약' && (
        <Reserve member={member !== ''} initial={preset} venue={venue} setVenue={setVenue} list={list} ratio={ratio} now={now} offset={offset} onReserve={(r) => setList([...list, r])}
          showMine={() => go('내 예약')} />
      )}
      {tab === '내 예약' && (
        <div className="narrow"><Mine list={list} ratio={ratio} now={now} offset={offset} jump={(to) => { setClock(Date.now()); setOffset(to - Date.now()) }}
          update={(id, patch) => setList(list.map((r) => (r.id === id ? { ...r, ...patch } : r)))} /></div>
      )}
      {tab === '멤버십' && (
        <Member since={member} now={now} join={() => { setMember(new Date(now).toLocaleDateString('ko-KR')); toast('멤버십에 가입했어요.') }}
          leave={() => { setMember(''); toast('멤버십을 해지했어요.') }} />
      )}
      {tab === '관리자' && (
        <div className="narrow"><Admin list={list} now={now} ratio={ratio} setRatio={setRatio} shift={(ms) => setOffset(offset + ms)}
          reset={() => { toast('시연 데이터를 모두 지웠어요.'); setList([]); setRatio(30); setOffset(0); setMember(''); try { localStorage.removeItem('parking.car'); localStorage.removeItem('parking.car2'); localStorage.removeItem('parking.memberPay'); localStorage.removeItem('parking.verified') } catch { /* 저장소를 못 쓰면 지울 것도 없다 */ } }} /></div>
      )}
      </main>
      <footer>
        <div className="wrap">
          <div>
            <b>미리파킹</b>
            <p>붐비는 곳의 주차 자리를 미리 예약하는 서비스</p>
          </div>
          <div>
            <b>환불 규정</b>
            <p>도착 1시간 전까지 전액, 이후 50%<br />30분 넘게 미도착하면 환급 없음</p>
          </div>
          <div>
            <b>바로가기</b>
            <p><button className="link" onClick={() => go('관리자')}>관리자 화면 (시연용)</button><br /><a href="/docs/index.html">기획 문서</a></p>
          </div>
          <p className="legal">비즈니스 프로그래밍 기말 프로젝트의 학습용 시연 서비스입니다. 표시된 시설과 제휴 관계가 없으며 실제 예약·결제·주차 관제는 되지 않습니다. 주차장 도면과 다른 고객의 예약은 가상 데이터입니다.</p>
        </div>
      </footer>
      <Toaster />
    </>
  )
}
