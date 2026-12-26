'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { THEME_KEY } from '@/lib/constants'

const ThemeContext = createContext(null)

/**
 * The document attribute is the single source of truth, so reading and writing
 * it directly works even for a component rendered outside the provider.
 */
export function readTheme() {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

export function applyTheme(next) {
  const theme = next === 'dark' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme)
  try {
    window.localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* private mode - the choice just will not persist */
  }
  // Let every mounted toggle re-read, whatever tree it lives in.
  window.dispatchEvent(new CustomEvent('mn:themechange', { detail: theme }))
  return theme
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (ctx) return ctx
  // No provider above us: still drive the real theme rather than no-op.
  return {
    theme: readTheme(),
    setTheme: applyTheme,
    toggle: () => applyTheme(readTheme() === 'dark' ? 'light' : 'dark'),
  }
}

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light')

  useEffect(() => {
    // The inline script in <head> already applied it; mirror it into state and
    // stay in sync with any toggle, wherever it is rendered.
    setThemeState(readTheme())
    const sync = () => setThemeState(readTheme())
    window.addEventListener('mn:themechange', sync)
    return () => window.removeEventListener('mn:themechange', sync)
  }, [])

  const apply = useCallback((next) => {
    setThemeState(applyTheme(next))
  }, [])

  const value = useMemo(
    () => ({ theme, setTheme: apply, toggle: () => apply(theme === 'dark' ? 'light' : 'dark') }),
    [theme, apply]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    setTheme(readTheme())
    const sync = () => setTheme(readTheme())
    window.addEventListener('mn:themechange', sync)
    return () => window.removeEventListener('mn:themechange', sync)
  }, [])

  const toggle = () => setTheme(applyTheme(readTheme() === 'dark' ? 'light' : 'dark'))

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
    >
      {theme === 'dark' ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  )
}

/**
 * Recharts needs concrete colour values, not CSS variables, so the tokens are
 * resolved from the document whenever the theme flips.
 */
export function useChartTheme() {
  const { theme } = useTheme()
  const [tokens, setTokens] = useState({
    grid: '#e8f0f7', axisText: '#4f6b87', axisLine: '#e8f0f7',
    panel: '#ffffff', border: '#dce5ef', text: '#0a1628',
    accent: '#1a5499', muted: '#2d4a6e', track: '#dce5ef',
    open: '#d98a14', done: '#0f9b76',
  })

  useEffect(() => {
    const s = getComputedStyle(document.documentElement)
    const v = (name, fallback) => s.getPropertyValue(name).trim() || fallback
    setTokens({
      grid: v('--chart-grid', '#e8f0f7'),
      axisText: v('--faint', '#4f6b87'),
      axisLine: v('--border-soft', '#e8f0f7'),
      panel: v('--panel', '#ffffff'),
      border: v('--border', '#dce5ef'),
      text: v('--text', '#0a1628'),
      accent: v('--accent-mid', '#1a5499'),
      muted: v('--muted', '#2d4a6e'),
      track: v('--chart-track', '#dce5ef'),
      open: v('--chart-open', '#d98a14'),
      done: v('--chart-done', '#0f9b76'),
    })
  }, [theme])

  return useMemo(
    () => ({
      ...tokens,
      axis: { stroke: tokens.axisLine, tick: { fill: tokens.axisText, fontSize: 11 } },
      tooltip: {
        background: tokens.panel,
        border: `1px solid ${tokens.border}`,
        borderRadius: 7,
        color: tokens.text,
        boxShadow: '0 8px 24px rgba(8,48,107,0.14)',
      },
      legend: { fontSize: 12, color: tokens.muted },
      cursor: { fill: 'rgba(59, 125, 216, 0.08)' },
    }),
    [tokens]
  )
}
