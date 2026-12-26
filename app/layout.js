import { DM_Mono, DM_Sans } from 'next/font/google'
import './globals.css'
import AuthProvider from '@/components/AuthProvider'
import ThemeProvider from '@/components/ThemeProvider'
import { THEME_KEY } from '@/lib/constants'

// The main site's fonts (its src/app/fonts.ts).
const dmSans = DM_Sans({ subsets: ['latin'], axes: ['opsz'], display: 'swap' })
const dmMono = DM_Mono({
  subsets: ['latin'], weight: ['400', '500'], display: 'swap', preload: false, variable: '--nf-mono',
})

export const metadata = {
  title: 'Market Neurons — Team Tasks',
  description: 'Tasks, hours and team analytics for the Market Neurons team.',
}

// Applied before first paint so the theme never flashes on load.
// Light is the default; dark only when the visitor has chosen it.
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('${THEME_KEY}');
    document.documentElement.setAttribute('data-theme', stored === 'dark' ? 'dark' : 'light');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" className={`${dmSans.className} ${dmMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
