import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { profileMeta } from '../data/profile.js'
import {
  stripLanguagePrefix,
  useLanguage,
  useProjects
} from '../i18n/index.jsx'

const SECTION_PATHS = {
  '/about': 'about',
  '/projects': 'projects',
  '/contact': 'contact'
}

function upsertMeta(selector, attrs) {
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    document.head.appendChild(element)
  }
  for (const [key, value] of Object.entries(attrs)) {
    element.setAttribute(key, value)
  }
}

function upsertLink(selector, attrs) {
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('link')
    document.head.appendChild(element)
  }
  for (const [key, value] of Object.entries(attrs)) {
    element.setAttribute(key, value)
  }
}

function siteOrigin() {
  const configured = import.meta.env.VITE_SITE_URL
  if (configured) return configured.replace(/\/$/, '')
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}

function capitalize(value = '') {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export default function useSeo() {
  const { pathname } = useLocation()
  const { language, messages, t } = useLanguage()
  const projects = useProjects()

  useEffect(() => {
    const origin = siteOrigin()
    const meta = messages.meta
    const basePath = stripLanguagePrefix(pathname) || '/'
    const normalizedBase =
      basePath !== '/' ? basePath.replace(/\/$/, '') : '/'

    const projectMatch = normalizedBase.match(/^\/projects\/([^/]+)$/)
    const project = projectMatch
      ? projects.find((item) => item.slug === projectMatch[1])
      : null

    let title = meta.title
    let description = meta.description

    if (project) {
      title = `${project.title} — ${profileMeta.name}`
      description = project.description
    } else if (SECTION_PATHS[normalizedBase]) {
      const label = capitalize(t(`nav.${SECTION_PATHS[normalizedBase]}`))
      title = `${label} — ${meta.title}`
    }

    const enPath = normalizedBase === '/' ? '/' : normalizedBase
    const esPath = normalizedBase === '/' ? '/es' : `/es${normalizedBase}`
    const canonicalPath = language === 'es' ? esPath : enPath
    const canonical = `${origin}${canonicalPath}`
    const image = `${origin}/og-image.png`
    const locale = language === 'es' ? 'es_ES' : 'en_US'
    const alternateLocale = language === 'es' ? 'en_US' : 'es_ES'
    const ogType = project ? 'article' : 'website'

    document.title = title
    document.documentElement.lang = language === 'es' ? 'es-ES' : 'en'

    upsertMeta('meta[name="description"]', { content: description })
    upsertLink('#canonical-link', { rel: 'canonical', href: canonical })

    upsertMeta('meta[property="og:type"]', {
      property: 'og:type',
      content: ogType
    })
    upsertMeta('meta[property="og:title"]', {
      property: 'og:title',
      content: title
    })
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: description
    })
    upsertMeta('meta[property="og:url"]', {
      property: 'og:url',
      content: canonical
    })
    upsertMeta('meta[property="og:image"]', {
      property: 'og:image',
      content: image
    })
    upsertMeta('meta[property="og:locale"]', {
      property: 'og:locale',
      content: locale
    })
    upsertMeta('meta[property="og:locale:alternate"]', {
      property: 'og:locale:alternate',
      content: alternateLocale
    })

    upsertMeta('meta[name="twitter:title"]', {
      name: 'twitter:title',
      content: title
    })
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: description
    })
    upsertMeta('meta[name="twitter:image"]', {
      name: 'twitter:image',
      content: image
    })

    upsertLink('#hreflang-en', {
      rel: 'alternate',
      hreflang: 'en',
      href: `${origin}${enPath}`
    })
    upsertLink('#hreflang-es', {
      rel: 'alternate',
      hreflang: 'es',
      href: `${origin}${esPath}`
    })
    upsertLink('#hreflang-x-default', {
      rel: 'alternate',
      hreflang: 'x-default',
      href: `${origin}${enPath}`
    })

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profileMeta.name,
      jobTitle: messages.profile.role,
      description: messages.profile.tagline,
      url: `${origin}${language === 'es' ? '/es' : '/'}`,
      email: `mailto:${profileMeta.email}`,
      sameAs: profileMeta.socials
        .filter((social) => social.href.startsWith('http'))
        .map((social) => social.href),
      knowsAbout: messages.profile.skills.flatMap((group) => group.items)
    }

    let script = document.getElementById('person-jsonld')
    if (!script) {
      script = document.createElement('script')
      script.id = 'person-jsonld'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(jsonLd)
  }, [language, messages, pathname, projects, t])
}
