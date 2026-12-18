import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

const SITE_URL = 'https://www.hamropets.com'

export async function getServerSideProps({ res }) {
  const { data } = await supabase
    .from('vet_listings')
    .select('slug, updated_at')
    .eq('status', 'approved')
    .not('slug', 'is', null)

  const urls = (data || [])
    .map((r) => `  <url>\n    <loc>${SITE_URL}/vets/${r.slug}</loc>\n    <lastmod>${new Date(r.updated_at || Date.now()).toISOString().slice(0, 10)}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`)
    .join('\n')

  res.setHeader('Content-Type', 'application/xml')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate')
  res.write(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
  res.end()
  return { props: {} }
}

export default function SitemapBusinesses() {
  return null
}
