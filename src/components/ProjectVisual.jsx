import ProjectAscii from './ProjectAscii.jsx'
import { projectAscii } from '../data/project-ascii.js'
import { useLanguage } from '../i18n/index.jsx'

export default function ProjectVisual({ project, large = false }) {
  const { t } = useLanguage()
  const largeClass = large ? ' project-visual--large' : ''

  if (project.image) {
    return (
      <div className={`project-visual project-visual--image terminal${largeClass}`}>
        <div className="terminal__bar project-visual__bar">
          <span className="terminal__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="terminal__title">preview ./{project.slug}.webp</span>
          <span className="project-visual__hint">
            {large ? t('projects.mediaPreview') : t('projects.readCase')}
          </span>
        </div>
        <div className="project-visual__frame">
          <img
            src={project.image}
            alt={t('projects.mediaAlt').replace('{title}', project.title)}
            loading={large ? 'eager' : 'lazy'}
            decoding="async"
          />
        </div>
      </div>
    )
  }

  if (projectAscii[project.slug]) {
    return (
      <div className={`project-visual project-visual--ascii${largeClass}`}>
        <ProjectAscii slug={project.slug} title={project.title} />
      </div>
    )
  }

  return (
    <div className={`project-visual project-visual--data terminal${largeClass}`}>
      <div className="terminal__bar project-visual__bar">
        <span className="terminal__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="terminal__title">$ cat ./{project.slug}.profile</span>
        <span className="project-visual__hint">{t('projects.readCase')}</span>
      </div>
      <div className="project-visual__data">
        <p className="project-visual__line">
          <span className="prompt__sign">$</span> ./{project.slug} --info
        </p>
        <p>
          <span className="project-visual__key">{t('projects.typeLabel')}</span>
          {t(`projects.categories.${project.category}`)}
        </p>
        {project.year && (
          <p>
            <span className="project-visual__key">
              {t('projects.contextLabel')}
            </span>
            {project.year}
          </p>
        )}
        <p>
          <span className="project-visual__key">{t('projects.stackLabel')}</span>
          {project.tags.join(' · ')}
        </p>
        <p className="project-visual__note">{t('projects.noCapture')}</p>
      </div>
    </div>
  )
}
