import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon.jsx'
import Prompt from '../components/Prompt.jsx'
import ProjectVisual from '../components/ProjectVisual.jsx'
import Reveal from '../components/Reveal.jsx'
import { useAchievements } from '../achievements/index.jsx'
import { useLanguage, useProjects } from '../i18n/index.jsx'

export default function ProjectDetail() {
  const { slug } = useParams()
  const { t, localizePath } = useLanguage()
  const projects = useProjects()
  const { unlock } = useAchievements()

  const index = projects.findIndex((project) => project.slug === slug)
  const project = index >= 0 ? projects[index] : null
  const next =
    index >= 0 ? projects[(index + 1) % projects.length] : null

  useEffect(() => {
    if (project) unlock('first-project-click')
  }, [project, unlock])

  if (!project) {
    return (
      <section className="section">
        <div className="container not-found">
          <Prompt command="cat ./projects/missing.md" />
          <h1>{t('projects.projectNotFoundTitle')}</h1>
          <p className="page-head__lead">{t('projects.projectNotFoundLead')}</p>
          <Link to={localizePath('/projects')} className="button">
            {t('projects.backToProjects')}
          </Link>
        </div>
      </section>
    )
  }

  const hasLinks = Boolean(project.live || project.repo)

  return (
    <section className="section">
      <div className="container">
        <Prompt command={`cat ./projects/${project.slug}.md`} />

        <div className="case__head">
          <div>
            <p className="eyebrow">{t('projects.caseStudy')}</p>
            <h1>{project.title}</h1>
            <p className="page-head__lead">{project.description}</p>
          </div>
          <Link to={localizePath('/projects')} className="link-arrow">
            {t('projects.backToProjects')}
          </Link>
        </div>

        <div className="case-grid">
          <div className="case-media">
            <ProjectVisual project={project} large />
          </div>

          <aside className="card about-facts case-facts">
            <h2>{t('projects.factsTitle')}</h2>
            <dl>
              <div>
                <dt>{t('projects.roleLabel')}</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>{t('projects.typeLabel')}</dt>
                <dd>{t(`projects.categories.${project.category}`)}</dd>
              </div>
              {project.year && (
                <div>
                  <dt>{t('projects.contextLabel')}</dt>
                  <dd>{project.year}</dd>
                </div>
              )}
              <div>
                <dt>{t('projects.stackLabel')}</dt>
                <dd>{project.tags.join(' · ')}</dd>
              </div>
            </dl>
            {hasLinks && (
              <div className="case-facts__links">
                {project.live && (
                  <a
                    className="button button--sm"
                    href={project.live}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t('common.playView')}{' '}
                    <Icon name="external" size={14} />
                  </a>
                )}
                {project.repo && (
                  <a
                    className="button button--sm button--ghost"
                    href={project.repo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t('common.source')}{' '}
                    <Icon name="github" size={14} />
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>

        {project.challenge && (
          <section className="case-section">
            <h2 className="case-heading">{t('projects.challengeTitle')}</h2>
            <p className="case-text">{project.challenge}</p>
          </section>
        )}

        {project.decisions?.length > 0 && (
          <section className="case-section">
            <h2 className="case-heading">{t('projects.decisionsTitle')}</h2>
            <ol className="decisions">
              {project.decisions.map((decision, decisionIndex) => (
                <Reveal
                  as="li"
                  key={decision.title}
                  className="card decision"
                  delay={decisionIndex * 90}
                >
                  <span className="decision__index" aria-hidden="true">
                    {String(decisionIndex + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3>{decision.title}</h3>
                    <p>{decision.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </section>
        )}

        {project.outcome && (
          <section className="case-section">
            <div className="card outcome-card">
              <h2 className="case-heading">{t('projects.outcomeTitle')}</h2>
              <p>{project.outcome}</p>
            </div>
          </section>
        )}

        {next && next.slug !== project.slug && (
          <nav className="case-next" aria-label={t('projects.nextProject')}>
            <Link
              to={localizePath(`/projects/${next.slug}`)}
              className="card case-next__link"
            >
              <div>
                <p className="eyebrow">{t('projects.nextProject')}</p>
                <strong>{next.title}</strong>
                {next.role && <span>{next.role}</span>}
              </div>
              <Icon name="arrow-right" size={20} />
            </Link>
          </nav>
        )}
      </div>
    </section>
  )
}
