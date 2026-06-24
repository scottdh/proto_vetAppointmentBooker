import { forwardRef, useImperativeHandle, useRef } from 'react'
import { Input, Typography, Select, Switch } from 'antd'
import type { InputRef } from 'antd'
import { ClockCircleOutlined } from '@ant-design/icons'
import type { NewAppointment } from '../../types'
import type { SectionFocusHandle } from './PatientSection'

const { Text } = Typography
const { TextArea } = Input

const DURATIONS = [10, 15, 20, 30, 45, 60, 90, 120]

interface Props {
  appt: NewAppointment
  onChange: (updates: Partial<NewAppointment>) => void
}

const DetailsSection = forwardRef<SectionFocusHandle, Props>(function DetailsSection({ appt, onChange }, ref) {
  const notesRef = useRef<InputRef>(null)
  useImperativeHandle(ref, () => ({ focus: () => notesRef.current?.focus() }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ width: 140 }}>
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Duration</Text>
        <Select value={appt.durationMins} onChange={v => onChange({ durationMins: v })} style={{ width: '100%' }} options={DURATIONS.map(d => ({ value: d, label: `${d} min` }))} suffixIcon={<ClockCircleOutlined />} />
      </div>

      <div>
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Reason / Notes (optional)</Text>
        <TextArea ref={notesRef} value={appt.notes} onChange={e => onChange({ notes: e.target.value })} placeholder="e.g. limping on right foreleg since yesterday..." autoSize={{ minRows: 2, maxRows: 3 }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#fafafa', borderRadius: 8, border: '1px solid #f0f0f0' }}>
        <div>
          <Text strong>Notify owner</Text><br />
          <Text type="secondary" style={{ fontSize: 12 }}>SMS &amp; email to {appt.patient?.ownerName}</Text>
        </div>
        <Switch checked={appt.notifyOwner} onChange={v => onChange({ notifyOwner: v })} checkedChildren="On" unCheckedChildren="Off" />
      </div>
    </div>
  )
})

export default DetailsSection
