import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { Bookmark, CalendarDays, ClipboardList, CodeXml, Gamepad2, LayoutDashboard, LibraryBig, Link2, Menu, Moon, Search as SearchIcon, Share2, Sun, UserRound, UsersRound, X } from 'lucide-react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Dashboard, Syllabus, TrainingTracker } from './Dashboard'
import { SavedNotes } from './SavedNotes'
import { Search } from '../components/shell/Search'
import { ProgressProvider, useProgress } from './progress'
import { useAuth } from './auth'
import { Account, AccountGate } from './Account'
import { StudentProfile } from './StudentProfile'
import { SharingProvider, useSharing } from './sharing'
import { liveUnits } from '../data/syllabus-registry'

const UnitWorkspace = lazy(() => import('./UnitWorkspace').then(module => ({ default: module.UnitWorkspace })))
const PythonLab = lazy(() => import('../components/interactive/PythonLab'))
const Friends = lazy(() => import('./Friends'))
const StudyDuel = lazy(() => import('../components/interactive/StudyDuel').then(module => ({ default: module.StudyDuel })))
const MCQArena = lazy(() => import('../components/interactive/Quiz').then(module => ({ default: module.MCQArena })))

const navigation = [
  { label: 'Study overview', to: '/', icon: LayoutDashboard },
  { label: 'Syllabus', to: '/syllabus', icon: LibraryBig },
  { label: 'Training tracker', to: '/training', icon: CalendarDays },
  { label: 'Saved Notes/Links', to: '/bookmarks', icon: Bookmark },
  { label: 'MCQ Arena', to: '/mcq-arena', icon: ClipboardList },
  { label: 'Python playground', to: '/python-lab', icon: CodeXml },
  { label: 'Friends', to: '/friends', icon: UsersRound },
  { label: 'Study Duel', to: '/duel', icon: Gamepad2 },
]

export function App() {
  const { user, status } = useAuth()
  if (!user) return <AccountGate status={status} />

  return <StudentProfile key={user.uid} uid={user.uid}>{username => (
    <ProgressProvider uid={user.uid}><SharingProvider username={username}><StudyWorkspace username={username} /></SharingProvider></ProgressProvider>
  )}</StudentProfile>
}

function StudyWorkspace({ username }: { username: string }) {
  const { pathname, search: routeQuery } = useLocation()
  const [search, setSearch] = useState(false)
  const [menu, setMenu] = useState(false)
  const { progress, syncStatus, setTheme } = useProgress()
  const dark = progress.theme === 'dark'
  const current = navigation.find(item => item.to === pathname)?.label ?? (pathname === '/account' ? 'Student account' : 'Unit workspace')
  const totalChapters = liveUnits.reduce((count, unit) => count + (unit.content?.chapters.length ?? 0), 0)
  const reviewed = progress.chapters.length
  const completion = totalChapters ? Math.round((reviewed / totalChapters) * 100) : 0

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    return () => { delete document.documentElement.dataset.theme }
  }, [dark])

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearch(open => !open)
      }
      if (event.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return <div className="shell">
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus() }}>Skip to content</a>
    <aside className={`sidebar${menu ? ' nav-open' : ''}`} id="app-navigation">
      <Link className="brand" to="/" onClick={() => setMenu(false)}>
        <span className="brand-mark" aria-hidden="true"><CodeXml size={17} strokeWidth={1.8} /></span>
        <span className="brand-text">
          <span className="brand-kicker">ADV ITT · AICITSS</span>
          <span className="brand-name">Study Desk</span>
        </span>
      </Link>
      <nav aria-label="Main navigation">
        <p className="eyebrow nav-label">Index</p>
        {navigation.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end onClick={() => setMenu(false)}><Icon size={18} strokeWidth={1.7} aria-hidden="true" /><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-footer">
        <p role="status">{syncStatus}</p>
        <NavLink className="sidebar-control" to="/account" onClick={() => setMenu(false)}>
          <UserRound size={16} aria-hidden="true" /> Student account
        </NavLink>
        <button className="sidebar-control" type="button" role="switch" aria-checked={dark} onClick={() => setTheme(dark ? 'light' : 'dark')}>
          {dark ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />} Dark mode
          <span className="theme-switch" aria-hidden="true" />
        </button>
      </div>
    </aside>
    {menu && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMenu(false)} />}
    <div className="main-shell">
      <header className="topbar">
        <div className="topbar-title">
          <button type="button" className="icon-button menu-toggle" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="app-navigation" onClick={() => setMenu(!menu)}>{menu ? <X size={21} /> : <Menu size={21} />}</button>
          <span className="run-mark">ADV ITT</span>
          <span className="run-sep" aria-hidden="true" />
          <span className="run-page">{current}</span>
          <span className="run-progress" title={`${reviewed} of ${totalChapters} chapters reviewed`}>{completion}%</span>
        </div>
        <div className="topbar-actions"><button type="button" className="search-trigger" aria-label="Search the syllabus" onClick={() => setSearch(true)}><SearchIcon size={16} aria-hidden="true" /><span>Search the syllabus</span><kbd>{/Mac/.test(navigator.userAgent) ? '⌘' : 'Ctrl'} K</kbd></button><SharePage key={pathname + routeQuery} current={current} canShare={!['/friends', '/account', '/bookmarks', '/training'].includes(pathname) && !new URLSearchParams(routeQuery).has('shared')} /></div>
        <span className="run-track" aria-hidden="true"><i style={{ width: `${completion}%` }} /></span>
      </header>
      <main id="main-content" tabIndex={-1} className="content">
        <Suspense fallback={<p role="status">Loading workspace…</p>}><Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/syllabus" element={<Syllabus />} />
          <Route path="/training" element={<TrainingTracker />} />
          <Route path="/bookmarks" element={<SavedNotes />} />
          <Route path="/mcq-arena" element={<MCQArena />} />
          <Route path="/history" element={<Navigate to="/mcq-arena?view=scores" replace />} />
          <Route path="/account" element={<Account username={username} />} />
          <Route path="/python-lab" element={<PythonLab />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/duel" element={<StudyDuel />} />
          <Route path="/mock-exam" element={<Navigate to="/mcq-arena?view=mock" replace />} />
          <Route path="/modules/:moduleId/:unitId/:mode?" element={<UnitWorkspace />} />
          <Route path="*" element={<section className="panel standalone"><h1>Page unavailable</h1><Link to="/" className="button primary">Study overview</Link></section>} />
        </Routes></Suspense>
      </main>
    </div>
    <Search open={search} onClose={() => setSearch(false)} />
  </div>
}

function SharePage({ current, canShare }: { current: string; canShare: boolean }) {
  const [status, setStatus] = useState('')
  const { share } = useSharing()
  async function copy() {
    try { await navigator.clipboard.writeText(window.location.href); setStatus('Page link copied.') }
    catch { setStatus('Copy the current URL from your address bar.') }
  }
  return <div className="share-control">
    {canShare && <button type="button" className="icon-button share-page-button" aria-label="Share page with a friend" title="Share page with a friend" onClick={() => {
      const heading = document.querySelector('#main-content h1')?.textContent?.trim()
      share({ kind: 'link', title: (heading || current).slice(0, 120), url: window.location.href })
    }}><Share2 size={17} aria-hidden="true" /></button>}
    <button type="button" className="icon-button" aria-label="Copy page link" title="Copy page link" onClick={() => void copy()}><Link2 size={19} aria-hidden="true" /></button>
    {status && <span className="share-status" role="status">{status}</span>}
  </div>
}
