import { useState, useCallback } from 'react';
import { Palette, Sparkles, RotateCcw } from 'lucide-react';
import { VoiceInput } from './components/VoiceInput';
import { ImageDisplay } from './components/ImageDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';
import { HistoryPanel } from './components/HistoryPanel';
import { generateImage, modifyImage } from './api/imageApi';
import { enhancePrompt } from './lib/promptEnhancer';
import { ImageHistoryItem } from './types';

function App() {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isModifying, setIsModifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ImageHistoryItem[]>([]);
  const [apiKey] = useState<string>(import.meta.env.VITE_WANXIANG_API_KEY || '');
  const [editHistory, setEditHistory] = useState<{ prompt: string; imageUrl: string }[]>([]);

  const handleGenerate = useCallback(async (prompt: string, isModify = false, baseImageUrl?: string) => {
    const loadingState = isModify ? 'isModifying' : 'isGenerating';
    
    if (loadingState === 'isModifying') {
      setIsModifying(true);
    } else {
      setIsGenerating(true);
    }
    
    setError(null);

    try {
      let response;
      
      if (isModify && baseImageUrl) {
        response = await modifyImage({
          imageUrl: baseImageUrl,
          prompt,
          changeType: 'replace',
        }, apiKey);
      } else {
        response = await generateImage({ prompt }, apiKey);
      }

      if (response.success && response.imageUrl) {
        if (isModify) {
          console.log('🔧 修改图像成功！');
          console.log('  旧图像URL:', currentImage?.substring(0, 80) + '...');
          console.log('  新图像URL:', response.imageUrl.substring(0, 80) + '...');
          console.log('  修改描述:', prompt);
        }
        setCurrentImage(response.imageUrl);

        if (!isModify) {
          setCurrentPrompt(prompt);
          setEditHistory([]);
        } else {
          setEditHistory((prev) => [...prev, { prompt, imageUrl: response.imageUrl }]);
        }

        const newHistoryItem: ImageHistoryItem = {
          id: Date.now().toString(),
          prompt: isModify ? `${currentPrompt} → ${prompt}` : prompt,
          imageUrl: response.imageUrl,
          createdAt: new Date().toLocaleString(),
        };
        setHistory((prev) => [newHistoryItem, ...prev]);
      } else {
        setError(response.error || (isModify ? '修改图像失败' : '生成图像失败'));
      }
    } catch (err) {
      setError(isModify ? '修改图像时发生错误' : '生成图像时发生错误');
    } finally {
      if (loadingState === 'isModifying') {
        setIsModifying(false);
      } else {
        setIsGenerating(false);
      }
    }
  }, [apiKey, currentPrompt]);

  const handleSubmit = useCallback(async (prompt: string) => {
    if (!prompt.trim()) return;

    // 用 qwen-turbo 增强提示词：修正语音识别错误、补全细节、统一风格
    const mode = currentImage ? 'modify' : 'generate' as const;
    console.log(`🧠 正在增强${mode === 'generate' ? '生成' : '修改'}提示词...`);
    const enhanced = apiKey
      ? await enhancePrompt(prompt, { mode, apiKey })
      : prompt; // 无 API Key 时跳过增强

    if (currentImage) {
      // 有当前图像 → 修改模式
      const originalUrl = currentImage.startsWith('/api/image-proxy?url=')
        ? decodeURIComponent(currentImage.replace('/api/image-proxy?url=', ''))
        : currentImage;
      await handleGenerate(enhanced, true, originalUrl);
    } else {
      // 无当前图像 → 生成模式
      await handleGenerate(enhanced);
    }
  }, [currentImage, apiKey, handleGenerate]);

  const handleSelectHistory = useCallback((item: ImageHistoryItem) => {
    setCurrentImage(item.imageUrl);
    setCurrentPrompt(item.prompt);
    setEditHistory([]);
  }, []);

  const handleRegenerate = useCallback(() => {
    if (currentPrompt) {
      handleGenerate(currentPrompt);
    }
  }, [currentPrompt, handleGenerate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 relative">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-xl">
              <Palette className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                AI语音绘图工具
              </h1>
              <p className="text-xs text-gray-500">用语音创造艺术，支持多次修改</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <section className="mb-8">
          <VoiceInput onGenerate={handleSubmit} isGenerating={isGenerating || isModifying} hasImage={!!currentImage} />
        </section>

        {error && (
          <div className="w-full max-w-4xl mx-auto mb-6">
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600">
              {error}
            </div>
          </div>
        )}

        {(isGenerating || isModifying) && (
          <section className="mb-6">
            <LoadingSpinner 
              prompt={isModifying ? '正在修改图像...' : currentPrompt} 
              isModifying={isModifying}
            />
          </section>
        )}

        {currentImage && !isGenerating && !isModifying && (
          <>
            <section className="mb-6">
              <ImageDisplay
                imageUrl={currentImage}
                prompt={currentPrompt}
                onModify={handleSubmit}
              />
            </section>

            {editHistory.length > 0 && (
              <section className="w-full max-w-4xl mx-auto mb-6">
                <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <RotateCcw size={18} className="text-indigo-500" />
                    修改历史
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {editHistory.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setCurrentImage(item.imageUrl);
                        }}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-sm transition-colors"
                      >
                        修改 #{index + 1}: {item.prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            <section className="w-full max-w-4xl mx-auto mb-6">
              <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={handleRegenerate}
                    className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl transition-colors flex items-center gap-2"
                  >
                    <RotateCcw size={18} />
                    重新生成
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {!currentImage && !isGenerating && !isModifying && (
          <section className="w-full max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-indigo-100 to-violet-100 rounded-full flex items-center justify-center">
                <Sparkles className="text-indigo-500" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">开始创作</h3>
              <p className="text-gray-500">
                输入图像描述或使用语音输入，让AI为您生成独特的艺术作品
              </p>
              <div className="mt-6 grid grid-cols-2 gap-4 max-w-xs mx-auto text-left">
                <div className="bg-indigo-50 rounded-lg p-3">
                  <div className="text-sm font-medium text-indigo-700 mb-1">生成图像</div>
                  <div className="text-xs text-indigo-500">输入描述生成新图像</div>
                </div>
                <div className="bg-violet-50 rounded-lg p-3">
                  <div className="text-sm font-medium text-violet-700 mb-1">修改图像</div>
                  <div className="text-xs text-violet-500">基于现有图像进行修改</div>
                </div>
              </div>
            </div>
          </section>
        )}

        <HistoryPanel history={history} onSelect={handleSelectHistory} />
      </main>

      <footer className="bg-white/50 border-t border-gray-100 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          AI语音绘图工具 - 集成阿里云通义万相，让创作更简单
        </div>
      </footer>
    </div>
  );
}

export default App;