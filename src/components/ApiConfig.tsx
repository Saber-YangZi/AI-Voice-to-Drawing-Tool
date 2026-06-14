import { useState, useEffect } from 'react';
import { Settings, Key, Eye, EyeOff, Save } from 'lucide-react';

interface ApiConfigProps {
  onApiKeySet: (apiKey: string) => void;
}

export const ApiConfig = ({ onApiKeySet }: ApiConfigProps) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('wanxiang_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      onApiKeySet(savedKey);
    }
  }, [onApiKeySet]);

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem('wanxiang_api_key', apiKey.trim());
      onApiKeySet(apiKey.trim());
      setIsExpanded(false);
    }
  };

  return (
    <div className="absolute top-4 right-4 z-50">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-3 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all border border-gray-100"
      >
        <Settings className="text-gray-600" size={20} />
      </button>

      {isExpanded && (
        <div className="mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 p-4">
          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Key size={16} />
            API配置
          </h4>
          <p className="text-sm text-gray-500 mb-3">
            请输入阿里云通义万相API Key:
          </p>
          <div className="relative mb-3">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-xxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 pr-10 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button
            onClick={handleSave}
            disabled={!apiKey.trim()}
            className={`w-full py-2 rounded-lg flex items-center justify-center gap-2 transition-colors ${
              apiKey.trim()
                ? 'bg-indigo-500 text-white hover:bg-indigo-600'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Save size={16} />
            保存配置
          </button>
          <p className="mt-3 text-xs text-gray-400">
            获取API Key: <a href="https://dashscope.console.aliyun.com/apiKey" target="_blank" className="text-indigo-500 hover:underline">阿里云百炼控制台</a>
          </p>
        </div>
      )}
    </div>
  );
};