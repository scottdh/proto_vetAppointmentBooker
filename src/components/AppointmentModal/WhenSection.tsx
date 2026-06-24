import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react'
import { Input, Typography, Alert, Tag } from 'antd'
import type { InputRef } from 'antd'
import { ClockCircleOutlined } from '@ant-design/icons'
import * as chrono from 'chrono-node'
import { findNearestForVet, nextAvailableForVet, findNearestAvailable } from '../../data/availability'
import { VETS } from '../../data/mockData'
import type { AvailabilitySlot } from '../../types'
import type { SectionFocusHandle } from './PatientSection'

const { Text } = Typography

interface Props {
  durationMins: number
  lastVisit?: { vet: string; date: string }
  onSelect: (datetime: Date, vet: string) => void
}

const SLOTS_PER_VET = 4

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

function dayLabel(d: Date): string {
  const now = new Date()
  const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1)
  if (isSameDay(d, now)) return 'Today'
  if (isSameDay(d, tomorrow)) return 'Tmrw'
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}
const fmtTime = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

function parse(text: string): { target: Date | null; hasTime: boolean } {
  const r = chrono.parse(text, new Date(), { forwardDate: true })[0]
  if (!r) return { target: null, hasTime: false }
  return { target: r.start.date(), hasTime: r.start.isCertain('hour') }
}

const WhenSection = forwardRef<SectionFocusHandle, Props>(function WhenSection({ durationMins, lastVisit, onSelect }, ref) {
  const [query, setQuery] = useState('')
  const [target, setTarget] = useState<Date | null>(null)
  const [hasTime, setHasTime] = useState(false)
  const [parseError, setParseError] = useState(false)
  const inputRef = useRef<InputRef>(null)

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }))

  useEffect(() => {
    if (!query.trim()) { setTarget(null); setHasTime(false); setParseError(false); return }
    const { target: t, hasTime: ht } = parse(query)
    if (t) { setTarget(t); setHasTime(ht); setParseError(false) }
    else { setTarget(null); setHasTime(false); setParseError(query.trim().length > 4) }
  }, [query])

  const lastVet = lastVisit?.vet

  // Slots per vet — nearest to the requested moment, or next-available when nothing typed.
  const vetData = VETS.map(vet => ({
    vet,
    slots: target
      ? findNearestForVet(target, durationMins, vet, SLOTS_PER_VET)
      : nextAvailableForVet(durationMins, vet, SLOTS_PER_VET),
  }))

  // Order by closest availability; pin the last-seen vet to the top.
  const distance = (slots: AvailabilitySlot[]) => {
    const s = slots[0]
    if (!s) return Infinity
    return target ? Math.abs(s.datetime.getTime() - target.getTime()) : s.datetime.getTime()
  }
  const ordered = [...vetData].sort((a, b) => distance(a.slots) - distance(b.slots))
  if (lastVet) {
    const idx = ordered.findIndex(v => v.vet === lastVet)
    if (idx > 0) ordered.unshift(ordered.splice(idx, 1)[0])
  }

  const exactMatch = (s: AvailabilitySlot) =>
    hasTime && target != null && s.datetime.getHours() === target.getHours() && s.datetime.getMinutes() === target.getMinutes()
  const someExact = hasTime && vetData.some(v => v.slots.some(exactMatch))
  const warn = !!target && hasTime && !someExact

  let heading: string
  if (!target) heading = 'Next available'
  else if (hasTime && someExact) heading = `${fmtTime(target)} is available`
  else if (hasTime) heading = `${fmtTime(target)} isn't available — closest options`
  else heading = `Availability — ${fmtDate(target)}`

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const { target: t } = parse(e.currentTarget.value)
    if (!t) return
    // Continuity-first: the last-seen vet's nearest slot, else the overall nearest.
    if (lastVet) {
      const lv = findNearestForVet(t, durationMins, lastVet, 1)[0]
      if (lv) { onSelect(lv.datetime, lastVet); return }
    }
    const n = findNearestAvailable(t, durationMins, 1)[0]
    if (n) onSelect(n.datetime, n.availableVets[0])
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Input
        ref={inputRef}
        size="large"
        prefix={<ClockCircleOutlined />}
        placeholder='e.g. "tomorrow 2pm", "next Monday morning"'
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        status={parseError ? 'error' : undefined}
      />

      {parseError && <Alert type="warning" title="Couldn't parse that — try 'tomorrow 3pm'" showIcon />}

      <div>
        <Text style={{ fontSize: 12, fontWeight: 600, color: warn ? '#d46b08' : '#8c8c8c', display: 'block', marginBottom: 10 }}>
          {warn && '⚠ '}{heading}
        </Text>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ordered.map(({ vet, slots }) => {
            const isLast = vet === lastVet
            return (
              <div key={vet} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ width: 132, flexShrink: 0, paddingTop: 6 }}>
                  <Text strong style={{ fontSize: 13 }}>{vet}</Text>
                  {isLast && (
                    <Tag color="blue" style={{ display: 'block', width: 'fit-content', margin: '2px 0 0', fontSize: 10, lineHeight: '16px' }}>
                      Last seen · {lastVisit?.date}
                    </Tag>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', flex: 1 }}>
                  {slots.length === 0 ? (
                    <Text type="secondary" style={{ fontSize: 12, paddingTop: 8 }}>— none nearby —</Text>
                  ) : (
                    // Proximity decides which slots appear; display them chronologically.
                    [...slots].sort((a, b) => a.datetime.getTime() - b.datetime.getTime()).map((slot, i) => {
                      const exact = exactMatch(slot)
                      return (
                        <button
                          key={i}
                          onClick={() => onSelect(slot.datetime, vet)}
                          style={{
                            display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0,
                            padding: '5px 10px', borderRadius: 8, cursor: 'pointer', minWidth: 64,
                            border: exact ? '2px solid #52c41a' : '2px solid #d9d9d9',
                            background: exact ? '#f6ffed' : '#fff',
                          }}
                        >
                          <Text strong style={{ fontSize: 13 }}>{fmtTime(slot.datetime)}</Text>
                          <Text type="secondary" style={{ fontSize: 10 }}>{dayLabel(slot.datetime)}</Text>
                        </button>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
})

export default WhenSection
