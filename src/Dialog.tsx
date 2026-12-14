import { useEffect, useRef } from 'react'

type Props = { title: string; ok: string; onOk: () => void; onClose: () => void; children: React.ReactNode }

// 브라우저 기본 confirm 대신 쓰는 확인창. Esc 키로도 닫힌다.
export default function Dialog({ title, ok, onOk, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={onClose}>
      <h3>{title}</h3>
      {children}
      <div className="actions">
        <button type="button" onClick={onClose}>닫기</button>
        <button type="button" className="on" onClick={() => { onOk(); onClose() }}>{ok}</button>
      </div>
    </dialog>
  )
}
