import { getCommandHelp } from '../utils/commandParser'

export function HelpPanel() {
  const commands = getCommandHelp()

  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
      }}
    >
      <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#333' }}>
        语音指令帮助
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {commands.map((cmd, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 12px',
              backgroundColor: '#f0f4ff',
              borderRadius: '6px',
              color: '#4a6cf7',
              fontSize: '14px',
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: '#4a6cf7',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                marginRight: '12px',
              }}
            >
              {index + 1}
            </span>
            {cmd}
          </div>
        ))}
      </div>
    </div>
  )
}