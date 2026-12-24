'use client'

const c = {
  navy: '#131a2b', gold: '#8b6914', goldLight: '#e8b04a',
  sepia: '#565c6c', rose: '#b3302b', cream: '#fafaf8',
}

const OPTIONS = ['', 'Yes', 'No', 'Sometimes', 'Never'] as const

interface HabitsData {
  habitSmoking: string
  habitDrinking: string
  habitDrugs: string
  habitBetting: string
}

const FIELDS: { key: keyof HabitsData; label: string; description: string }[] = [
  {
    key: 'habitSmoking',
    label: 'Smoking',
    description: 'Do you smoke cigarettes, cigars, or any other tobacco or nicotine products?',
  },
  {
    key: 'habitDrinking',
    label: 'Drinking',
    description: 'Do you drink alcohol?',
  },
  {
    key: 'habitDrugs',
    label: 'Recreational Drugs',
    description: 'Do you use recreational drugs?',
  },
  {
    key: 'habitBetting',
    label: 'Gambling',
    description: 'Do you gamble or bet regularly?',
  },
]

export default function HabitsStep({
  data,
  onChange,
}: {
  data: HabitsData
  onChange: (key: string, value: string) => void
}) {
  return (
    <div>
      <style>{`
        .habits-select {
          width: 100%;
          padding: 0.65rem 0.85rem;
          border: 1px solid rgba(19,26,43,0.2);
          border-radius: 4px;
          font-family: var(--font-body);
          font-size: 1rem;
          background: #fff;
          outline: none;
          cursor: pointer;
          min-height: 48px;
          color: #131a2b;
          box-sizing: border-box;
        }
        @media (max-width: 640px) {
          .habits-select { font-size: 16px; min-height: 52px; }
        }
      `}</style>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none', color: c.gold, margin: '0 0 0.4rem' }}>
        Step 7 of 8
      </p>
      <h2 className="ob-step-h2" style={{ color: c.navy, margin: '0 0 0.35rem' }}>
        Lifestyle &amp; Habits
      </h2>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.05rem', color: c.sepia, lineHeight: 1.7, margin: '0 0 1.75rem' }}>
        Being open and honest about your lifestyle helps ensure both you and your potential partner are on the same page from the very beginning.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {FIELDS.map(({ key, label, description }) => (
          <div key={key}>
            <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none', color: c.navy, marginBottom: '0.3rem' }}>
              {label}
            </label>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', color: c.sepia, margin: '0 0 0.5rem', lineHeight: 1.6 }}>
              {description}
            </p>
            <select
              value={data[key]}
              onChange={e => onChange(key, e.target.value)}
              className="habits-select"
              style={{ color: data[key] ? c.navy : c.sepia }}
            >
              {OPTIONS.map(opt => (
                <option key={opt} value={opt} disabled={opt === ''} hidden={opt === ''}>
                  {opt === '' ? 'Select an answer…' : opt}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'normal', fontSize: '0.9rem', color: c.sepia, margin: '1.75rem 0 0', lineHeight: 1.7 }}>
        All fields on this page are optional. You may skip any question you are not comfortable answering.
      </p>
    </div>
  )
}
