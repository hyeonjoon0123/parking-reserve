// 어느 화면에서든 잠깐 뜨는 안내를 띄운다
export const toast = (text: string) => window.dispatchEvent(new CustomEvent('toast', { detail: text }))
