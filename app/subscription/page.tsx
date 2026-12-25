import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Navigation from '@/components/Navigation'
import BottomNav from '@/components/BottomNav'
import SubscriptionClient from './SubscriptionClient'

export default async function SubscriptionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, full_name, created_at, member_id, plan_started_at')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/onboarding')

  const p = profile as Record<string, unknown>

  return (
    <div style={{ minHeight: '100vh', isolation: 'isolate', backgroundColor: '#a9d6f5' }}>
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', background: 'linear-gradient(180deg, #4d9fe8 0%, #a9d6f5 55%, #d4ecfb 100%)' }} />
      <style>{`
        .sub-main { padding: 5.5rem 1.5rem 5rem; }
        @media (max-width: 600px) { .sub-main { padding: 5rem 0.75rem 7rem; } }
      `}</style>
      <Navigation />
      <main className="sub-main" style={{ maxWidth: '680px', margin: '0 auto' }}>
        <SubscriptionClient
          plan={p.plan as string ?? 'free'}
          memberId={p.member_id as string ?? null}
          memberSince={p.created_at as string}
          planStartedAt={p.plan_started_at as string ?? null}
        />
      </main>
      <BottomNav />
    </div>
  )
}
