export type Route = 'home' | 'programmes' | 'detail' | 'admissions' | 'about' | 'research' | 'news' | 'contact' | 'policies' | 'calendar' | 'portal' | 'overview' | 'registration' | 'academics' | 'finance' | 'services' | 'workbench' | 'alumni' | 'superadmin' | 'newsadmin'
export type Navigate = (to: Route, context?: string) => void
export function downloadText(name: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

