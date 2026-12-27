/**
 * Landing theme: lightweight static CSS gradient background.
 * Avoids downloading a large full-screen photo on metered mobile data.
 */
export function SiteBackground() {
  return (
    <div
      className="fixed inset-0 -z-10 bg-[#0B0F14] bg-[radial-gradient(ellipse_at_top_left,rgba(0,245,195,0.10),transparent_50%),radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.12),transparent_50%),linear-gradient(180deg,#0B0F14_0%,#0E1420_50%,#0B0F14_100%)]"
      aria-hidden
    />
  )
}
