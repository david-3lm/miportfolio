import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import {
  AchievementComplete,
  AchievementPanel,
  AchievementToasts,
  AchievementTracker
} from './Achievements.jsx'
import { useLanguage } from '../i18n/index.jsx'
import useLanguageRewrite from '../hooks/useLanguageRewrite.js'
import useSeo from '../hooks/useSeo.js'

export default function Layout() {
  const { t } = useLanguage()
  useLanguageRewrite()
  useSeo()

  return (
    <>
      <a href="#main" className="skip-link">
        {t('common.skipToContent')}
      </a>
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <AchievementTracker />
      <AchievementToasts />
      <AchievementComplete />
      <AchievementPanel />
    </>
  )
}
