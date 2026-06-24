import type { ReactNode } from 'react'
import { Typography } from 'antd'
import { EditOutlined, CheckCircleFilled } from '@ant-design/icons'

const { Text } = Typography

export type SectionState = 'future' | 'active' | 'complete'

interface Props {
  state: SectionState
  index: number
  title: string
  summary?: ReactNode
  onEdit?: () => void
  children?: ReactNode
}

export default function Section({ state, index, title, summary, onEdit, children }: Props) {
  const isComplete = state === 'complete'
  const isFuture = state === 'future'
  const isActive = state === 'active'

  return (
    <div
      style={{
        border: '1px solid',
        borderColor: isActive ? '#91caff' : '#f0f0f0',
        borderRadius: 10,
        background: isActive ? '#fff' : isComplete ? '#fafafa' : '#fff',
        padding: isActive ? '16px 18px' : '12px 16px',
        opacity: isFuture ? 0.45 : 1,
        transition: 'all 0.15s ease',
        boxShadow: isActive ? '0 2px 8px rgba(22,119,255,0.08)' : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 22,
              height: 22,
              borderRadius: '50%',
              fontSize: 12,
              flexShrink: 0,
              background: isComplete ? 'transparent' : isActive ? '#1677ff' : '#f0f0f0',
              color: isComplete ? '#52c41a' : isActive ? '#fff' : '#8c8c8c',
              fontWeight: 600,
            }}
          >
            {isComplete ? <CheckCircleFilled style={{ fontSize: 18 }} /> : index}
          </span>
          <Text
            strong={isActive}
            style={{ fontSize: isActive ? 15 : 14, color: isFuture ? '#8c8c8c' : '#262626', flexShrink: 0 }}
          >
            {title}
          </Text>
          {isComplete && summary && (
            <div style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#595959' }}>
              {summary}
            </div>
          )}
        </div>
        {isComplete && onEdit && (
          <button
            onClick={onEdit}
            style={{ background: 'none', border: 'none', color: '#1677ff', cursor: 'pointer', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0, padding: '2px 4px' }}
          >
            <EditOutlined /> Edit
          </button>
        )}
      </div>

      {isActive && children && <div style={{ marginTop: 16 }}>{children}</div>}
    </div>
  )
}
