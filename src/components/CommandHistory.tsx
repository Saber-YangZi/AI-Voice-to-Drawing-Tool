interface CommandHistoryProps {
  commands: { text: string; timestamp: Date }[]
}

export function CommandHistory({ commands }: CommandHistoryProps) {
  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        maxHeight: '300px',
        overflowY: 'auto',
      }}
    >
      <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#333' }}>
        指令历史
      </h3>
      {commands.length === 0 ? (
        <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>
          暂无指令记录
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {commands.map((cmd, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
              }}
            >
              <span style={{ color: '#333', fontSize: '14px' }}>{cmd.text}</span>
              <span style={{ color: '#999', fontSize: '12px' }}>
                {cmd.timestamp.toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}