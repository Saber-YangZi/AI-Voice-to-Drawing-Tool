import { useState, useCallback } from 'react'
import { DrawingCanvas } from './components/DrawingCanvas'
import { VoiceStatus } from './components/VoiceStatus'
import { CommandHistory } from './components/CommandHistory'
import { HelpPanel } from './components/HelpPanel'
import { TextCommandInput } from './components/TextCommandInput'
import { AIGeneratedImage } from './components/AIGeneratedImage'
import { LoadingIndicator } from './components/LoadingIndicator'
import { APIConfigGuide } from './components/APIConfigGuide'
import { useVoiceRecognition } from './hooks/useVoiceRecognition'
import { parseCommand } from './utils/commandParser'
import { generateImage, enhancePrompt, isAPIConfigured } from './services/imageGenerationService'
import type { Shape, ShapeType } from './types'

interface CommandRecord {
  text: string
  timestamp: Date
}

function App() {
  const [shapes, setShapes] = useState<Shape[]>([])
  const [commands, setCommands] = useState<CommandRecord[]>([])
  const [currentColor, setCurrentColor] = useState('#000000')
  const [currentTool, setCurrentTool] = useState<ShapeType>('line')
  const [redoStack, setRedoStack] = useState<Shape[][]>([])

  // AI绘图相关状态
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null)
  const [aiPrompt, setAiPrompt] = useState<string>('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationError, setGenerationError] = useState<string | null>(null)

  const handleCommand = useCallback(async (text: string) => {
    setCommands((prev) => [{ text, timestamp: new Date() }, ...prev])

    const action = parseCommand(text)
    if (!action) {
      return
    }

    // 处理AI绘图命令
    if (action.type === 'aiDraw' && action.prompt) {
      setIsGenerating(true)
      setGenerationError(null)
      setAiPrompt(action.prompt)

      // 增强提示词
      const enhancedPrompt = enhancePrompt(action.prompt)

      const result = await generateImage({ prompt: enhancedPrompt })

      setIsGenerating(false)

      if (result.success && result.imageUrl) {
        setAiImageUrl(result.imageUrl)
        setAiPrompt(enhancedPrompt)
      } else {
        setGenerationError(result.error || '生成失败')
      }
      return
    }

    switch (action.type) {
      case 'draw':
        if (action.shape) {
          setRedoStack([])
          const shape = action.shape
          setShapes((prev) => [...prev, shape])
        }
        break

      case 'clear':
        setRedoStack((prev) => [shapes, ...prev])
        setShapes([])
        setAiImageUrl(null)
        setAiPrompt('')
        break

      case 'undo':
        if (shapes.length > 0) {
          const newShapes = [...shapes]
          const removed = newShapes.pop()
          if (removed) {
            setRedoStack((prev) => [[...shapes], ...prev])
            setShapes(newShapes)
          }
        }
        break

      case 'redo':
        if (redoStack.length > 0) {
          const previousState = redoStack[0]
          setRedoStack((prev) => prev.slice(1))
          setShapes(previousState)
        }
        break

      case 'selectColor':
        if (action.color) {
          setCurrentColor(action.color)
        }
        break

      case 'selectTool':
        if (action.tool) {
          setCurrentTool(action.tool)
        }
        break
    }
  }, [shapes, redoStack])

  const { status, error, startListening, stopListening, isSupported } = useVoiceRecognition(handleCommand)

  const toggleListening = () => {
    if (status === 'listening') {
      stopListening()
    } else {
      startListening()
    }
  }

  return (
    <div style={{ minHeight: '100vh', padding: '20px' }}>
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        <header
          style={{
            textAlign: 'center',
            marginBottom: '30px',
          }}
        >
          <h1
            style={{
              fontSize: '36px',
              fontWeight: '700',
              color: '#fff',
              marginBottom: '10px',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
            }}
          >
            AI语音绘图工具
          </h1>
          <p style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '16px' }}>
            纯语音控制的创意绘图体验
          </p>
        </header>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '30px',
          }}
        >
          <VoiceStatus status={status} error={error} />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '30px',
          }}
        >
          <button
            onClick={toggleListening}
            disabled={!isSupported}
            style={{
              padding: '16px 48px',
              fontSize: '18px',
              fontWeight: '600',
              borderRadius: '50px',
              border: 'none',
              cursor: isSupported ? 'pointer' : 'not-allowed',
              backgroundColor: status === 'listening' ? '#f44336' : '#4CAF50',
              color: '#fff',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <span
              style={{
                fontSize: '24px',
              }}
            >
              {status === 'listening' ? '🔴' : '🎤'}
            </span>
            {status === 'listening' ? '停止聆听' : '开始聆听'}
          </button>
        </div>

        <TextCommandInput onSubmit={handleCommand} />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 320px',
            gap: '24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                padding: '20px',
                borderRadius: '12px',
              }}
            >
              {isGenerating ? (
                <LoadingIndicator message="正在使用AI生成图像，请稍候..." />
              ) : aiImageUrl ? (
                <AIGeneratedImage imageUrl={aiImageUrl} prompt={aiPrompt} />
              ) : !isAPIConfigured() ? (
                <APIConfigGuide />
              ) : (
                <>
                  {generationError && (
                    <div
                      style={{
                        padding: '16px',
                        backgroundColor: '#fff',
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                        color: '#d32f2f',
                        marginBottom: '20px',
                      }}
                    >
                      <strong>生成失败：</strong>{generationError}
                    </div>
                  )}
                  <DrawingCanvas shapes={shapes} />
                </>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-around',
                backgroundColor: '#fff',
                padding: '16px',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px', color: '#666' }}>当前颜色:</span>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: currentColor,
                    border: '2px solid #ddd',
                  }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px', color: '#666' }}>当前工具:</span>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>
                  {{
                    line: '直线',
                    rectangle: '矩形',
                    circle: '圆形',
                    triangle: '三角形',
                    ellipse: '椭圆',
                    animal: '动物',
                    portrait: '人像',
                    landscape: '风景',
                  }[currentTool]}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <HelpPanel />
            <CommandHistory commands={commands} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App