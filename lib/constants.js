/** Kept out of the 'use client' provider: the root layout prints it into a script on
    the server, where an import from a client module is not the string itself. */
export const THEME_KEY = 'mn.theme'

// Mid-tones that read on both themes; badges mix in the text colour (.badge-tint).
export const STATUSES = [
  { id: 'todo', label: 'To Do', color: '#7488a0' },
  { id: 'in_progress', label: 'In Progress', color: '#d98a14' },
  { id: 'review', label: 'In Review', color: '#8463c9' },
  { id: 'done', label: 'Done', color: '#0f9b76' },
]

export const PRIORITIES = [
  { id: 'low', label: 'Low', color: '#7488a0' },
  { id: 'medium', label: 'Medium', color: '#3b7dd8' },
  { id: 'high', label: 'High', color: '#d98a14' },
  { id: 'urgent', label: 'Urgent', color: '#d0453a' },
]

export const ROLES = [
  { id: 'owner', label: 'Owner' },
  { id: 'admin', label: 'Admin' },
  { id: 'member', label: 'Member' },
]

export const statusMeta = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0]
export const priorityMeta = (id) => PRIORITIES.find((p) => p.id === id) || PRIORITIES[1]

export const CHART_COLORS = ['#3b7dd8', '#c8a84b', '#0f9b76', '#e07b39', '#1aa3b8', '#8463c9', '#d0453a', '#7488a0']

export const SPRINT_STATUSES = [
  { id: 'planned', label: 'Planned', color: '#7488a0' },
  { id: 'active', label: 'Active', color: '#3b7dd8' },
  { id: 'completed', label: 'Completed', color: '#0f9b76' },
]

export const sprintStatusMeta = (id) => SPRINT_STATUSES.find((s) => s.id === id) || SPRINT_STATUSES[0]

export const NOTE_CATEGORIES = [
  { id: 'general', label: 'General', color: '#7488a0' },
  { id: 'process', label: 'Process', color: '#1aa3b8' },
  { id: 'engineering', label: 'Engineering', color: '#3b7dd8' },
  { id: 'design', label: 'Design', color: '#8463c9' },
  { id: 'communication', label: 'Communication', color: '#0f9b76' },
  { id: 'onboarding', label: 'Onboarding', color: '#d98a14' },
]

export const noteCategoryMeta = (id) => NOTE_CATEGORIES.find((c) => c.id === id) || NOTE_CATEGORIES[0]

/** Default sprint length when planning a new one. */
export const DEFAULT_SPRINT_DAYS = 14
