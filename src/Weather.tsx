import { useEffect, useState } from 'react'

// Open-Meteo (회원가입·키 불필요). 좌표는 대전.
const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=36.35&longitude=127.38' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
  '&timezone=Asia%2FSeoul&forecast_days=16'

type Daily = {
  time: string[]
  weather_code: number[]
  temperature_2m_max: number[]
  temperature_2m_min: number[]
  precipitation_probability_max: (number | null)[]
}

function label(code: number) {
  if (code === 0) return '맑음'
  if (code <= 3) return '구름'
  if (code <= 48) return '안개'
  if (code <= 67 || (code >= 80 && code <= 82)) return '비'
  if (code <= 86) return '눈'
  return '뇌우'
}

export default function Weather({ date }: { date: string }) {
  const [daily, setDaily] = useState<Daily | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(URL)
        if (!res.ok) throw new Error(String(res.status))
        const json = await res.json()
        setDaily(json.daily)
      } catch {
        setFailed(true)
      }
    }
    load()
  }, [])

  if (failed) return <p className="weather">날씨 정보를 불러올 수 없습니다. 예약은 계속할 수 있어요.</p>
  if (!daily) return <p className="weather">날씨 불러오는 중...</p>
  const i = daily.time.indexOf(date)
  if (i < 0) return <p className="weather">이 날짜의 예보는 아직 없습니다.</p>
  const rain = daily.precipitation_probability_max[i] ?? 0
  return (
    <p className="weather">
      방문일 대전 날씨: <b>{label(daily.weather_code[i])}</b> {Math.round(daily.temperature_2m_min[i])}~
      {Math.round(daily.temperature_2m_max[i])}°C · 강수확률 {rain}%
      {rain >= 50 && <span> · 비 소식이 있어요. 주차 대기가 길어질 수 있으니 미리 예약하세요.</span>}
    </p>
  )
}
