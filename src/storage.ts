import { useEffect, useState } from 'react'

// localStorage 에 저장되는 State. 저장소를 쓸 수 없거나 값이 깨졌으면 기본값을 쓴다.
export function useStored<T>(key: string, initial: T, valid: (v: unknown) => boolean) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      const parsed: unknown = raw === null ? null : JSON.parse(raw)
      return parsed !== null && valid(parsed) ? (parsed as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* 저장 실패 시에도 화면은 동작 */
    }
  }, [key, value])
  return [value, setValue] as const
}
