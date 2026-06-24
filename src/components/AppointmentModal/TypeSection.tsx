import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react'
import { Input, Typography, Tag } from 'antd'
import type { InputRef } from 'antd'
import {
  HeartOutlined, ReloadOutlined, ToolOutlined, ScissorOutlined, ExperimentOutlined,
  ThunderboltOutlined, HomeOutlined, MedicineBoxOutlined, AlertOutlined, StarOutlined, MinusCircleOutlined,
} from '@ant-design/icons'
import { APPOINTMENT_TYPES } from '../../data/mockData'
import type { AppointmentType } from '../../types'
import type { SectionFocusHandle } from './PatientSection'

const { Text } = Typography

const CATEGORY_META = {
  routine: { label: 'Routine Care', color: '#1677ff', bg: '#e6f4ff' },
  sick: { label: 'Sick Pet', color: '#d46b08', bg: '#fff7e6' },
  emergency: { label: 'Emergency', color: '#cf1322', bg: '#fff1f0' },
  surgery: { label: 'Surgery', color: '#531dab', bg: '#f9f0ff' },
  euthanasia: { label: 'Euthanasia', color: '#595959', bg: '#fafafa' },
}

const ICONS: Record<string, React.ReactNode> = {
  wellness: <HeartOutlined />, followup: <ReloadOutlined />, technical: <ToolOutlined />,
  grooming: <ScissorOutlined />, diagnostics: <ExperimentOutlined />, rehab: <ThunderboltOutlined />,
  boarding: <HomeOutlined />, sick: <MedicineBoxOutlined />, emergency: <AlertOutlined />,
  surgery: <StarOutlined />, euthanasia: <MinusCircleOutlined />,
}

const CATEGORY_ORDER: AppointmentType['category'][] = ['routine', 'sick', 'emergency', 'surgery', 'euthanasia']

function fuzzyScore(appt: AppointmentType, query: string): boolean {
  const q = query.toLowerCase()
  if (appt.label.toLowerCase().includes(q)) return true
  return appt.keywords.some(k => k.includes(q))
}

interface Props {
  onSelect: (appt: AppointmentType) => void
}

const TypeSection = forwardRef<SectionFocusHandle, Props>(function TypeSection({ onSelect }, ref) {
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const inputRef = useRef<InputRef>(null)

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }))

  const filtered = query.trim() ? APPOINTMENT_TYPES.filter(a => fuzzyScore(a, query.trim())) : APPOINTMENT_TYPES
  const visibleIds = filtered.map(a => a.id)

  useEffect(() => { setActiveId(filtered.length > 0 ? filtered[0].id : null) }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const idx = visibleIds.indexOf(activeId ?? '')
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveId(visibleIds[Math.min(idx + 1, visibleIds.length - 1)]) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveId(visibleIds[Math.max(idx - 1, 0)]) }
    else if (e.key === 'Enter' && activeId) {
      e.preventDefault()
      const appt = APPOINTMENT_TYPES.find(a => a.id === activeId)
      if (appt) onSelect(appt)
    }
  }

  const grouped = CATEGORY_ORDER
    .map(cat => ({ cat, items: filtered.filter(a => a.category === cat) }))
    .filter(g => g.items.length > 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Input
        ref={inputRef}
        size="middle"
        placeholder="Type to filter... (↑↓ navigate, ↵ select)"
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        allowClear
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 320, overflowY: 'auto' }}>
        {grouped.map(({ cat, items }) => {
          const meta = CATEGORY_META[cat]
          return (
            <div key={cat}>
              <Text style={{ fontSize: 10, fontWeight: 600, color: meta.color, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 4 }}>
                {meta.label}
              </Text>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {items.map(appt => {
                  const isActive = appt.id === activeId
                  return (
                    <button
                      key={appt.id}
                      onClick={() => onSelect(appt)}
                      onMouseEnter={() => setActiveId(appt.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '7px 10px', borderRadius: 6, cursor: 'pointer',
                        border: 'none', textAlign: 'left', width: '100%',
                        background: isActive ? meta.bg : 'transparent',
                        color: isActive ? meta.color : '#262626',
                        fontWeight: isActive ? 600 : 400, fontSize: 14,
                        transition: 'background 0.1s',
                      }}
                    >
                      <span style={{ fontSize: 15, color: meta.color, width: 18, flexShrink: 0 }}>{ICONS[appt.id]}</span>
                      <span style={{ flex: 1 }}>{appt.label}</span>
                      {appt.defaultDurationMins > 0 && (
                        <Tag style={{ margin: 0, fontSize: 11 }} color="default">{appt.defaultDurationMins}m</Tag>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '16px 0', color: '#bfbfbf' }}>No types match "{query}"</div>
        )}
      </div>
    </div>
  )
})

export default TypeSection
