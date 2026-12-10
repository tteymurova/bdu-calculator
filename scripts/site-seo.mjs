const name = 'BDU Semestr Hesablayıcı'
const description = 'Kollokvium, seminar və sərbəst iş qiymətlərini, fənnin saatını və qayıb sayını daxil edin. BDU üzrə semestr balınızı 50 bal üzərindən hesablayın.'
const crawlableRobots = 'User-agent: *\nDisallow:\n'

function canonicalUrl(value) {
  const url = URL.canParse(value ?? '') && new URL(value)
  if (!url || url.protocol !== 'https:' || url.href !== `${url.origin}/` || url.port) {
    throw new Error('An indexable build requires SITE_URL to be an HTTPS origin without credentials, a port, a path, a query or a fragment.')
  }
  return url
}

function meta(attribute, key, content) {
  return { tag: 'meta', attrs: { [attribute]: key, content }, injectTo: 'head' }
}

function structuredData(url) {
  const site = `${url}#website`
  const page = `${url}#webpage`
  const app = `${url}#calculator`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': site, url, name, inLanguage: 'az' },
      { '@type': 'WebPage', '@id': page, url, name, description, inLanguage: 'az', isPartOf: { '@id': site }, mainEntity: { '@id': app } },
      { '@type': 'WebApplication', '@id': app, url, name, description, inLanguage: 'az', applicationCategory: 'EducationalApplication', operatingSystem: 'Web' },
    ],
  }
}

export function siteSeo(env, build) {
  const indexable = build && env.SITE_INDEXABLE === 'true'
  const canonical = indexable ? canonicalUrl(env.SITE_URL) : null
  const verification = indexable ? env.GOOGLE_SITE_VERIFICATION?.trim() : ''
  if (verification && !/^[A-Za-z0-9_-]+$/.test(verification)) {
    throw new Error('GOOGLE_SITE_VERIFICATION must contain only the verification meta tag’s content value.')
  }

  const tags = [
    meta('name', 'description', description),
    meta('name', 'robots', indexable ? 'index, follow' : 'noindex, follow'),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:locale', 'az_AZ'),
    meta('property', 'og:site_name', name),
    meta('property', 'og:title', name),
    meta('property', 'og:description', description),
    meta('name', 'twitter:card', indexable ? 'summary_large_image' : 'summary'),
    meta('name', 'twitter:title', name),
    meta('name', 'twitter:description', description),
  ]

  if (canonical) {
    const url = canonical.href
    const image = new URL('social-card.jpg', canonical).href
    tags.push(
      { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
      meta('property', 'og:url', url),
      meta('property', 'og:image', image),
      meta('property', 'og:image:width', '1200'),
      meta('property', 'og:image:height', '630'),
      meta('property', 'og:image:alt', name),
      meta('name', 'twitter:image', image),
      meta('name', 'twitter:image:alt', name),
      { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(structuredData(url)), injectTo: 'head' },
    )
  }

  if (verification) tags.push(meta('name', 'google-site-verification', verification))

  return {
    name: 'bdu-site-seo',
    transformIndexHtml: () => tags,
    configureServer(server) {
      server.middlewares.use('/robots.txt', (_request, response) => {
        response.setHeader('Content-Type', 'text/plain; charset=utf-8')
        response.end(crawlableRobots)
      })
    },
    generateBundle() {
      const files = {
        'robots.txt': canonical
          ? `${crawlableRobots}\nSitemap: ${new URL('sitemap.xml', canonical).href}\n`
          : crawlableRobots,
        '_headers': `${indexable ? '' : '/*\n  X-Robots-Tag: noindex\n\n'}/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`,
      }
      if (canonical) {
        files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${canonical.href}</loc></url>\n</urlset>\n`
      }
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
  }
}
