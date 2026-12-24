'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Navigation from '@/components/Navigation'
import { selectPlan } from './actions'
import SkyWaves from '@/components/SkyWaves'

const c = {
  navy: '#d9eefb', navyMid: '#ffffff', cream: '#d9eefb',
  gold: '#9c2722', goldLight: '#9c2722', ivory: '#131a2b',
  ivoryDim: '#454c5e', sepia: '#565c6c', border: 'rgba(19,26,43,0.18)',
}

const plans = [
  {
    key: 'free',
    name: 'Free',
    price: '$0',
    period: '',
    billing: 'No credit card required',
    tagline: 'Try one month free',
    cta: 'Continue Free',
    highlighted: false,
    meetings: 2,
    features: [
      { text: 'Full profile with voice introduction', included: true },
      { text: 'Back-side photo upload (2 photos)', included: true },
      { text: 'Browse & discover all profiles', included: true },
      { text: '5 face photo reveals per month', included: true },
      { text: '5 profile likes per month', included: true },
      { text: '2 video meetings/month (mutual like required)', included: true },
    ],
  },
  {
    key: 'starter',
    name: 'Starter',
    price: '$6',
    period: '/month',
    billing: 'Billed $6 every month',
    tagline: 'Begin your journey',
    cta: 'Get Started',
    highlighted: false,
    meetings: 4,
    features: [
      { text: 'Full profile with voice introduction', included: true },
      { text: 'Back-side photo upload (2 photos)', included: true },
      { text: 'Browse & discover all profiles', included: true },
      { text: 'Reveal face photos (unlimited)', included: true },
      { text: 'See who revealed your photo', included: true },
      { text: '10 profile likes per month', included: true },
      { text: '4 video meetings/month (mutual like required)', included: true },
    ],
  },
  {
    key: 'standard',
    name: 'Standard',
    price: '$9',
    period: '/month',
    billing: 'Billed $9 every month',
    tagline: 'Most popular',
    cta: 'Start Standard',
    highlighted: true,
    meetings: 8,
    features: [
      { text: 'Full profile with voice introduction', included: true },
      { text: 'Back-side photo upload (2 photos)', included: true },
      { text: 'Browse & discover all profiles', included: true },
      { text: 'Reveal face photos (unlimited)', included: true },
      { text: 'See who revealed your photo', included: true },
      { text: '15 profile likes per month', included: true },
      { text: '8 video meetings/month (mutual like required)', included: true },
    ],
  },
]

