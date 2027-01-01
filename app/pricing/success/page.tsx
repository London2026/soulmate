import Link from 'next/link'
import Navigation from '@/components/Navigation'
import { createClient } from '@/lib/supabase/server'

const c = {
  navy: '#d9eefb', navyMid: '#ffffff', ivory: '#131a2b',
  ivoryDim: '#454c5e', gold: '#9c2722', goldLight: '#9c2722',
  border: 'rgba(19,26,43,0.18)',
}

export default async function PaymentSuccessPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let onboardingComplete = false
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarding_complete')
      .eq('id', user.id)
      .maybeSingle()
    onboardingComplete = profile?.onboarding_complete ?? false
  }

  const cta = onboardingComplete
    ? { href: '/discover', label: 'Start Discovering →' }
    : { href: '/onboarding', label: 'Create Your Profile & Start Discovering →' }

  return (
    <div style={{ minHeight: '100vh', background: c.navy }}>
      <style>{`
        .success-cta { display: inline-block; padding: 1rem 3rem; }
        @media (max-width: 480px) {
          .success-cta { width: 100%; box-sizing: border-box; padding: 1rem 1.25rem; white-space: normal; line-height: 1.4; }
        }
      `}</style>
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(19,26,43,0.08) 0%, transparent 65%)' }} />
      <Navigation />

      <main style={{ maxWidth: '520px', margin: '0 auto', padding: '8rem 1.5rem 4rem', textAlign: 'center' }}>

        {/* Logo */}
        <img src="/banduraa-logo-white.png" alt="Banduraa" style={{ width: '160px', height: '160px', objectFit: 'contain', borderRadius: '16px', boxShadow: '0 8px 40px rgba(0,0,0,0.4)', margin: '0 auto 2rem', display: 'block' }} />

        {/* Heading */}
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.6rem', fontWeight: 600, color: c.ivory, margin: '0 0 0.75rem' }}>
          Welcome to Banduraa
        </h1>
        <div style={{ height: '1px', width: '60px', background: `linear-gradient(to right, transparent, ${c.goldLight}, transparent)`, margin: '0 auto 1.5rem' }} />
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '1.25rem', color: c.ivoryDim, margin: '0 0 2.25rem', lineHeight: 1.75 }}>
          Your subscription is active. You now have full access to photo reveals and video meeting requests. Your journey to finding your forever begins now.
        </p>

        {/* What's unlocked */}
        <div style={{ background: c.navyMid, border: `1px solid ${c.border}`, borderRadius: '12px', padding: '1.5rem 1.75rem', marginBottom: '2.25rem', textAlign: 'left' }}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', color: c.goldLight, margin: '0 0 1rem' }}>
            ✦ Now unlocked for you
          </p>
          {[
            '✓  Reveal face photos of members you like',
            '✓  See who has revealed your photo',
            '✓  Request video meetings with preferred date & time',
            '✓  Unlimited profile discovery',
          ].map(item => (
            <p key={item} style={{ fontFamily: 'var(--font-body)', fontSize: '1.15rem', color: c.ivory, margin: '0 0 0.65rem', lineHeight: 1.55 }}>
              {item}
            </p>
          ))}
        </div>

        {/* CTA */}
        <Link href={cta.href} className="success-cta"
          style={{ background: `linear-gradient(135deg, #b3302b, ${c.goldLight})`, color: c.navy, fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', borderRadius: '6px', textDecoration: 'none', boxShadow: '0 4px 20px rgba(19,26,43,0.3)', whiteSpace: 'nowrap' }}>
          {cta.label}
        </Link>

        <p style={{ marginTop: '1.25rem', fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'rgba(69,76,94,0.4)', letterSpacing: '0.01em' }}>
          Monthly subscription · Cancel anytime before next billing date
        </p>
      </main>
    </div>
  )
}
