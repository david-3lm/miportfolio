import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import Prompt from '../components/Prompt.jsx'
import { useLanguage, useProfile, useProjects } from '../i18n/index.jsx'

const featuredOrder = ['diescend', 'ft-transcendence', 'ready-steadicam']

export default function Home() {
  const { t, localizePath } = useLanguage()
  const profile = useProfile()
  const projects = useProjects()

  const featured = projects
    .filter((project) => project.featured)
    .sort((a, b) => featuredOrder.indexOf(a.slug) - featuredOrder.indexOf(b.slug))
    .slice(0, 3)

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="terminal hero__terminal">
            <div className="terminal__bar">
              <span className="terminal__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="terminal__title">
                {profile.handle}@portfolio: ~/home
              </span>
            </div>

            <div className="terminal__body">
              <Prompt command="whoami" />
              <h1 className="hero__title">
                {profile.name}
                <span className="cursor" aria-hidden="true">
                  _
                </span>
              </h1>
              <p className="hero__role">{profile.role}</p>
              <p className="hero__lead">{profile.tagline}</p>

              <Prompt command="cat ./status" />
              <p className="hero__status">
                <span className="status-ok">[available]</span> {t('home.status')} ·{' '}
                {profile.location}
              </p>

              <div className="hero__actions">
                <Link to={localizePath('/projects')} className="button">
                  {t('home.viewProjects')}
                </Link>
                <Link
                  to={localizePath('/contact')}
                  className="button button--ghost"
                >
                  {t('home.contact')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__head">
            <div>
              <p className="eyebrow">{t('home.featuredEyebrow')}</p>
              <h2>{t('home.featuredTitle')}</h2>
            </div>
            <Link to={localizePath('/projects')} className="link-arrow">
              {t('home.allProjects')} <Icon name="arrow-right" size={16} />
            </Link>
          </div>

          <div className="projects-grid">
            {featured.map((project, index) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={index}
                delay={index * 90}
                variant={index === 0 ? 'lead' : 'featured'}
                headingLevel="h3"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--muted">
        <div className="container cta">
          <div>
            <p className="eyebrow">{t('home.nextEyebrow')}</p>
            <h2>{t('home.nextTitle')}</h2>
            <p>{t('home.nextText')}</p>
          </div>
          <Link to={localizePath('/contact')} className="button">
            {t('home.startConversation')}
          </Link>
        </div>
      </section>
    </>
  )
}
