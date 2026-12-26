'use client'

import { useEffect } from 'react'
import { priorityMeta, statusMeta } from '@/lib/constants'

// Dark enough for white initials.
const AVATAR_COLORS = ['#1a5499', '#0d7a5f', '#b45309', '#5b2d8e', '#c0392b', '#0e7490', '#4f6b87', '#86681c']

export function initials(name = '') {
  const parts = String(name).trim().split(/[\s@._-]+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase()
}

export function colorFor(seed = '') {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 997
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

export function Avatar({ name, seed, src, size = '' }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={`avatar ${size}`}
        src={src}
        alt={name || 'Member'}
        title={name}
        style={{ objectFit: 'cover' }}
      />
    )
  }
  return (
    <div className={`avatar ${size}`} style={{ background: colorFor(seed || name || '') }} title={name}>
      {initials(name)}
    </div>
  )
}

/** The main site's logo. Decorative: the name is always written beside it. */
export function BrandMark({ height = 26 }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="brand-logo" src="/logo.png" alt="" width={Math.round(height * 1.15)} height={height} />
  )
}

export function BrandName() {
  return <div className="brand-name">Market <span>Neurons</span></div>
}

export function StatusBadge({ status }) {
  const meta = statusMeta(status)
  return (
    <span className="badge badge-tint" style={{ '--tint': meta.color }}>
      <span className="dot" style={{ background: meta.color }} />
      {meta.label}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  const meta = priorityMeta(priority)
  return (
    <span className="badge badge-tint" style={{ '--tint': meta.color }}>
      {meta.label}
    </span>
  )
}

export function StatCard({ label, value, hint, accent }) {
  return (
    <div className="card">
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={accent ? { color: accent } : undefined}>{value}</div>
      {hint ? <div className="stat-hint">{hint}</div> : null}
    </div>
  )
}

export function Modal({ title, subtitle, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'modal-lg' : ''}`}>
        <div className="between">
          <div>
            <h3 style={{ fontSize: 16 }}>{title}</h3>
            {subtitle ? <div className="card-sub" style={{ marginTop: 4 }}>{subtitle}</div> : null}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Spinner({ full }) {
  if (full) {
    return (
      <div className="center-screen">
        <div className="spinner" />
      </div>
    )
  }
  return <div className="spinner" />
}

export function Empty({ title, hint, action }) {
  return (
    <div className="empty">
      <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 6 }}>{title}</div>
      {hint ? <div style={{ marginBottom: 14 }}>{hint}</div> : null}
      {action}
    </div>
  )
}

/**
 * Overlapping avatars for a task's assignees. Shows up to `max`, then a "+N"
 * pill; every name is still available in the tooltip.
 */
export function AvatarStack({ uids = [], nameOf, photoOf, max = 3, size = 'avatar-sm', showNames = false }) {
  if (!uids.length) return <span className="faint small">Unassigned</span>

  const shown = uids.slice(0, max)
  const extra = uids.length - shown.length
  const allNames = uids.map((uid) => nameOf(uid)).join(', ')

  return (
    <div className="row" style={{ gap: 8, minWidth: 0 }} title={allNames}>
      <div className="avatar-stack">
        {shown.map((uid) => (
          <Avatar key={uid} name={nameOf(uid)} seed={uid} src={photoOf ? photoOf(uid) : null} size={size} />
        ))}
        {extra > 0 ? <span className={`avatar avatar-more ${size}`}>+{extra}</span> : null}
      </div>
      {showNames ? (
        <span className="small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {uids.length === 1 ? nameOf(uids[0]) : `${nameOf(uids[0])} +${uids.length - 1}`}
        </span>
      ) : null}
    </div>
  )
}
