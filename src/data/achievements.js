export const achievementMeta = [
  { id: 'first-visit', icon: 'power' },
  { id: 'visit-home', icon: 'home' },
  { id: 'visit-about', icon: 'user' },
  { id: 'visit-projects', icon: 'gamepad' },
  { id: 'visit-contact', icon: 'mail' },
  { id: 'first-project-click', icon: 'target' }
]

export const pageAchievements = {
  '/': 'visit-home',
  '/about': 'visit-about',
  '/projects': 'visit-projects',
  '/contact': 'visit-contact'
}

export const achievementById = Object.fromEntries(
  achievementMeta.map((achievement) => [achievement.id, achievement])
)
