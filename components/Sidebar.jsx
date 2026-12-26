'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from './AuthProvider'
import { useWorkspace } from './WorkspaceProvider'
import Icon from './icons'
import { Avatar, BrandMark, BrandName } from './ui'
import { ThemeToggle } from './ThemeProvider'

const GROUPS = [
  {
    label: 'Work',
    links: [
      { href: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
      { href: '/tasks', label: 'Tasks', icon: 'tasks' },
      { href: '/sprints', label: 'Sprints', icon: 'sprints' },
      { href: '/hours', label: 'Hours', icon: 'clock' },
    ],
  },
  {
    label: 'Knowledge',
    links: [
      { href: '/notes', label: 'Notes & Guidelines', icon: 'notes' },
      { href: '/docs', label: 'Developer Docs', icon: 'docs' },
    ],
  },
  {
    label: 'Manage',
    links: [
      { href: '/team', label: 'Team', icon: 'team' },
      // Owners and admins only; the page and the Firestore rules both enforce it.
      { href: '/infra', label: 'Infrastructure', icon: 'infra', managersOnly: true },
      { href: '/server', label: 'Server management', icon: 'server', managersOnly: true },
      { href: '/profile', label: 'My Profile', icon: 'profile' },
      { href: '/settings', label: 'Settings', icon: 'settings' },
    ],
  },
]

// /task?id=… is a task opened from the board.
const isCurrent = (pathname, href) =>
  pathname.startsWith(href) || (href === '/tasks' && /^\/task(\/|$)/.test(pathname))

export default function Sidebar({ open = false, onNavigate }) {
  const pathname = usePathname()
  const { user, signOut } = useAuth()
  const { teams, teamId, setActiveTeamId, canManage } = useWorkspace()

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <BrandMark height={28} />
        <div>
          <BrandName />
          <div className="brand-sub">Task workspace</div>
        </div>
      </div>

      {teams.length > 1 ? (
        <div className="sidebar-team">
          <select className="select" aria-label="Team" value={teamId || ''} onChange={(e) => setActiveTeamId(e.target.value)}>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      ) : null}

      <nav className="nav" aria-label="Main">
        {GROUPS.map((group) => (
          <div key={group.label} className="nav-group">
            <div className="nav-heading">{group.label}</div>
            {group.links.filter((link) => !link.managersOnly || canManage).map((link) => {
              const current = isCurrent(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${current ? 'active' : ''}`}
                  aria-current={current ? 'page' : undefined}
                  onClick={onNavigate}
                >
                  <Icon name={link.icon} />
                  {link.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-foot">
        <Link href="/profile" className="sidebar-user" title="Edit your profile" onClick={onNavigate}>
          <Avatar
            name={user?.displayName || user?.email}
            seed={user?.uid}
            src={user?.photoURL}
            size="avatar-sm"
          />
          <div>
            <div className="sidebar-user-name">{user?.displayName || 'Member'}</div>
            <div className="sidebar-user-email">{user?.email}</div>
          </div>
        </Link>
        <ThemeToggle />
        <button type="button" className="icon-btn" onClick={signOut} aria-label="Sign out" title="Sign out">
          <Icon name="signOut" size={16} />
        </button>
      </div>
    </aside>
  )
}
