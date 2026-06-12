import { useState } from 'react'

interface AIGeneratedImageProps {
  imageUrl: string
  prompt?: string
}

export function AIGeneratedImage({ imageUrl, prompt }: AIGeneratedImageProps) {
  const [scale, setScale] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showFullscreen, setShowFullscreen] = useState(false)

  // 放大图像
  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.25, 3))
  }

  // 缩小图像
  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.25, 0.5))
  }

  // 重置缩放
  const handleReset = () => {
    setScale(1)
  }

  // 保存图像
  const handleSave = async () => {
    try {
      setIsLoading(true)
      const link = document.createElement('a')
      link.href = imageUrl
      link.download = `AI生成的图像-${Date.now()}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('保存失败:', error)
      alert('保存失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  // 在新窗口打开
  const handleOpenInNewTab = () => {
    window.open(imageUrl, '_blank')
  }

  return (
    <>
      <div
        style={{
          backgroundColor: '#fff',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        }}
      >
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#333' }}>
          🎨 AI生成的图像
        </h3>

        {/* 图像显示区域 */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            minHeight: '400px',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            overflow: 'hidden',
            backgroundColor: '#f5f5f5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={imageUrl}
            alt="AI生成的图像"
            style={{
              maxWidth: '100%',
              maxHeight: '600px',
              transform: `scale(${scale})`,
              transition: 'transform 0.3s ease',
              cursor: 'pointer',
            }}
            onClick={() => setShowFullscreen(true)}
          />
        </div>

        {/* 提示词显示 */}
        {prompt && (
          <div
            style={{
              marginTop: '12px',
              padding: '12px',
              backgroundColor: '#f5f5f5',
              borderRadius: '6px',
              fontSize: '14px',
              color: '#666',
            }}
          >
            <strong>提示词：</strong>{prompt}
          </div>
        )}

        {/* 控制按钮 */}
        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <button
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #ddd',
              backgroundColor: '#fff',
              cursor: scale <= 0.5 ? 'not-allowed' : 'pointer',
              opacity: scale <= 0.5 ? 0.5 : 1,
              transition: 'all 0.2s',
            }}
            title="缩小"
          >
            🔍- 缩小
          </button>

          <button
            onClick={handleReset}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #ddd',
              backgroundColor: '#fff',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            title="重置"
          >
            ↺ 重置
          </button>

          <button
            onClick={handleZoomIn}
            disabled={scale >= 3}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #ddd',
              backgroundColor: '#fff',
              cursor: scale >= 3 ? 'not-allowed' : 'pointer',
              opacity: scale >= 3 ? 0.5 : 1,
              transition: 'all 0.2s',
            }}
            title="放大"
          >
            🔍+ 放大
          </button>

          <button
            onClick={handleSave}
            disabled={isLoading}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#4CAF50',
              color: '#fff',
              cursor: isLoading ? 'wait' : 'pointer',
              transition: 'all 0.2s',
            }}
            title="保存图像"
          >
            💾 {isLoading ? '保存中...' : '保存'}
          </button>

          <button
            onClick={handleOpenInNewTab}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#2196F3',
              color: '#fff',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            title="在新标签页打开"
          >
            🌐 新窗口
          </button>

          <button
            onClick={() => setShowFullscreen(true)}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#9C27B0',
              color: '#fff',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            title="全屏查看"
          >
            ⛶ 全屏
          </button>

          <span
            style={{
              marginLeft: 'auto',
              padding: '8px 12px',
              fontSize: '12px',
              color: '#999',
              fontWeight: '600',
            }}
          >
            缩放: {Math.round(scale * 100)}%
          </span>
        </div>

        {/* 使用提示 */}
        <div
          style={{
            marginTop: '12px',
            fontSize: '12px',
            color: '#888',
          }}
        >
          💡 提示：点击图像可全屏查看，支持鼠标滚轮缩放
        </div>
      </div>

      {/* 全屏查看 */}
      {showFullscreen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setShowFullscreen(false)}
        >
          <img
            src={imageUrl}
            alt="全屏查看"
            style={{
              maxWidth: '90vw',
              maxHeight: '90vh',
              objectFit: 'contain',
            }}
          />
          <button
            onClick={() => setShowFullscreen(false)}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#fff',
              color: '#333',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            ✕ 关闭
          </button>
        </div>
      )}
    </>
  )
}
