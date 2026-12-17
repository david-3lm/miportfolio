import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { projectMeta } from './src/data/projects.js'

function resolveSiteUrl(env) {
  const explicit = env.VITE_SITE_URL || process.env.VITE_SITE_URL
  if (explicit) return explicit.replace(/\/$/, '')

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  if (vercelHost) {
    return `https://${vercelHost.replace(/^https?:\/\//, '').replace(/\/$/, '')}`
  }

  return 'http://localhost:5173'
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function seoAssetsPlugin(siteUrl) {
  const basePaths = [
    '',
    'about',
    'projects',
    'contact',
    ...projectMeta.map((project) => `projects/${project.slug}`)
  ]

  const urls = []

  for (const base of basePaths) {
    const enPath = base ? `/${base}` : '/'
    const esPath = base ? `/es/${base}` : '/es'
    const alternates = [
      ['en', `${siteUrl}${enPath}`],
      ['es', `${siteUrl}${esPath}`],
      ['x-default', `${siteUrl}${enPath}`]
    ]

    for (const loc of [`${siteUrl}${enPath}`, `${siteUrl}${esPath}`]) {
      urls.push({ loc, alternates })
    }
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map(
    (url) => `  <url>
    <loc>${escapeXml(url.loc)}</loc>
${url.alternates
  .map(
    ([hreflang, href]) =>
      `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(href)}" />`
  )
  .join('\n')}
  </url>`
  )
  .join('\n')}
</urlset>
`

  const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`

  return {
    name: 'seo-assets',
    transformIndexHtml(html) {
      return html.replaceAll('%SITE_URL%', siteUrl)
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8')
          res.end(sitemap)
          return
        }
        if (req.url === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(robots)
          return
        }
        next()
      })
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: sitemap
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: robots
      })
    }
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = resolveSiteUrl(env)

  return {
    plugins: [react(), seoAssetsPlugin(siteUrl)],
    server: {
      proxy: {
        '/api': 'http://localhost:3000'
      }
    }
  }
})
