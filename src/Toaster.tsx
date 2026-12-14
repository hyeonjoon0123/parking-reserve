import { useEffect, useState } from 'react'

export default function Toaster() {
  const [message, setMessage] = useState<{ text: string; key: number } | null>(null)

  useEffect(() => {
    let timer = 0
    const show = (e: Event) => {
      clearTimeout(timer)
      setMessage({ text: (e as CustomEvent<string>).detail, key: Date.now() })
      timer = window.setTimeout(() => setMessage(null), 2800)
    }
    window.addEventListener('toast', show)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('toast', show)
    }
  }, [])

  // 화면 읽기 프로그램이 알아채도록 영역은 항상 둔다
  return (
    <div className="toaster" role="status">
      {message && <p key={message.key}>{message.text}</p>}
    </div>
  )
}
