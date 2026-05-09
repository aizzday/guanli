import '../styles/globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '饮食与运动记录',
  description: '现代极简风格的饮食与运动单页应用'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body>{children}</body>
    </html>
  )
}
