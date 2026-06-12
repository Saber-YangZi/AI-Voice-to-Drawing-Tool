export function APIConfigGuide() {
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
        ⚙️ API配置说明
      </h3>

      <div
        style={{
          padding: '16px',
          backgroundColor: '#fff3cd',
          borderRadius: '8px',
          border: '1px solid #ffc107',
          marginBottom: '16px',
        }}
      >
        <p style={{ fontSize: '14px', color: '#856404', margin: '0' }}>
          <strong>⚠️ 重要：</strong>AI图像生成功能需要配置阿里云百炼API密钥才能使用
        </p>
      </div>

      <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.8' }}>
        <p style={{ marginBottom: '12px' }}>
          <strong>步骤 1：获取API密钥</strong>
        </p>
        <ol style={{ marginLeft: '20px', marginBottom: '16px' }}>
          <li>访问 <a href="https://bailian.console.aliyun.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#4a6cf7' }}>阿里云百炼平台</a></li>
          <li>注册/登录阿里云账号</li>
          <li>在控制台中开通"图像生成"服务</li>
          <li>获取API密钥（API-KEY）</li>
        </ol>

        <p style={{ marginBottom: '12px' }}>
          <strong>步骤 2：配置环境变量</strong>
        </p>
        <p style={{ marginBottom: '8px' }}>在项目根目录创建 <code style={{ backgroundColor: '#f5f5f5', padding: '2px 6px', borderRadius: '4px' }}>.env</code> 文件：</p>
        <pre
          style={{
            backgroundColor: '#2d2d2d',
            color: '#f8f8f2',
            padding: '16px',
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '13px',
            marginBottom: '16px',
          }}
        >
{`# 阿里云百炼 API 密钥
VITE_DASHSCOPE_API_KEY=your_api_key_here

# API地址（可选，使用默认值可以省略）
VITE_DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/api/v1`}
        </pre>

        <p style={{ marginBottom: '12px' }}>
          <strong>步骤 3：重启应用</strong>
        </p>
        <p>配置完成后，重启开发服务器：</p>
        <pre
          style={{
            backgroundColor: '#2d2d2d',
            color: '#f8f8f2',
            padding: '16px',
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '13px',
          }}
        >
{`npm run dev`}
        </pre>
      </div>

      <div
        style={{
          marginTop: '16px',
          padding: '12px',
          backgroundColor: '#e3f2fd',
          borderRadius: '8px',
          fontSize: '13px',
          color: '#1565c0',
        }}
      >
        💡 <strong>提示：</strong>API密钥是免费的，阿里云百炼每月提供一定的免费调用额度，足以用于学习和测试
      </div>
    </div>
  )
}
