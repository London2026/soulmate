import Link from 'next/link'

export default function SuspendedPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#fafaf8', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ maxWidth: 480, textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⛔</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: '#131a2b', margin: '0 0 1rem' }}>
          Account Suspended
        </h1>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'rgba(19,26,43,0.65)', lineHeight: 1.75, margin: '0 0 2rem' }}>
          Your account has been temporarily suspended following a review of reported activity. If you believe this is a mistake, please contact our support team and we will look into it promptly.
        </p>
        <Link href="/support" style={{ display: 'inline-block', padding: '0.85rem 2rem', background: 'linear-gradient(135deg,#b3302b,#9c2722)', color: '#fafaf8', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', textDecoration: 'none', borderRadius: 4 }}>
          Contact Support →
        </Link>
      </div>
    </div>
  )
}
