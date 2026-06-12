interface LoadingIndicatorProps {
  message?: string
}

export function LoadingIndicator({ message = '正在生成图像，请稍候...' }: LoadingIndicatorProps) {
  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '40px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          width: '60px',
          height: '60px',
          border: '4px solid #e0e0e0',
          borderTopColor: '#4a6cf7',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      />
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
      <p
        style={{
          marginTop: '20px',
          fontSize: '16px',
          color: '#666',
        }}
      >
        {message}
      </p>
      <p
        style={{
          marginTop: '10px',
          fontSize: '14px',
          color: '#999',
        }}
      >
        通常需要 5-10 秒
      </p>
    </div>
  )
}