function PlanCard({ plan, onSelect, pending, checkoutLoading }: {
  plan: typeof plans[0]
  onSelect: (key: string) => void
  pending: boolean
  checkoutLoading: boolean
}) {
  return (
    <div style={{ position: 'relative', background: c.navyMid, border: plan.highlighted ? `1px solid ${c.goldLight}` : `1px solid ${c.border}`, borderRadius: '12px', display: 'flex', flexDirection: 'column', boxShadow: plan.highlighted ? '0 0 40px rgba(19,26,43,0.12), 0 8px 32px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.4)' }}>

      {plan.highlighted && (
        <div style={{ position: 'absolute', top: '-14px', left: '50%', transform: 'translateX(-50%)', background: `linear-gradient(135deg, #b3302b, ${c.goldLight})`, color: c.navy, fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', padding: '0.25rem 1rem', borderRadius: '20px', whiteSpace: 'nowrap' }}>
          ✦ Most Popular
        </div>
      )}

      {/* Header */}
      <div style={{ padding: '1.75rem 1.5rem 1.25rem', borderBottom: `1px solid rgba(19,26,43,0.1)` }}>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none', color: plan.highlighted ? c.goldLight : c.ivoryDim, margin: '0 0 0.4rem' }}>{plan.tagline}</p>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 600, color: c.ivory, margin: '0 0 1rem' }}>{plan.name}</h2>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '0.2rem' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 700, color: plan.highlighted ? c.goldLight : c.ivory }}>{plan.price}</span>
          {plan.period && <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.ivoryDim }}>{plan.period}</span>}
        </div>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.ivoryDim, margin: '0 0 1rem', letterSpacing: '0.01em' }}>{plan.billing}</p>

        {plan.meetings > 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.65rem 0.9rem', background: 'rgba(19,26,43,0.06)', border: `1px solid ${c.border}`, borderRadius: '8px' }}>
            <span style={{ fontSize: '1.25rem' }}>🎥</span>
            <div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, color: c.ivory, margin: 0 }}>{plan.meetings} video meetings/month</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.ivoryDim, margin: 0 }}>included</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.65rem 0.9rem', background: 'rgba(86,92,108,0.08)', border: '1px solid rgba(86,92,108,0.2)', borderRadius: '8px' }}>
            <span style={{ fontSize: '1.25rem' }}>🔒</span>
            <div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, color: c.ivoryDim, margin: 0 }}>No video meetings</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.sepia, margin: 0 }}>upgrade to unlock</p>
            </div>
          </div>
        )}
      </div>

      {/* Features */}
      <ul style={{ padding: '1.25rem 1.5rem', flex: 1, margin: 0, listStyle: 'none' }}>
        {plan.features.map(f => (
          <li key={f.text} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', marginBottom: '0.65rem' }}>
            <span style={{ color: f.included ? c.goldLight : 'rgba(86,92,108,0.4)', fontSize: '0.8rem', flexShrink: 0, marginTop: '0.1rem' }}>
              {f.included ? '✓' : '✕'}
            </span>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', color: f.included ? c.ivory : c.sepia, lineHeight: 1.4, opacity: f.included ? 1 : 0.6 }}>
              {f.text}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <div style={{ padding: '0 1.5rem 1.75rem' }}>
        <button
          onClick={() => onSelect(plan.key)}
          disabled={pending}
          style={{ display: 'block', width: '100%', padding: '0.85rem', textAlign: 'center', borderRadius: '6px', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', cursor: pending ? 'default' : 'pointer', transition: 'all 0.2s', border: 'none', opacity: pending ? 0.7 : 1, ...(plan.highlighted ? { background: `linear-gradient(135deg, #b3302b, ${c.goldLight})`, color: c.navy, boxShadow: '0 4px 16px rgba(19,26,43,0.25)' } : plan.key === 'free' ? { background: 'transparent', border: `1px solid rgba(19,26,43,0.25)`, color: c.ivoryDim } : { border: `1px solid rgba(19,26,43,0.35)`, color: c.goldLight, background: 'transparent' }) }}>
          {pending ? 'Please wait…' : checkoutLoading && plan.key !== 'free' ? 'Redirecting…' : plan.cta}
        </button>
      </div>
    </div>
  )
}

export default function PricingPage() {
  const [pending, startTransition] = useTransition()
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const router = useRouter()

  function handleSelect(planKey: string) {
    setCheckoutError('')

    if (planKey === 'free') {
      startTransition(async () => {
        const result = await selectPlan('free')
        if (result?.error) setCheckoutError(result.error)
      })
      return
    }

    setCheckoutLoading(true)
    router.push(`/pricing/checkout?plan=${planKey}`)
  }

  const isBusy = pending || checkoutLoading

  return (
    <div style={{ minHeight: '100vh', background: c.navy, isolation: 'isolate' }}>
      <SkyWaves fixed />
      <style>{`
        .pricing-plans-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; margin-bottom: 1.25rem; }
        .pricing-trust-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
        .pricing-h1 { font-size: 2.6rem; }
        @media (max-width: 700px) {
          .pricing-plans-grid { grid-template-columns: 1fr; }
          .pricing-trust-grid { grid-template-columns: 1fr; }
          .pricing-h1 { font-size: 2rem !important; }
        }
        @media (max-width: 480px) {
          .pricing-h1 { font-size: 1.7rem !important; }
        }
      `}</style>
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(19,26,43,0.08) 0%, transparent 65%)' }} />
      <Navigation />

      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '7rem 1rem 5rem' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{ display: 'inline-block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none', padding: '0.3rem 1rem', background: 'rgba(19,26,43,0.08)', border: `1px solid ${c.border}`, color: c.goldLight, borderRadius: '20px', marginBottom: '1.25rem' }}>
            Simple, transparent pricing
          </span>
          <h1 className="pricing-h1" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: c.ivory, margin: '0 0 0.75rem', lineHeight: 1.2 }}>
            Choose your journey
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.1rem', fontStyle: 'normal', color: c.ivoryDim, maxWidth: '440px', margin: '0 auto 1.5rem' }}>
            Start free and upgrade anytime to unlock photo reveals and video meetings.
          </p>
          <div style={{ height: '1px', width: '80px', background: `linear-gradient(to right, transparent, ${c.goldLight}, transparent)`, margin: '0 auto' }} />
        </div>

        {/* Checkout error */}
        {checkoutError && (
          <div style={{ marginBottom: '1.25rem', padding: '0.75rem 1rem', background: 'rgba(185,28,28,0.08)', border: '1px solid rgba(185,28,28,0.25)', borderRadius: '8px', color: '#b91c1c', fontFamily: 'var(--font-body)', fontSize: '1rem', textAlign: 'center' }}>
            {checkoutError}
          </div>
        )}

        {/* 3 plan cards */}
        <div className="pricing-plans-grid">
          {plans.map(plan => (
            <PlanCard key={plan.key} plan={plan} onSelect={handleSelect} pending={isBusy} checkoutLoading={checkoutLoading} />
          ))}
        </div>

        {/* Extra meetings */}
        <div style={{ background: c.navyMid, border: `1px solid ${c.border}`, borderRadius: '12px', padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(19,26,43,0.08)', border: `1px solid ${c.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>➕</div>
            <div>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 600, color: c.ivory, margin: '0 0 0.2rem' }}>Need more meetings?</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', fontStyle: 'normal', color: c.ivoryDim, margin: 0 }}>Buy additional video meeting requests anytime on Starter or Standard.</p>
            </div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700, color: c.goldLight, margin: '0 0 0.1rem' }}>$3</p>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.ivoryDim, letterSpacing: '0.01em', textTransform: 'none' }}>per extra meeting</p>
          </div>
        </div>

        {/* Trust */}
        <div className="pricing-trust-grid" style={{ background: c.navyMid, border: `1px solid rgba(19,26,43,0.1)`, borderRadius: '12px', padding: '1.25rem 1.5rem' }}>
          {[
            { icon: '🔒', label: 'Privacy First', desc: 'Face photos hidden until mutual reveal' },
            { icon: '🎙️', label: 'Voice-Led', desc: 'Personality before appearance' },
            { icon: '↩️', label: 'Cancel Anytime', desc: 'No lock-in, no hidden fees' },
          ].map(t => (
            <div key={t.label} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
              <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>{t.icon}</span>
              <div>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', color: c.ivory, margin: '0 0 0.2rem' }}>{t.label}</p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontStyle: 'normal', color: c.ivoryDim, margin: 0 }}>{t.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p style={{ textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: '0.8rem', letterSpacing: '0.01em', color: 'rgba(69,76,94,0.35)', marginTop: '1.5rem' }}>
          Prices in USD · Monthly subscription · Cancel before next billing date
        </p>
      </main>
    </div>
  )
}
