'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import SkyWaves from '@/components/SkyWaves'
import Flamingo from '@/components/Flamingo'
import WeddingRings from '@/components/WeddingRings'

const c = {
  cream: '#fafaf8', navy: '#131a2b', navyMid: '#1d2740',
  burgundy: '#9c2722', gold: '#8b6914', goldLight: '#e8b04a',
  sepia: '#565c6c', border: 'rgba(19,26,43,0.15)', rose: '#b3302b',
}

const STYLE = `
  .auth-page { min-height:100dvh; background:#d9eefb; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:2rem 1rem; box-sizing:border-box; position:relative; }
  .auth-page { overflow:hidden; }
  .auth-logo, .auth-card, .auth-footer, .auth-link-row { position:relative; z-index:1; }
  .auth-home-btn { position:fixed; top:1rem; left:1rem; display:flex; align-items:center; gap:0.4rem; font-family:var(--font-body); font-size:0.8rem; font-weight:600; letter-spacing:0.01em; text-transform:none; color:#565c6c; text-decoration:none; padding:0.5rem 0.85rem; border:1px solid rgba(19,26,43,0.15); border-radius:6px; background:rgba(250,250,248,0.9); backdrop-filter:blur(8px); transition:color 0.2s,border-color 0.2s; z-index:10; }
  .auth-home-btn:hover { color:#9c2722; border-color:rgba(19,26,43,0.3); }
  .auth-logo { width:150px; height:150px; object-fit:contain; border-radius:12px; box-shadow:0 6px 30px rgba(19,26,43,0.13); display:block; margin:0 auto 1.5rem; }
  .auth-card { width:100%; max-width:420px; background:#fff; border-radius:10px; box-shadow:0 16px 60px rgba(19,26,43,0.12); border:1px solid rgba(19,26,43,0.15); overflow:hidden; }
  .auth-card-head { padding:1.8rem 2rem 1.4rem; border-bottom:1px solid rgba(19,26,43,0.15); text-align:center; background:#fafaf8; }
  .auth-card-body { padding:1.75rem 2rem; }
  .auth-lbl { display:block; font-family:var(--font-body); font-size:0.8rem; font-weight:600; letter-spacing:0.01em; text-transform:none; color:#353d52; margin-bottom:0.45rem; }
  .auth-inp { width:100%; padding:0.8rem 0.9rem; border:1px solid rgba(19,26,43,0.18); background:rgba(250,250,248,0.4); color:#131a2b; font-size:1rem; font-family:var(--font-body); outline:none; border-radius:4px; box-sizing:border-box; transition:border-color 0.2s; }
  .auth-code-inp { font-size:2rem; text-align:center; letter-spacing:0.01em; font-family:"Courier New",monospace; font-weight:700; padding:0.9rem; }
  .auth-btn { width:100%; padding:0.9rem; border:none; border-radius:4px; font-family:var(--font-body); font-size:0.8rem; font-weight:600; letter-spacing:0.01em; text-transform:none; cursor:pointer; transition:background 0.2s; }
  .auth-footer { margin-top:1rem; font-family:var(--font-body); font-size:0.8rem; letter-spacing:0.01em; color:#565c6c; text-align:center; }
  .auth-link-row { text-align:center; margin-top:1.25rem; }
  .auth-link-row p { font-family:var(--font-body); font-size:1rem; color:#565c6c; margin:0; }
  .auth-sub-btns { text-align:center; margin-top:1.25rem; display:flex; flex-direction:column; gap:0.5rem; }
  .auth-sub-btn { font-family:var(--font-body); font-size:0.8rem; letter-spacing:0.01em; background:none; border:none; cursor:pointer; text-decoration:underline; padding:0.25rem 0; }
  @media (max-width:600px) {
    .auth-page { justify-content:flex-start; padding-top:1.25rem; padding-bottom:1.5rem; }
    .auth-logo { width:100px !important; height:100px !important; margin-bottom:1rem; }
    .auth-card-head { padding:1.25rem 1rem 1rem !important; }
    .auth-card-body { padding:1.25rem 1rem !important; }
    .auth-card-head h2 { font-size:1.4rem !important; }
    .auth-code-inp { font-size:1.6rem !important; letter-spacing:0.01em !important; }
    .auth-btn { font-size:0.8rem !important; padding:0.85rem !important; }
    .auth-sub-btn { font-size:0.8rem !important; padding:0.4rem 0 !important; }
  }
`

