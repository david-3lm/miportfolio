import { useMemo, useState } from 'react'
import ProjectCard from '../components/ProjectCard.jsx'
import Prompt from '../components/Prompt.jsx'
import { useLanguage, useProjects } from '../i18n/index.jsx'

const categories = [
  { value: 'all', key: 'projects.categories.all' },
  { value: 'game', key: 'projects.categories.game' },
  { value: 'software', key: 'projects.categories.software' }
]

const featuredOrder = ['diescend', 'ft-transcendence', 'ready-steadicam']

function featuredRank(project) {
  if (!project.featured) return featuredOrder.length
  const index = featuredOrder.indexOf(project.slug)
  return index === -1 ? featuredOrder.length - 1 : index
}

export default function Projects() {
  const [category, setCategory] = useState('all')
  const [activeTag, setActiveTag] = useState('all')
  const { t } = useLanguage()
  const projects = useProjects()

  const byCategory = useMemo(
    () =>
      category === 'all'
        ? projects
        : projects.filter((project) => project.category === category),
    [category, projects]
  )

  const tags = useMemo(
    () => ['all', ...new Set(byCategory.flatMap((project) => project.tags))],
    [byCategory]
  )

  const visible = useMemo(
    () =>
      activeTag === 'all'
        ? byCategory
        : byCategory.filter((project) => project.tags.includes(activeTag)),
    [byCategory, activeTag]
  )

  const ordered = useMemo(
    () => [...visible].sort((a, b) => featuredRank(a) - featuredRank(b)),
    [visible]
  )

  function selectCategory(value) {
    setCategory(value)
    setActiveTag('all')
  }

  return (
    <section className="section">
      <div className="container">
        <header className="page-head">
          <Prompt command="ls ./projects" />
          <h1>{t('projects.title')}</h1>
          <p className="page-head__lead">{t('projects.lead')}</p>
        </header>

        <div
          className="filters"
          role="group"
          aria-label={t('projects.filterByType')}
        >
          {categories.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`filter${category === item.value ? ' filter--active' : ''}`}
              aria-pressed={category === item.value}
              onClick={() => selectCategory(item.value)}
            >
              {t(item.key)}
            </button>
          ))}
        </div>

        {category !== 'all' && (
          <div
            className="filters"
            role="group"
            aria-label={t('projects.filterByTag')}
          >
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`filter${activeTag === tag ? ' filter--active' : ''}`}
                aria-pressed={activeTag === tag}
                onClick={() => setActiveTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        <div className="projects-grid" key={`${category}:${activeTag}`}>
          {ordered.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index}
              delay={index * 60}
              headingLevel="h2"
              variant={
                project.featured
                  ? index === 0
                    ? 'lead'
                    : 'featured'
                  : 'default'
              }
            />
          ))}
        </div>

        {visible.length === 0 && (
          <p className="empty">{t('projects.empty')}</p>
        )}
      </div>
    </section>
  )
}
