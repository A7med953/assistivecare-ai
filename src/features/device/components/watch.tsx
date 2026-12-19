import type { ReactNode } from 'react'

// معاينة شاشة OLED 128×64 بتاعة الساعة (غير لمسية، 3 أزرار)
export function Watch({ children, buttons }: { children: ReactNode; buttons?: [string, string, string] }) {
  return (
    <div className="watch">
      <div className="oled">{children}</div>
      {buttons && <div className="wbtns" dir="ltr"><span>◀ {buttons[0]}</span><span>{buttons[1]}</span><span>{buttons[2]} ▶</span></div>}
    </div>
  )
}
