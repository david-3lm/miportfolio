import { Link } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import Reveal from './Reveal.jsx'
import ProjectVisual from './ProjectVisual.jsx'
import { useAchievements } from '../achievements/index.jsx'
import { useLanguage } from '../i18n/index.jsx'

export default function ProjectCard({
  project,
  index = 0,
  variant = 'default',
  headingLevel = 'h3',
  delay
}) {
  const { t, localizePath } = useLanguage()
  const { unlock } = useAchievements()
  const Heading = headingLevel
  const to = localizePath(`/projects/${project.slug}`)
  const openProject = () => unlock('first-project-click')

  const variantClass =
    variant === 'lead'
      ? ' project-card--lead'
      : variant === 'featured'
        ? ' project-card--featured'
        : ''

  return (
    <Reveal
      as="article"
      className={`card project-card${variantClass}`}
      delay={delay ?? index * 70}
    >
      <Link
        to={to}
        className="project-media"
        onClick={openProject}
        aria-label={`${project.title} — ${t('projects.readCase')}`}
      >
        <ProjectVisual project={project} />
      </Link>

      <div className="project-card__body">
        <div className="project-card__top">
          <Heading>
            <Link to={to} onClick={openProject}>
              {project.title}
            </Link>
          </Heading>
          <span className="project-card__meta">
            {project.featured && (
              <span className="project-card__badge">
                {t('projects.featuredLabel')}
              </span>
            )}
            {project.year && (
              <span className="project-card__year">{project.year}</span>
            )}
          </span>
        </div>

        {project.role && <p className="project-card__role">{project.role}</p>}
        <p className="project-card__desc">{project.description}</p>
        {project.outcome && (
          <p className="project-card__outcome">{project.outcome}</p>
        )}

        <ul className="tags">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>

        <div className="project-card__links">
          <Link
            to={to}
            onClick={openProject}
            className="project-card__case"
          >
            {t('projects.readCase')} <Icon name="arrow-right" size={15} />
          </Link>
          {project.live && (
            <a href={project.live} target="_blank" rel="noreferrer">
              {t('common.playView')} <Icon name="external" size={15} />
            </a>
          )}
          {project.repo && (
            <a href={project.repo} target="_blank" rel="noreferrer">
              {t('common.source')} <Icon name="github" size={15} />
            </a>
          )}
        </div>
      </div>
    </Reveal>
  )
}
