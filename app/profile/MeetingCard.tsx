'use client'

import { useState } from 'react'
import { acceptMeeting, declineMeeting, cancelMeeting, rescheduleMeeting } from './actions'
import { maskName, firstNameOnly } from '@/lib/maskName'

interface Props {
  meeting: {
    id: string
    room_id: string
    other_name: string
    status: string
    created_at: string
    i_requested: boolean
    preferred_date?: string | null
    preferred_time?: string | null
    message?: string | null
  }
}

const c = { navy: '#fafaf8', gold: '#9c2722', goldLight: '#9c2722', sepia: '#565c6c', ivory: '#131a2b', ivoryDim: '#454c5e', border: 'rgba(19,26,43,0.18)' }

export default function MeetingCard({ meeting }: Props) {
  const [status, setStatus] = useState(meeting.status)
  const [loading, setLoading] = useState<'accept' | 'decline' | 'cancel' | 'reschedule' | null>(null)
  const [pDate, setPDate] = useState(meeting.preferred_date ?? '')
  const [pTime, setPTime] = useState(meeting.preferred_time ?? '')
  const [rescheduling, setRescheduling] = useState(false)
  const [newDate, setNewDate] = useState(meeting.preferred_date ?? '')
  const [newTime, setNewTime] = useState(meeting.preferred_time ?? '')
  const [actionError, setActionError] = useState('')

  const meetingUrl = `https://meet.jit.si/Banduraa-${meeting.room_id}`

  const dateStr = pDate
    ? new Date(pDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    : null

  const timeAgo = (() => {
    const diff = Date.now() - new Date(meeting.created_at).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  })()

  async function handleAccept() {
    setLoading('accept'); setActionError('')
    try {
      const result = await acceptMeeting(meeting.id)
      if (result.error) setActionError(result.error)
      else setStatus('accepted')
    } finally { setLoading(null) }
  }

  async function handleDecline() {
    setLoading('decline')
    try { await declineMeeting(meeting.id); setStatus('declined') }
    finally { setLoading(null) }
  }

  async function handleCancel() {
    setLoading('cancel')
    try { await cancelMeeting(meeting.id); setStatus('cancelled') }
    finally { setLoading(null) }
  }

  async function handleReschedule() {
    setLoading('reschedule'); setActionError('')
    try {
      const result = await rescheduleMeeting(meeting.id, newDate, newTime)
      if (result.error) {
        setActionError(result.error)
      } else {
        setPDate(newDate)
        setPTime(newTime)
        setRescheduling(false)
      }
    } finally { setLoading(null) }
  }

  const statusColor = status === 'accepted' ? '#15803d' : status === 'declined' ? '#b91c1c' : c.goldLight

  return (
    <div style={{ background: '#ffffff', border: `1px solid ${c.border}`, borderRadius: '10px', padding: '1.1rem 1.25rem', marginBottom: '0.75rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <div>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 600, color: c.ivory, margin: '0 0 0.15rem' }}>
            {meeting.i_requested ? `You invited ` : `Invited by `}
            <span style={{ fontStyle: 'normal' }}>{maskName(meeting.other_name)}</span>
          </p>
          {dateStr && (
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.goldLight, margin: '0 0 0.15rem', letterSpacing: '0.01em' }}>
              📅 {dateStr}{pTime ? ` at ${pTime}` : ''}
            </p>
          )}
          {meeting.message && (
            <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '0.9rem', color: c.ivoryDim, margin: '0.15rem 0 0' }}>
              &ldquo;{meeting.message}&rdquo;
            </p>
          )}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', color: statusColor }}>
            {status}
          </span>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.sepia, margin: '0.15rem 0 0' }}>{timeAgo}</p>
        </div>
      </div>

      {actionError && (
        <p style={{ color: '#b91c1c', fontSize: '0.78rem', fontFamily: 'var(--font-body)', margin: '0 0 0.6rem' }}>{actionError}</p>
      )}

      {/* Actions */}
      {status === 'pending' && !meeting.i_requested && (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
          <button onClick={handleAccept} disabled={!!loading}
            style={{ flex: 1, padding: '0.6rem', background: `linear-gradient(135deg, #b3302b, ${c.goldLight})`, color: c.navy, border: 'none', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
            {loading === 'accept' ? 'Accepting…' : '✓ Accept'}
          </button>
          <button onClick={handleDecline} disabled={!!loading}
            style={{ flex: 1, padding: '0.6rem', background: 'transparent', border: '1px solid rgba(185,28,28,0.3)', color: '#b91c1c', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
            {loading === 'decline' ? 'Declining…' : '✕ Decline'}
          </button>
        </div>
      )}

      {status === 'pending' && meeting.i_requested && (
        <div style={{ marginTop: '0.75rem' }}>
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '0.9rem', color: c.ivoryDim, margin: '0 0 0.6rem', textAlign: 'center' }}>
            Awaiting response from {firstNameOnly(meeting.other_name)}…
          </p>
          <button onClick={handleCancel} disabled={!!loading}
            style={{ width: '100%', padding: '0.55rem', background: 'transparent', border: '1px solid rgba(185,28,28,0.25)', color: '#b91c1c', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
            {loading === 'cancel' ? 'Cancelling…' : 'Withdraw Request'}
          </button>
        </div>
      )}

      {status === 'accepted' && (
        <>
          <a href={meetingUrl} target="_blank" rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.75rem', padding: '0.65rem', background: `linear-gradient(135deg, #b3302b, ${c.goldLight})`, color: c.navy, fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', textDecoration: 'none', borderRadius: '4px', boxShadow: '0 4px 16px rgba(19,26,43,0.25)' }}>
            🎥 Join Video Meeting
          </a>
          <button onClick={handleCancel} disabled={!!loading}
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.5rem', background: 'transparent', border: '1px solid rgba(185,28,28,0.25)', color: '#b91c1c', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
            {loading === 'cancel' ? 'Cancelling…' : 'Cancel Meeting'}
          </button>
        </>
      )}

      {(status === 'pending' || status === 'accepted') && (
        <div style={{ marginTop: '0.6rem' }}>
          {!rescheduling ? (
            <button onClick={() => setRescheduling(true)}
              style={{ background: 'none', border: 'none', color: c.goldLight, fontFamily: 'var(--font-body)', fontSize: '0.8rem', letterSpacing: '0.01em', textTransform: 'none', cursor: 'pointer', padding: 0 }}>
              🕐 Change time
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)}
                  style={{ flex: 1, padding: '0.4rem', borderRadius: '4px', border: `1px solid ${c.border}`, background: 'rgba(19,26,43,0.05)', color: c.ivory, fontFamily: 'var(--font-body)', fontSize: '0.8rem', colorScheme: 'dark' }} />
                <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)}
                  style={{ flex: 1, padding: '0.4rem', borderRadius: '4px', border: `1px solid ${c.border}`, background: 'rgba(19,26,43,0.05)', color: c.ivory, fontFamily: 'var(--font-body)', fontSize: '0.8rem', colorScheme: 'dark' }} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={handleReschedule} disabled={!!loading || !newDate || !newTime}
                  style={{ flex: 1, padding: '0.5rem', background: c.goldLight, color: c.navy, border: 'none', borderRadius: '4px', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1 }}>
                  {loading === 'reschedule' ? 'Saving…' : 'Save New Time'}
                </button>
                <button onClick={() => setRescheduling(false)} disabled={!!loading}
                  style={{ flex: 1, padding: '0.5rem', background: 'transparent', border: `1px solid ${c.border}`, color: c.ivoryDim, borderRadius: '4px', fontFamily: 'var(--font-body)', fontSize: '0.8rem', letterSpacing: '0.01em', textTransform: 'none', cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {status === 'declined' && (
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '0.9rem', color: '#b91c1c', margin: '0.5rem 0 0', textAlign: 'center' }}>
          This meeting was declined.
        </p>
      )}

      {status === 'cancelled' && (
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '0.9rem', color: c.ivoryDim, margin: '0.5rem 0 0', textAlign: 'center' }}>
          This meeting request was withdrawn.
        </p>
      )}
    </div>
  )
}
