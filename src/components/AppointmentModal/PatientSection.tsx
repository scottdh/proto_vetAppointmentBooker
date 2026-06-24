import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react'
import { Input, Typography, Tag, Empty, Segmented } from 'antd'
import type { InputRef } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { MOCK_PATIENTS } from '../../data/mockData'
import type { Patient } from '../../types'

const { Text } = Typography

export interface SectionFocusHandle {
  focus: () => void
}

interface Props {
  patient: Patient | null
  petId?: string
  onSelectPatient: (patient: Patient) => void
  onSelectPet: (petId: string) => void
}

const SPECIES_COLOR: Record<string, string> = {
  Dog: 'blue', Cat: 'purple', Rabbit: 'green', Bird: 'orange',
}
const SPECIES_EMOJI: Record<string, string> = { Dog: '🐕', Cat: '🐈', Rabbit: '🐇' }

function scoreMatch(patient: Patient, q: string): boolean {
  const lower = q.toLowerCase()
  return (
    patient.petName.toLowerCase().includes(lower) ||
    patient.ownerName.toLowerCase().includes(lower) ||
    patient.postcode.toLowerCase().replace(/\s/g, '').includes(lower.replace(/\s/g, '')) ||
    patient.ownerPhone.replace(/\s/g, '').includes(lower.replace(/\s/g, ''))
  )
}

const PatientSection = forwardRef<SectionFocusHandle, Props>(function PatientSection(
  { patient, petId, onSelectPatient, onSelectPet },
  ref,
) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<InputRef>(null)

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }))

  const results = query.trim().length >= 2 ? MOCK_PATIENTS.filter(p => scoreMatch(p, query)) : []
  useEffect(() => { setActiveIndex(0) }, [query])

  const handleSelect = (p: Patient) => {
    setQuery('')
    onSelectPatient(p)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (results[activeIndex]) handleSelect(results[activeIndex]) }
  }

  // Once a patient is chosen, show the inline owner + pet picker instead of search.
  if (patient) {
    const ownerPets = MOCK_PATIENTS.filter(p => p.ownerName === patient.ownerName)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text strong>{patient.ownerName}</Text>
          <Text type="secondary">{patient.ownerPhone}</Text>
          <Text type="secondary">·</Text>
          <Text type="secondary">{patient.postcode}</Text>
          <button
            onClick={() => onSelectPatient(null as unknown as Patient)}
            style={{ background: 'none', border: 'none', color: '#1677ff', cursor: 'pointer', fontSize: 13, marginLeft: 'auto' }}
          >
            Search again
          </button>
        </div>

        {ownerPets.length > 1 ? (
          <div>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
              This owner has {ownerPets.length} pets — select one
            </Text>
            <Segmented
              value={petId ?? patient.id}
              onChange={val => onSelectPet(String(val))}
              options={ownerPets.map(pet => ({
                value: pet.id,
                label: (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 4px' }}>
                    <span>{SPECIES_EMOJI[pet.species] ?? '🐾'}</span>
                    <span style={{ fontWeight: 600 }}>{pet.petName}</span>
                    <Text type="secondary" style={{ fontSize: 12 }}>{pet.breed}</Text>
                  </span>
                ),
              }))}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18 }}>{SPECIES_EMOJI[patient.species] ?? '🐾'}</span>
            <Text strong>{patient.petName}</Text>
            <Tag color={SPECIES_COLOR[patient.species] ?? 'default'} style={{ margin: 0 }}>{patient.breed}</Tag>
            <Text type="secondary">{patient.ageYears}y</Text>
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Input
        ref={inputRef}
        size="large"
        prefix={<SearchOutlined />}
        placeholder="Pet name, owner surname, postcode or mobile..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
      />
      {query.trim().length >= 2 && (
        results.length === 0 ? (
          <Empty description="No patients found" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <div role="listbox">
            {results.map((p, index) => (
              <div
                key={p.id}
                role="option"
                aria-selected={index === activeIndex}
                onClick={() => handleSelect(p)}
                onMouseEnter={() => setActiveIndex(index)}
                style={{
                  cursor: 'pointer', borderRadius: 8, padding: '8px 12px',
                  background: index === activeIndex ? '#e6f4ff' : 'transparent',
                  border: index === activeIndex ? '1px solid #91caff' : '1px solid transparent',
                  marginBottom: 4,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Tag color={SPECIES_COLOR[p.species] ?? 'default'} style={{ marginRight: 0 }}>{p.species}</Tag>
                  <Text strong>{p.petName}</Text>
                  <Text type="secondary">{p.breed}, {p.ageYears}y</Text>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Text style={{ fontSize: 13 }}>{p.ownerName}</Text><br />
                  <Text type="secondary" style={{ fontSize: 12 }}>{p.ownerPhone} · {p.postcode}</Text>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
})

export default PatientSection
