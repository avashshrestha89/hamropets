import Link from 'next/link'

// Hiring banner for the groomer vacancy. One image, three placements.
// placement: 'adopt' | 'home' | 'hiring-page' (used only for the UTM tag).
// On the hiring page itself pass href="#apply" so it scrolls to the form.
export default function GroomerBanner({ placement, href, priority = false, style }) {
  const target =
    href ||
    `/groomer-jobs?utm_source=hamropets&utm_medium=banner&utm_campaign=groomer_hiring&utm_content=${placement}`
  return (
    <Link
      href={target}
      aria-label="Now hiring pet groomers. Fixed salary plus percentage per pet groomed. Apply now."
      style={{ display: 'block', textDecoration: 'none', ...style }}
    >
      <div
        style={{
          borderRadius: 16,
          border: '3px solid #1A1A1A',
          boxShadow: '4px 4px 0px #1A1A1A',
          overflow: 'hidden',
          background: '#FFF8E7',
          lineHeight: 0,
        }}
      >
        <img
          src="/banners/groomer-hiring-1600.webp"
          srcSet="/banners/groomer-hiring-800.webp 800w, /banners/groomer-hiring-1600.webp 1600w"
          sizes="(max-width: 700px) 100vw, 1200px"
          width={1600}
          height={900}
          alt="Now hiring: pet groomers wanted for our new pet spa. Fixed salary plus percentage per pet groomed."
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />
      </div>
    </Link>
  )
}