function hasFirstAndLastName(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean)
  return parts.length >= 2 && parts.every(part => /[a-zA-Z]/.test(part))
}

function calculateAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth)
  const today = new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age--
  return age
}

function SignupForm() {
  const [step, setStep] = useState<'details' | 'code'>('details')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [dob, setDob] = useState('')
  const [ageConfirmed, setAgeConfirmed] = useState(false)
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()
  const refCode = searchParams.get('ref')?.trim().toUpperCase() ?? ''

  async function sendCode(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('Please enter your name.'); return }
    if (!hasFirstAndLastName(name)) { setError('Please enter both your first and last name.'); return }
    if (!email.trim()) { setError('Please enter your email address.'); return }
    if (!dob) { setError('Please enter your date of birth.'); return }
    if (calculateAge(dob) < 18) { setError('You must be at least 18 years old to create a Banduraa account.'); return }
    if (!ageConfirmed) { setError('Please confirm you are 18 or older and agree to the Terms & Privacy Policy.'); return }
    setLoading(true); setError('')
    const supabase = createClient()
    const metadata: Record<string, string> = { full_name: name.trim(), date_of_birth: dob }
    if (refCode) metadata.referral_code = refCode
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, data: metadata },
    })
    setLoading(false)
    if (error) { setError(error.message); return }
    setStep('code')
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault()
    if (code.length !== 8) { setError('Please enter the full 8-digit code.'); return }
    setLoading(true); setError('')
    const supabase = createClient()
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim(), token: code, type: 'email',
    })
    if (error) { setLoading(false); setError('Invalid or expired code. Please check your email and try again.'); return }
    if (data.user) {
      await supabase.auth.updateUser({ data: { full_name: name.trim() } })
      router.push('/auth/redirect')
    }
  }

  const errBox = error ? (
    <div style={{ background: 'rgba(179,48,43,0.07)', border: '1px solid rgba(179,48,43,0.2)', borderRadius: '4px', padding: '0.65rem 0.9rem', marginBottom: '1rem', color: c.rose, fontSize: '0.9rem', fontFamily: 'var(--font-body)', textAlign: 'center' }}>
      {error}
    </div>
  ) : null

  if (step === 'code') {
    return (
      <div className="auth-page">
      <SkyWaves />
      <WeddingRings />
      <Flamingo />
        <Link href="/" className="auth-home-btn">← Home</Link>
        <style>{STYLE}</style>
        <img src="/banduraa-logo.png" alt="Banduraa" className="auth-logo" />
        <div className="auth-card">
          <div className="auth-card-head">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 600, color: c.navy, margin: '0 0 0.2rem' }}>Enter your code</h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', fontStyle: 'normal', color: c.sepia, margin: 0 }}>
              We sent an 8-digit code to <strong style={{ color: c.navy, fontStyle: 'normal' }}>{email}</strong>
            </p>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.gold, fontWeight: 600, marginTop: '0.6rem' }}>
              Don&apos;t see it? Please check your spam or junk folder.
            </p>
          </div>
          <div className="auth-card-body">
            <form onSubmit={verifyCode}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="auth-lbl">Verification Code</label>
                <input type="text" inputMode="numeric" maxLength={8} value={code} autoFocus
                  onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 8)); setError('') }}
                  placeholder="00000000"
                  className="auth-inp auth-code-inp"
                  onFocus={e => (e.target.style.borderColor = '#9c2722')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(19,26,43,0.18)')} />
              </div>
              {errBox}
              <button type="submit" disabled={loading || code.length !== 8} className="auth-btn"
                style={{ background: (loading || code.length !== 8) ? c.navyMid : c.navy, color: c.goldLight, cursor: (loading || code.length !== 8) ? 'default' : 'pointer' }}>
                {loading ? 'Verifying…' : 'Verify & Continue →'}
              </button>
            </form>
            <div className="auth-sub-btns">
              <button className="auth-sub-btn" style={{ color: c.burgundy }} onClick={async () => {
                setError(''); setCode('')
                const supabase = createClient()
                await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, data: { full_name: name.trim() } } })
                setError('A new code has been sent to your email.')
              }}>Resend code</button>
              <button className="auth-sub-btn" style={{ color: c.sepia }}
                onClick={() => { setStep('details'); setCode(''); setError('') }}>
                ← Go back
              </button>
            </div>
          </div>
        </div>
        <p className="auth-footer">Check your spam folder if you don&apos;t see the email</p>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <SkyWaves />
      <WeddingRings />
      <Flamingo />
      <style>{STYLE}</style>
      <Link href="/" className="auth-home-btn">← Home</Link>
      <img src="/banduraa-logo.png" alt="Banduraa" className="auth-logo" />
      <div className="auth-card">
        <div className="auth-card-head">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 600, color: c.navy, margin: '0 0 0.2rem' }}>Begin Your Journey</h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: c.sepia, margin: 0, fontStyle: 'normal' }}>Create your profile in minutes</p>
        </div>
        <div className="auth-card-body">
          <form onSubmit={sendCode}>
            <div style={{ marginBottom: '1.1rem' }}>
              <label className="auth-lbl">Your Name</label>
              <input type="text" value={name} required placeholder="First and last name" autoFocus
                onChange={e => { setName(e.target.value); setError('') }}
                className="auth-inp"
                onFocus={e => (e.target.style.borderColor = '#9c2722')}
                onBlur={e => (e.target.style.borderColor = 'rgba(19,26,43,0.18)')} />
            </div>
            <div style={{ marginBottom: '1.1rem' }}>
              <label className="auth-lbl">Email Address</label>
              <input type="email" value={email} required placeholder="you@example.com"
                onChange={e => { setEmail(e.target.value); setError('') }}
                className="auth-inp"
                onFocus={e => (e.target.style.borderColor = '#9c2722')}
                onBlur={e => (e.target.style.borderColor = 'rgba(19,26,43,0.18)')} />
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="auth-lbl">Date of Birth</label>
              <input type="date" value={dob} required
                onChange={e => { setDob(e.target.value); setError('') }}
                className="auth-inp"
                onFocus={e => (e.target.style.borderColor = '#9c2722')}
                onBlur={e => (e.target.style.borderColor = 'rgba(19,26,43,0.18)')} />
            </div>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', marginBottom: '1.25rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={ageConfirmed}
                onChange={e => { setAgeConfirmed(e.target.checked); setError('') }}
                style={{ marginTop: '0.2rem', width: '16px', height: '16px', flexShrink: 0, accentColor: c.navy }} />
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.92rem', color: c.sepia, lineHeight: 1.5 }}>
                I confirm I am 18 years of age or older and agree to Banduraa&apos;s{' '}
                <Link href="/terms" style={{ color: c.burgundy }}>Terms of Service</Link> and{' '}
                <Link href="/privacy" style={{ color: c.burgundy }}>Privacy Policy</Link>.
              </span>
            </label>
            {errBox}
            <button type="submit" disabled={loading} className="auth-btn"
              style={{ background: loading ? c.navyMid : c.navy, color: c.goldLight, cursor: loading ? 'default' : 'pointer' }}>
              {loading ? 'Sending…' : 'Send Verification Code →'}
            </button>
          </form>
          <div className="auth-link-row">
            <p>Already have an account?{' '}
              <Link href="/login" style={{ color: c.burgundy, fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
            </p>
          </div>
        </div>
      </div>
      <p className="auth-footer">By continuing you agree to our Terms &amp; Privacy Policy</p>
    </div>
  )
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  )
}
