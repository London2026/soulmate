'use client'

import { useState } from 'react'
import { requestVideoMeeting } from './actions'
import { maskName } from '@/lib/maskName'

export interface Viewer {
  id: string
  full_name: string
  age: number
  city: string
  religion: string
  thumbnail_url: string | null
  meeting_room_id: string | null
  revealed_at: string
}

const c = { navy: '#fafaf8', navyMid: '#ffffff', gold: '#9c2722', goldLight: '#9c2722', sepia: '#565c6c', ivory: '#131a2b', ivoryDim: '#454c5e', border: 'rgba(19,26,43,0.18)' }

export default function RevealedByCard({ viewer }: { viewer: Viewer }) {
  const [roomId, setRoomId] = useState<string | null>(viewer.meeting_room_id)
  const [requesting, setRequesting] = useState(false)
  const [error, setError] = useState('')

  async function handleRequest() {
    setRequesting(true)
    setError('')
    try {
      const result = await requestVideoMeeting(viewer.id, '', '', "I'd love to connect with you!")
      if (result.error) setError(result.error)
      else setRoomId('pending')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setRequesting(false)
    }
  }

  const meetingUrl = roomId && roomId !== 'pending' ? `https://meet.jit.si/Banduraa-${roomId}` : null

  return (
    <div style={{ background: '#ffffff', border: `1px solid ${c.border}`, borderRadius: '10px', overflow: 'hidden' }}>
      {/* Thumbnail */}
      <div style={{ aspectRatio: '4/3', backgroundColor: c.navyMid, position: 'relative', overflow: 'hidden' }}>
        {viewer.thumbnail_url ? (
          <img src={viewer.thumbnail_url} alt={viewer.full_name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: c.goldLight }}>
            👤
          </div>
        )}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0.6rem 0.75rem', background: 'linear-gradient(to top, rgba(250,250,248,0.95), transparent)' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 600, color: c.ivory, margin: '0 0 0.1rem' }}>
            {maskName(viewer.full_name)}
          </p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: c.ivoryDim, margin: 0 }}>
            {viewer.age} · {viewer.city}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '0.75rem' }}>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', padding: '0.2rem 0.5rem', background: 'rgba(19,26,43,0.08)', border: `1px solid rgba(19,26,43,0.18)`, borderRadius: '20px', color: c.goldLight, display: 'inline-block', marginBottom: '0.6rem' }}>
          {viewer.religion}
        </span>

        {error && <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: '#b91c1c', marginBottom: '0.4rem' }}>{error}</p>}

        {roomId === 'pending' ? (
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '0.85rem', color: c.ivoryDim, textAlign: 'center', margin: 0 }}>
            Request sent — awaiting confirmation
          </p>
        ) : meetingUrl ? (
          <a href={meetingUrl} target="_blank" rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', padding: '0.5rem', background: `linear-gradient(135deg, #b3302b, ${c.goldLight})`, color: c.navy, fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', textDecoration: 'none', borderRadius: '4px' }}>
            🎥 Join Meeting
          </a>
        ) : (
          <button onClick={handleRequest} disabled={requesting}
            style={{ width: '100%', padding: '0.5rem', background: 'transparent', border: `1px solid rgba(19,26,43,0.3)`, color: c.goldLight, fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none', cursor: requesting ? 'default' : 'pointer', borderRadius: '4px', opacity: requesting ? 0.6 : 1 }}>
            {requesting ? 'Requesting…' : '📹 Request Meeting'}
          </button>
        )}
      </div>
    </div>
  )
}
