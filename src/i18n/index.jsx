import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { en } from './en.js'
import { es } from './es.js'
import { projectMeta } from '../data/projects.js'
import { profileMeta } from '../data/profile.js'

const dictionaries = { en, es }
const DEFAULT_LANGUAGE = 'en'
const STORAGE_KEY = 'portfolio-language'

const LanguageContext = createContext(null)

export function splitLanguagePath(pathname = '/') {
  if (pathname === '/es' || pathname.startsWith('/es/')) {
    return { language: 'es', path: pathname.slice(3) || '/' }
  }
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return { language: 'en', path: pathname.slice(3) || '/' }
  }
  return { language: null, path: pathname }
}

export function stripLanguagePrefix(pathname = '/') {
  return splitLanguagePath(pathname).path
}

function getBrowserLanguages() {
  return window.navigator.languages?.length
    ? window.navigator.languages
    : [window.navigator.language]
}

function detectPreferredLanguage() {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved && dictionaries[saved]) return saved
  } catch {}

  const preferred = getBrowserLanguages()[0]?.toLowerCase()
  return preferred?.startsWith('es') ? 'es' : DEFAULT_LANGUAGE
}

function resolve(messages, key) {
  return key
    .split('.')
    .reduce((value, part) => (value == null ? value : value[part]), messages)
}

export function LanguageProvider({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const pathLanguage = splitLanguagePath(location.pathname).language
  const [language, setLanguageState] = useState(
    () => pathLanguage ?? detectPreferredLanguage()
  )

  // Keep the URL and the active dictionary in sync, including back/forward
  // navigation and explicit /es or /en links.
  useEffect(() => {
    const fromPath = splitLanguagePath(location.pathname).language

    if (fromPath) {
      setLanguageState(fromPath)
      try {
        window.localStorage.setItem(STORAGE_KEY, fromPath)
      } catch {}
      return
    }

    const preferred = detectPreferredLanguage()
    if (preferred === 'es') {
      const base = location.pathname === '/' ? '' : location.pathname
      navigate(`/es${base}${location.search || ''}${location.hash || ''}`, {
        replace: true
      })
      setLanguageState('es')
    } else {
      setLanguageState(DEFAULT_LANGUAGE)
    }
  }, [location.pathname, location.search, location.hash, navigate])

  useEffect(() => {
    document.documentElement.lang = language === 'es' ? 'es-ES' : 'en'
  }, [language])

  const setLanguage = useCallback(
    (next) => {
      if (!dictionaries[next]) return

      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {}

      setLanguageState(next)

      const { path } = splitLanguagePath(location.pathname)
      const base = path === '/' ? '' : path
      const targetPath = next === 'es' ? `/es${base}` : base || '/'
      const target = `${targetPath}${location.search || ''}${location.hash || ''}`
      const current = `${location.pathname}${location.search || ''}${
        location.hash || ''
      }`

      if (target !== current) navigate(target)
    },
    [location, navigate]
  )

  const localizePath = useCallback(
    (to) => {
      if (typeof to !== 'string' || !to.startsWith('/')) return to

      const match = to.match(/^([^?#]*)(.*)$/)
      const pathPart = match?.[1] || '/'
      const suffix = match?.[2] || ''
      const { path } = splitLanguagePath(pathPart)
      const base = path === '/' ? '' : path
      const localized =
        language === 'es' ? `/es${base}` : base || '/'

      return `${localized}${suffix}`
    },
    [language]
  )

  const value = useMemo(() => {
    const messages = dictionaries[language]

    return {
      language,
      setLanguage,
      localizePath,
      messages,
      t: (key) => resolve(messages, key)
    }
  }, [language, localizePath, setLanguage])

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

export function useProfile() {
  const { messages } = useLanguage()
  return useMemo(
    () => ({ ...profileMeta, ...messages.profile }),
    [messages]
  )
}

export function useProjects() {
  const { messages } = useLanguage()
  return useMemo(
    () =>
      projectMeta.map((project) => ({
        ...project,
        ...messages.projects.items[project.slug]
      })),
    [messages]
  )
}
