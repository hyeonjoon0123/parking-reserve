import { useEffect, useRef, useState } from 'react'

// 주소의 # 뒤를 화면 이름으로 쓴다. 뒤로가기·새로고침·주소 공유가 그대로 동작한다.
const read = () => location.hash.slice(1)

export function useRoute() {
  const [route, setRoute] = useState(read)
  const current = useRef(route)
  const scroll = useRef<Record<string, number>>({})

  useEffect(() => {
    // 화면이 다시 그려진 뒤에 위치를 되돌려야 해서 브라우저의 자동 복원은 끈다
    history.scrollRestoration = 'manual'
    const back = () => {
      const to = read()
      if (to === current.current) return
      scroll.current[current.current] = window.scrollY
      current.current = to
      setRoute(to)
      requestAnimationFrame(() => window.scrollTo(0, scroll.current[to] ?? 0))
    }
    window.addEventListener('popstate', back)
    window.addEventListener('hashchange', back)
    return () => {
      window.removeEventListener('popstate', back)
      window.removeEventListener('hashchange', back)
    }
  }, [])

  function navigate(to: string) {
    if (to !== current.current) {
      scroll.current[current.current] = window.scrollY
      history.pushState(null, '', to ? `#${to}` : location.pathname + location.search)
      current.current = to
      setRoute(to)
    }
    window.scrollTo(0, 0)
  }

  return [route, navigate] as const
}
