import { useState } from 'react'

interface TextCommandInputProps {
  onSubmit: (command: string) => void
  disabled?: boolean
}

export function TextCommandInput({ onSubmit, disabled }: TextCommandInputProps) {
  const [input, setInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSubmit(input.trim())
      setInput('')
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
      }}
    >
      <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#333' }}>
        📝 文字命令输入
      </h3>
      <p style={{ fontSize: '12px', color: '#666', marginBottom: '12px' }}>
        当麦克风无法使用时，可以通过输入文字命令来控制绘图
      </p>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入绘图命令..."
          disabled={disabled}
          style={{
            flex: 1,
            padding: '12px 16px',
            borderRadius: '8px',
            border: '2px solid #e0e0e0',
            fontSize: '14px',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#4a6cf7')}
          onBlur={(e) => (e.target.style.borderColor = '#e0e0e0')}
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: disabled || !input.trim() ? '#ccc' : '#4a6cf7',
            color: '#fff',
            fontSize: '14px',
            fontWeight: '600',
            cursor: disabled || !input.trim() ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            if (!disabled && input.trim()) {
              e.currentTarget.style.backgroundColor = '#3b5bdb'
              e.currentTarget.style.transform = 'translateY(-1px)'
            }
          }}
          onMouseLeave={(e) => {
            if (!disabled && input.trim()) {
              e.currentTarget.style.backgroundColor = '#4a6cf7'
              e.currentTarget.style.transform = 'translateY(0)'
            }
          }}
        >
          执行
        </button>
      </div>
      <div style={{ marginTop: '12px' }}>
        <span style={{ fontSize: '12px', color: '#888' }}>
          💡 提示：试试输入 "画小猫"、"画太阳"、"画风景" 等命令
        </span>
      </div>
    </form>
  )
}
