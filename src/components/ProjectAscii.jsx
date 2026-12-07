import { projectAscii } from '../data/project-ascii.js'
import { useLanguage } from '../i18n/index.jsx'

export default function ProjectAscii({ slug, title, href, onOpen }) {
  const { t } = useLanguage()
  const art = projectAscii[slug]

  if (!art) return null

  const columns = Math.max(
    ...art.rows.map((row) =>
      row.reduce((width, [text]) => width + text.length, 0)
    )
  )
  const fontSize = Math.min(9.2, 420 / columns)
  const style = { '--ascii-size': `${fontSize}px` }

  const artMarkup = (
    <pre className="project-ascii__art" aria-hidden="true">
      {art.rows.map((row, rowIndex) => (
        <span className="project-ascii__row" key={rowIndex}>
          {row.map(([text, color], runIndex) => (
            <span key={runIndex} style={color ? { color } : undefined}>
              {text}
            </span>
          ))}
          {rowIndex < art.rows.length - 1 ? '\n' : ''}
        </span>
      ))}
    </pre>
  )

  const content = (
    <>
      <span className="project-ascii__label">
        <span>{t('projects.asciiLabel')}</span>
        <span>{href ? t('projects.asciiOpen') : t('projects.asciiPreview')}</span>
      </span>
      {artMarkup}
    </>
  )

  if (href) {
    return (
      <a
        className="project-ascii"
        style={style}
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={onOpen}
        aria-label={`${title} - ${t('projects.asciiOpen')}`}
      >
        {content}
      </a>
    )
  }

  return (
    <div className="project-ascii" style={style} aria-hidden="true">
      {content}
    </div>
  )
}
