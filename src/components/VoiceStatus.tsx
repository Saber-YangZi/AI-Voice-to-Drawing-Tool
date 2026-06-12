import type { RecognitionStatus } from '../types'

interface VoiceStatusProps {
  status: RecognitionStatus
  error: string | null
}

export function VoiceStatus({ status, error }: VoiceStatusProps) {
  const getStatusText = () => {
    switch (status) {
      case 'idle':
        return '准备就绪'
      case 'listening':
        return '正在聆听...'
      case 'processing':
        return '处理中...'
      case 'error':
        return '识别错误'
      default:
        return '未知状态'
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'idle':
        return '#4CAF50'
      case 'listening':
        return '#2196F3'
      case 'processing':
        return '#FF9800'
      case 'error':
        return '#f44336'
      default:
        return '#9E9E9E'
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 24px',
        backgroundColor: '#fff',
        borderRadius: '30px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div
        style={{
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor: getStatusColor(),
          animation: status === 'listening' ? 'pulse 1.5s ease-in-out infinite' : 'none',
        }}
      />
      <span style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>
        {getStatusText()}
      </span>
      {error && (
        <span style={{ color: '#f44336', fontSize: '14px', marginLeft: '8px' }}>
          {error}
        </span>
      )}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
      `}</style>
    </div>
  )
}