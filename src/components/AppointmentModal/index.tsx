import { useState, useEffect, useRef } from 'react'
import { Modal, Typography, Button, Tag, App } from 'antd'
import Section, { type SectionState } from './Section'
import PatientSection, { type SectionFocusHandle } from './PatientSection'
import TypeSection from './TypeSection'
import WhenSection from './WhenSection'
import DetailsSection from './DetailsSection'
import type { Patient, AppointmentType, NewAppointment } from '../../types'
import { MOCK_PATIENTS, VETS } from '../../data/mockData'

const { Text } = Typography

type SectionId = 'patient' | 'type' | 'when' | 'details'
const ORDER: SectionId[] = ['patient', 'type', 'when', 'details']

const SPECIES_EMOJI: Record<string, string> = { Dog: '🐕', Cat: '🐈', Rabbit: '🐇' }

const EMPTY: NewAppointment = {
  patient: null, petId: undefined, appointmentType: null,
  datetime: null, durationMins: 20, vet: VETS[0], notes: '', notifyOwner: true,
}

interface Props {
  open: boolean
  onClose: () => void
}

export default function AppointmentModal({ open, onClose }: Props) {
  const [appt, setAppt] = useState<NewAppointment>(EMPTY)
  const [editing, setEditing] = useState<SectionId | null>(null)
  const [loading, setLoading] = useState(false)
  const { notification } = App.useApp()

  const patientRef = useRef<SectionFocusHandle>(null)
  const typeRef = useRef<SectionFocusHandle>(null)
  const whenRef = useRef<SectionFocusHandle>(null)
  const detailsRef = useRef<SectionFocusHandle>(null)

  const update = (updates: Partial<NewAppointment>) => setAppt(prev => ({ ...prev, ...updates }))

  // Derived completion. `details` has no required fields — it's the trailing
  // always-active section, so it never appears in this gate map.
  const done: Record<'patient' | 'type' | 'when', boolean> = {
    patient: !!(appt.patient && appt.petId),
    type: !!appt.appointmentType,
    when: !!appt.datetime,
  }
  const firstIncomplete: SectionId = !done.patient ? 'patient' : !done.type ? 'type' : !done.when ? 'when' : 'details'
  const active: SectionId = editing ?? firstIncomplete
  const allDone = done.patient && done.type && done.when

  const orderOf = (id: SectionId) => ORDER.indexOf(id)
  const stateOf = (id: SectionId): SectionState => {
    if (id === active) return 'active'
    if (id !== 'details' && done[id]) return 'complete'
    return orderOf(id) > orderOf(active) ? 'future' : 'complete'
  }

  // Focus the active section's primary input when it changes.
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => {
      const map = { patient: patientRef, type: typeRef, when: whenRef, details: detailsRef }
      map[active]?.current?.focus()
    }, 80)
    return () => clearTimeout(t)
  }, [active, open])

  const reset = () => { setAppt(EMPTY); setEditing(null) }
  const handleClose = () => { reset(); onClose() }

  const selectedPet = MOCK_PATIENTS.find(p => p.id === appt.petId)

  const handlePatient = (patient: Patient | null) => {
    if (!patient) { update({ patient: null, petId: undefined }); return }
    update({ patient, petId: patient.id })
    setEditing(null)
  }
  const handlePet = (petId: string) => { update({ petId }); setEditing(null) }

  const handleType = (appointmentType: AppointmentType) => {
    update({ appointmentType, durationMins: appointmentType.defaultDurationMins || 20 })
    setEditing(null)
  }

  const handleWhen = (datetime: Date, vet: string) => {
    update({ datetime, vet })
    setEditing(null)
  }

  const handleConfirm = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      notification.success({
        title: 'Appointment booked',
        description: `${selectedPet?.petName} (${appt.patient?.ownerName}) — ${appt.appointmentType?.label} on ${appt.datetime?.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}`,
        placement: 'topRight',
      })
      handleClose()
    }, 800)
  }

  const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  const fmtTime = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      width={560}
      title={<Text strong style={{ fontSize: 16 }}>New appointment</Text>}
      styles={{ body: { paddingTop: 8 } }}
      destroyOnHidden
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Section
          index={1}
          state={stateOf('patient')}
          title="Patient"
          onEdit={() => setEditing('patient')}
          summary={selectedPet && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span>{SPECIES_EMOJI[selectedPet.species] ?? '🐾'}</span>
              <Text strong style={{ fontSize: 13 }}>{selectedPet.petName}</Text>
              <Text type="secondary" style={{ fontSize: 13 }}>
                · {selectedPet.breed} · {appt.patient?.ownerName}
                {selectedPet.lastVisit && ` · last saw ${selectedPet.lastVisit.vet}`}
              </Text>
            </span>
          )}
        >
          <PatientSection
            ref={patientRef}
            patient={appt.patient}
            petId={appt.petId}
            onSelectPatient={handlePatient}
            onSelectPet={handlePet}
          />
        </Section>

        <Section
          index={2}
          state={stateOf('type')}
          title="Type"
          onEdit={() => setEditing('type')}
          summary={appt.appointmentType && (
            <Text style={{ fontSize: 13 }}>
              {appt.appointmentType.label}
              {appt.appointmentType.defaultDurationMins > 0 && <Tag style={{ marginLeft: 6 }}>{appt.durationMins}m</Tag>}
            </Text>
          )}
        >
          <TypeSection ref={typeRef} onSelect={handleType} />
        </Section>

        <Section
          index={3}
          state={stateOf('when')}
          title="When"
          onEdit={() => setEditing('when')}
          summary={appt.datetime && (
            <Text style={{ fontSize: 13 }}>
              {fmtDate(appt.datetime)} {fmtTime(appt.datetime)} · {appt.vet}
            </Text>
          )}
        >
          <WhenSection ref={whenRef} durationMins={appt.durationMins} lastVisit={selectedPet?.lastVisit} onSelect={handleWhen} />
        </Section>

        <Section
          index={4}
          state={stateOf('details')}
          title="Details"
          onEdit={() => setEditing('details')}
        >
          <DetailsSection ref={detailsRef} appt={appt} onChange={update} />
        </Section>
      </div>

      <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
        <Button
          type="primary"
          size="large"
          block
          disabled={!allDone}
          loading={loading}
          onClick={handleConfirm}
          style={{ height: 46, fontSize: 16, fontWeight: 600 }}
        >
          {allDone ? 'Book appointment ↵' : 'Complete the steps above to book'}
        </Button>
      </div>
    </Modal>
  )
}
