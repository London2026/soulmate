const c = { navy: '#131a2b', gold: '#9c2722', sepia: '#565c6c', textMid: '#353d52' }
const label = { display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none' as const, color: c.textMid, marginBottom: '0.5rem' }
const inp = { width: '100%', padding: '0.85rem 1rem', border: '1px solid rgba(19,26,43,0.18)', background: 'rgba(250,250,248,0.4)', color: c.navy, fontSize: '1.05rem', fontFamily: 'var(--font-body)', outline: 'none', borderRadius: '4px', boxSizing: 'border-box' as const, transition: 'border-color 0.2s', appearance: 'auto' as const }
const field = { marginBottom: '1.4rem' }
const focus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => (e.target.style.borderColor = '#9c2722')
const blur  = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => (e.target.style.borderColor = 'rgba(19,26,43,0.18)')

const GENDERS   = ['Man', 'Woman', 'Either']
const RELIGIONS = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Jewish', 'Zoroastrian', 'Any']
const LOOKING_FOR_OPTIONS = ['Dating', 'Marriage', 'Life Partner', 'Soulful Connection', 'Long-term Partnership']

interface Props {
  data: { lookingFor: string; prefGender: string; prefAgeMin: string; prefAgeMax: string; prefLocation: string; prefReligion: string; prefSubReligion: string; prefOccupation: string; prefHeight: string; prefEthnicity: string; otherPreferences: string }
  onChange: (key: string, value: string) => void
}

export default function PreferencesStep({ data, onChange }: Props) {
  return (
    <div>
      <h2 className="ob-step-h2" style={{ color: c.navy, margin: '0 0 0.25rem' }}>
        Who are you looking for?
      </h2>
      <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '1rem', color: c.sepia, margin: '0 0 1rem' }}>
        Set your partner preferences
      </p>
      <div style={{ height: '1px', background: `linear-gradient(to right, ${c.gold}, transparent)`, marginBottom: '1.25rem' }} />

      {/* Looking For (relationship intent) */}
      <div style={field}>
        <label style={label}>Looking For</label>
        <select value={data.lookingFor} onChange={e => onChange('lookingFor', e.target.value)} style={inp} onFocus={focus} onBlur={blur}>
          <option value="">Select what you are looking for…</option>
          {LOOKING_FOR_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      {/* Gender preference */}
      <div style={field}>
        <label style={label}>Looking for a</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {GENDERS.map(g => (
            <button key={g} type="button" onClick={() => onChange('prefGender', g)}
              style={{ flex: 1, padding: '0.8rem', border: data.prefGender === g ? '1px solid #9c2722' : '1px solid rgba(19,26,43,0.18)', background: data.prefGender === g ? 'rgba(91,180,236,0.22)' : 'transparent', color: data.prefGender === g ? '#9c2722' : c.sepia, fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none', cursor: 'pointer', borderRadius: '4px', transition: 'all 0.2s' }}>
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Age range */}
      <div style={field}>
        <label style={label}>Age Range</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <input type="number" min={18} max={99} value={data.prefAgeMin} onChange={e => onChange('prefAgeMin', e.target.value)}
            style={{ ...inp, textAlign: 'center' }} onFocus={focus} onBlur={blur} />
          <span style={{ fontFamily: 'var(--font-body)', color: c.sepia, flexShrink: 0 }}>to</span>
          <input type="number" min={18} max={100} value={data.prefAgeMax} onChange={e => onChange('prefAgeMax', e.target.value)}
            style={{ ...inp, textAlign: 'center' }} onFocus={focus} onBlur={blur} />
        </div>
      </div>

      {/* Location */}
      <div style={field}>
        <label style={label}>Preferred Location</label>
        <input type="text" value={data.prefLocation} onChange={e => onChange('prefLocation', e.target.value)}
          placeholder="e.g. London, UK  or  Any" style={inp} onFocus={focus} onBlur={blur} />
      </div>

      {/* Religion preference */}
      <div style={field}>
        <label style={label}>Religion Preference</label>
        <select value={data.prefReligion} onChange={e => onChange('prefReligion', e.target.value)} style={inp} onFocus={focus} onBlur={blur}>
          <option value="">Any</option>
          {RELIGIONS.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* Preferred Sub-Religion */}
      <div style={field}>
        <label style={label}>Preferred Sub-Religion <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, fontSize: '0.78rem', color: c.sepia }}>(Optional)</span></label>
        <input type="text" value={data.prefSubReligion} onChange={e => onChange('prefSubReligion', e.target.value)}
          placeholder="e.g. Sunni, Shia, Catholic, Protestant, Vaishnavite…" style={inp} onFocus={focus} onBlur={blur} />
      </div>

      {/* Preferred Occupation */}
      <div style={field}>
        <label style={label}>Preferred Occupation</label>
        <input type="text" value={data.prefOccupation} onChange={e => onChange('prefOccupation', e.target.value)}
          placeholder="e.g. Doctor, Engineer, Teacher  or  Any" style={inp} onFocus={focus} onBlur={blur} />
      </div>

      {/* Preferred Height */}
      <div style={field}>
        <label style={label}>Preferred Height</label>
        <input type="text" value={data.prefHeight} onChange={e => onChange('prefHeight', e.target.value)}
          placeholder="e.g. 5'6&quot; and above  or  Any" style={inp} onFocus={focus} onBlur={blur} />
      </div>

      {/* Preferred Ethnicity */}
      <div style={field}>
        <label style={label}>Preferred Ethnicity</label>
        <input type="text" value={data.prefEthnicity} onChange={e => onChange('prefEthnicity', e.target.value)}
          placeholder="e.g. South Asian, White British  or  Any" style={inp} onFocus={focus} onBlur={blur} />
      </div>

      {/* Other Preferences */}
      <div style={field}>
        <label style={label}>Other Preferences <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, fontSize: '0.78rem', color: c.sepia }}>(Optional)</span></label>
        <textarea
          value={data.otherPreferences}
          onChange={e => onChange('otherPreferences', e.target.value)}
          placeholder="Describe any other qualities, values, or circumstances that matter to you in a partner — family background, lifestyle, personality, future goals, or anything else you would like us to know…"
          rows={6}
          style={{ ...inp, height: 'auto', resize: 'vertical', lineHeight: '1.6' }}
          onFocus={e => (e.target.style.borderColor = '#9c2722')}
          onBlur={e => (e.target.style.borderColor = 'rgba(19,26,43,0.18)')}
        />
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '0.88rem', color: c.sepia, margin: '0.3rem 0 0' }}>
          This is your space — write as much or as little as you like.
        </p>
      </div>
    </div>
  )
}
