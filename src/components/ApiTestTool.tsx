import { useState } from 'react';
import { Key, CheckCircle, XCircle, AlertCircle, ExternalLink } from 'lucide-react';

interface ApiTestResult {
  status: 'idle' | 'testing' | 'success' | 'error';
  message: string;
  details?: any;
}

export const ApiTestTool = () => {
  const [apiKey, setApiKey] = useState('');
  const [testResult, setTestResult] = useState<ApiTestResult>({ status: 'idle', message: '' });

  const testApiKey = async () => {
    if (!apiKey.trim()) {
      setTestResult({
        status: 'error',
        message: '请输入API Key',
      });
      return;
    }

    setTestResult({ status: 'testing', message: '正在测试API Key...' });

    try {
      const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json',
          'X-DashScope-Async': 'enable',
        },
        body: JSON.stringify({
          model: 'wanx2.1-t2i-turbo',
          input: {
            prompt: 'test',
          },
          parameters: {
            size: '1024*1024',
          },
        }),
      });

      console.log('测试响应状态:', response.status);
      const data = await response.json();
      console.log('测试响应数据:', data);

      if (response.ok) {
        setTestResult({
          status: 'success',
          message: 'API Key有效！可以正常使用。',
          details: data,
        });
      } else {
        let errorMessage = `API返回错误: ${response.status}`;
        
        if (response.status === 401) {
          errorMessage = 'API Key无效或已过期';
        } else if (response.status === 403) {
          errorMessage = '无权限访问。请检查：\n1. API Key是否正确\n2. 是否已开通通义万相服务\n3. 账户余额是否充足\n4. 免费密钥无法调用付费API';
        } else if (response.status === 429) {
          errorMessage = 'API调用频率超限，请稍后重试';
        } else if (data.message) {
          errorMessage = data.message;
        }

        setTestResult({
          status: 'error',
          message: errorMessage,
          details: data,
        });
      }
    } catch (error: any) {
      setTestResult({
        status: 'error',
        message: `网络错误: ${error.message}`,
      });
    }
  };

  const getStatusIcon = () => {
    switch (testResult.status) {
      case 'success':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'error':
        return <XCircle className="text-red-500" size={20} />;
      case 'testing':
        return <AlertCircle className="text-yellow-500 animate-pulse" size={20} />;
      default:
        return <Key className="text-gray-400" size={20} />;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <Key className="text-indigo-500" size={20} />
        <h3 className="font-semibold text-gray-800">API Key测试工具</h3>
      </div>

      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">
          输入API Key进行测试：
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-xxxxxxxxxxxxxxxx"
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={testApiKey}
            disabled={testResult.status === 'testing'}
            className={`px-4 py-2 rounded-lg transition-colors ${
              testResult.status === 'testing'
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-indigo-500 hover:bg-indigo-600 text-white'
            }`}
          >
            测试
          </button>
        </div>
      </div>

      {testResult.status !== 'idle' && (
        <div
          className={`p-4 rounded-lg ${
            testResult.status === 'success'
              ? 'bg-green-50 border border-green-200'
              : testResult.status === 'error'
              ? 'bg-red-50 border border-red-200'
              : 'bg-yellow-50 border border-yellow-200'
          }`}
        >
          <div className="flex items-start gap-2">
            {getStatusIcon()}
            <div className="flex-1">
              <p className={`text-sm ${
                testResult.status === 'success'
                  ? 'text-green-700'
                  : testResult.status === 'error'
                  ? 'text-red-700'
                  : 'text-yellow-700'
              }`}>
                {testResult.message}
              </p>
              {testResult.details && (
                <details className="mt-2">
                  <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                    查看详细信息
                  </summary>
                  <pre className="mt-2 text-xs text-gray-600 bg-white p-2 rounded overflow-auto max-h-40">
                    {JSON.stringify(testResult.details, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-700 mb-2">排查步骤：</h4>
        <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
          <li>确认API Key格式正确（以sk-开头）</li>
          <li>登录阿里云百炼控制台检查API Key</li>
          <li>确认已开通"通义万相"服务</li>
          <li>检查账户余额是否充足</li>
          <li>确认不是免费密钥（免费密钥有调用限制）</li>
        </ol>
        <a
          href="https://dashscope.console.aliyun.com/apiKey"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-sm text-indigo-500 hover:text-indigo-600"
        >
          前往阿里云百炼控制台
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
};
