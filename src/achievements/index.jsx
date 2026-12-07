import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { achievementById, achievementMeta } from '../data/achievements.js'
import { armAchievementSound, playAchievementSound } from './sound.js'

const STORAGE_KEY = 'portfolio-achievements-v1'
const COMPLETE_KEY = 'portfolio-achievements-complete-v1'
const TOAST_MS = 5200

const AchievementContext = createContext(null)

function hasCelebratedCompletion() {
  if (typeof window === 'undefined') return true

  try {
    return window.localStorage.getItem(COMPLETE_KEY) === '1'
  } catch {
    return true
  }
}

function markCompletionCelebrated() {
  try {
    window.localStorage.setItem(COMPLETE_KEY, '1')
  } catch {}
}

function loadUnlocked() {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return [...new Set(parsed)].filter((id) => achievementById[id])
  } catch {
    return []
  }
}

export function AchievementProvider({ children }) {
  const [unlocked, setUnlocked] = useState(loadUnlocked)
  const [toasts, setToasts] = useState([])
  const [open, setOpen] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const unlockedRef = useRef(unlocked)
  const timers = useRef(new Map())

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked))
    } catch {}
  }, [unlocked])

  useEffect(() => armAchievementSound(), [])

  useEffect(() => {
    if (hasCelebratedCompletion()) return
    const complete = achievementMeta.every((achievement) =>
      unlockedRef.current.includes(achievement.id)
    )
    if (!complete) return

    markCompletionCelebrated()
    setCompleteOpen(true)
  }, [])

  useEffect(() => {
    const pending = timers.current

    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
      pending.clear()
    }
  }, [])

  const dismiss = useCallback((token) => {
    const timer = timers.current.get(token)
    if (timer) {
      window.clearTimeout(timer)
      timers.current.delete(token)
    }
    setToasts((current) => current.filter((toast) => toast.token !== token))
  }, [])

  const dismissComplete = useCallback(() => setCompleteOpen(false), [])

  const unlock = useCallback((id) => {
    if (!achievementById[id] || unlockedRef.current.includes(id)) return false

    const next = [...unlockedRef.current, id]
    unlockedRef.current = next
    setUnlocked(next)

    const token = `${id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setToasts((current) => [...current, { id, token }])
    playAchievementSound()

    if (
      achievementMeta.every((achievement) => next.includes(achievement.id)) &&
      !hasCelebratedCompletion()
    ) {
      markCompletionCelebrated()
      setOpen(false)
      setCompleteOpen(true)
    }

    const timer = window.setTimeout(() => {
      timers.current.delete(token)
      setToasts((current) => current.filter((toast) => toast.token !== token))
    }, TOAST_MS)

    timers.current.set(token, timer)
    return true
  }, [])

  const value = useMemo(() => {
    const list = achievementMeta.map((achievement) => ({
      ...achievement,
      unlocked: unlocked.includes(achievement.id)
    }))

    return {
      achievements: list,
      unlockedCount: list.filter((achievement) => achievement.unlocked).length,
      total: list.length,
      open,
      setOpen,
      completeOpen,
      dismissComplete,
      toasts,
      unlock,
      dismiss
    }
  }, [completeOpen, dismiss, dismissComplete, open, toasts, unlock, unlocked])

  return (
    <AchievementContext.Provider value={value}>
      {children}
    </AchievementContext.Provider>
  )
}

export function useAchievements() {
  const context = useContext(AchievementContext)

  if (!context) {
    throw new Error('useAchievements must be used within an AchievementProvider')
  }

  return context
}
