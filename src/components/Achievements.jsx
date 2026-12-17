import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { pageAchievements } from '../data/achievements.js'
import { useAchievements } from '../achievements/index.jsx'
import { stripLanguagePrefix, useLanguage } from '../i18n/index.jsx'

export function AchievementTracker() {
  const { unlock } = useAchievements()
  const { pathname } = useLocation()

  useEffect(() => {
    unlock('first-visit')
  }, [unlock])

  useEffect(() => {
    const basePath = stripLanguagePrefix(pathname) || '/'
    const achievementId = pageAchievements[basePath]
    if (achievementId) unlock(achievementId)
  }, [pathname, unlock])

  return null
}

export function AchievementLauncher() {
  const { unlockedCount, total, setOpen } = useAchievements()
  const { t } = useLanguage()

  return (
    <button
      type="button"
      className="achievement-launcher"
      onClick={() => setOpen(true)}
      aria-haspopup="dialog"
      aria-label={t('achievements.open')}
      title={t('achievements.open')}
    >
      <Icon name="trophy" size={16} />
      <span className="achievement-launcher__count">
        {unlockedCount}/{total}
      </span>
    </button>
  )
}

export function AchievementToasts() {
  const { toasts, dismiss } = useAchievements()
  const { t } = useLanguage()

  if (typeof document === 'undefined') return null

  return createPortal(
    <div className="achievement-toasts" aria-live="polite">
      {toasts.map((toast) => (
        <div className="achievement-toast" key={toast.token}>
          <span className="achievement-toast__icon" aria-hidden="true">
            <Icon name="trophy" size={20} />
          </span>
          <div className="achievement-toast__copy">
            <span className="achievement-toast__eyebrow">
              {t('achievements.unlockedLabel')}
            </span>
            <strong>{t(`achievements.items.${toast.id}.title`)}</strong>
            <p>{t(`achievements.items.${toast.id}.description`)}</p>
          </div>
          <button
            type="button"
            className="achievement-toast__close"
            onClick={() => dismiss(toast.token)}
            aria-label={t('common.close')}
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      ))}
    </div>,
    document.body
  )
}

export function AchievementComplete() {
  const { completeOpen, dismissComplete } = useAchievements()
  const { t, localizePath } = useLanguage()
  const ctaRef = useRef(null)

  useEffect(() => {
    if (!completeOpen) return

    const previous = document.activeElement
    const onKeyDown = (event) => {
      if (event.key === 'Escape') dismissComplete()
    }

    document.addEventListener('keydown', onKeyDown)
    const focusTimer = window.setTimeout(() => ctaRef.current?.focus(), 0)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(focusTimer)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [completeOpen, dismissComplete])

  if (!completeOpen || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="achievement-complete-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) dismissComplete()
      }}
    >
      <section
        className="achievement-complete"
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievement-complete-title"
      >
        <span className="achievement-complete__icon" aria-hidden="true">
          <Icon name="trophy" size={26} />
        </span>
        <p className="eyebrow">{t('achievements.completeEyebrow')}</p>
        <h2 id="achievement-complete-title">
          {t('achievements.completeTitle')}
        </h2>
        <p className="achievement-complete__text">
          {t('achievements.completeText')}
        </p>
        <div className="achievement-complete__actions">
          <Link
            ref={ctaRef}
            className="button"
            to={localizePath('/contact#contact-form')}
            onClick={dismissComplete}
          >
            {t('achievements.completeCta')} <Icon name="arrow-right" size={18} />
          </Link>
          <button
            type="button"
            className="button button--ghost"
            onClick={dismissComplete}
          >
            {t('achievements.completeDismiss')}
          </button>
        </div>
        <button
          type="button"
          className="achievement-complete__close"
          onClick={dismissComplete}
          aria-label={t('common.close')}
        >
          <Icon name="close" size={18} />
        </button>
      </section>
    </div>,
    document.body
  )
}

export function AchievementPanel() {
  const {
    achievements,
    unlockedCount,
    total,
    open,
    setOpen
  } = useAchievements()
  const { t } = useLanguage()
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return

    const previous = document.activeElement
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(focusTimer)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [open, setOpen])

  if (!open || typeof document === 'undefined') return null

  const percentage = total === 0 ? 0 : Math.round((unlockedCount / total) * 100)

  return createPortal(
    <div
      className="achievements-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false)
      }}
    >
      <section
        className="achievements-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievements-title"
      >
        <header className="achievements-panel__head">
          <div>
            <p className="eyebrow">{t('achievements.eyebrow')}</p>
            <h2 id="achievements-title">{t('achievements.title')}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="achievements-panel__close"
            onClick={() => setOpen(false)}
            aria-label={t('common.close')}
          >
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="achievements-progress">
          <div
            className="achievements-progress__bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={unlockedCount}
            aria-label={t('achievements.progressLabel')}
          >
            <span style={{ width: `${percentage}%` }} />
          </div>
          <p>
            {t('achievements.progress')
              .replace('{unlocked}', unlockedCount)
              .replace('{total}', total)}
          </p>
        </div>

        <ul className="achievements-list">
          {achievements.map((achievement) => (
            <li
              key={achievement.id}
              className={`achievement${
                achievement.unlocked ? ' achievement--unlocked' : ''
              }`}
            >
              <span className="achievement__icon" aria-hidden="true">
                <Icon
                  name={achievement.unlocked ? achievement.icon : 'lock'}
                  size={17}
                />
              </span>
              <div className="achievement__copy">
                <strong>
                  {t(`achievements.items.${achievement.id}.title`)}
                </strong>
                <p>
                  {t(`achievements.items.${achievement.id}.description`)}
                </p>
              </div>
              <span className="achievement__status">
                {achievement.unlocked
                  ? t('achievements.unlockedLabel')
                  : t('achievements.lockedLabel')}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>,
    document.body
  )
}
