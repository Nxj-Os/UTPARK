export default function CarTopIcon({ size = 26, className = '' }) {
  const w = size
  const h = Math.round(size * 1.5)
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 24 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="3.2" y="2" width="17.6" height="32" rx="5.5" fill="currentColor" />
      <rect x="0.6" y="7.5" width="3" height="6" rx="1.4" fill="currentColor" />
      <rect x="20.4" y="7.5" width="3" height="6" rx="1.4" fill="currentColor" />
      <path d="M6.6 7.6 h10.8 a1.6 1.6 0 0 1 1.5 1.1 l0.9 3.4 a1.4 1.4 0 0 1-1.3 1.8 H5.5 a1.4 1.4 0 0 1-1.3-1.8 l0.9-3.4 a1.6 1.6 0 0 1 1.5-1.1 Z" fill="rgba(15,23,42,0.45)" />
      <rect x="5.4" y="20.4" width="13.2" height="6.2" rx="2.2" fill="rgba(15,23,42,0.45)" />
      <rect x="7.4" y="30.2" width="9.2" height="2.2" rx="1.1" fill="rgba(15,23,42,0.35)" />
      <rect x="7.4" y="4" width="9.2" height="1.8" rx="0.9" fill="rgba(15,23,42,0.3)" />
    </svg>
  )
}
