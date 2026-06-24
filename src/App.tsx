import { useState, useEffect } from 'react'
import { ConfigProvider, App as AntApp, Button, Typography, theme } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import AppointmentModal from './components/AppointmentModal'
import './App.css'

const { Title, Text } = Typography

export default function App() {
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Open on "N" only when not typing into a field and modal is closed
      const target = e.target as HTMLElement
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable
      if (!modalOpen && !isTyping && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault()
        setModalOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modalOpen])

  return (
    <ConfigProvider theme={{ algorithm: theme.defaultAlgorithm }}>
      <AntApp>
      <div style={{
        minHeight: '100vh',
        background: '#f5f5f5',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <Title level={3} style={{ margin: 0 }}>🐾 Vet Appointment Prototype</Title>
          <Text type="secondary">Quick appointment booking for reception staff</Text>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => setModalOpen(true)}
          style={{ height: 48, paddingInline: 32, fontSize: 16 }}
        >
          New appointment  <kbd style={{ marginLeft: 8, background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 4, padding: '1px 6px', fontSize: 12 }}>N</kbd>
        </Button>
        <Text type="secondary" style={{ fontSize: 12 }}>Press N or click the button to open the modal</Text>

        <AppointmentModal open={modalOpen} onClose={() => setModalOpen(false)} />
      </div>
      </AntApp>
    </ConfigProvider>
  )
}
