import { useState, useEffect } from 'react';
import { Mic, MicOff, Send, RefreshCw } from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

interface VoiceInputProps {
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
  hasImage?: boolean;
}

export const VoiceInput = ({ onGenerate, isGenerating, hasImage = false }: VoiceInputProps) => {
  const mode = hasImage ? 'modify' : 'generate';
  const [inputText, setInputText] = useState('');
  
  const {
    isListening,
    transcript,
    isFinished,
    error,
    startListening,
    stopListening,
    isSupported,
    resetTranscript,
  } = useSpeechRecognition();

  const displayText = transcript || inputText;

  useEffect(() => {
    if (!isGenerating && isFinished) {
      setInputText('');
      resetTranscript();
    }
  }, [isGenerating, isFinished, resetTranscript]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
  };

  const handleSubmit = () => {
    const textToSubmit = transcript.trim() || inputText.trim();
    if (textToSubmit) {
      onGenerate(textToSubmit);
      setInputText('');
      resetTranscript();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        {/* 模式指示器 */}
        <div className="flex items-center gap-2 mb-3">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            mode === 'modify'
              ? 'bg-amber-100 text-amber-700'
              : 'bg-indigo-100 text-indigo-700'
          }`}>
            {mode === 'modify' ? '🖊️ 修改模式' : '🎨 生成模式'}
          </span>
          <span className="text-xs text-gray-400">
            {mode === 'modify'
              ? '语音描述要修改的细节'
              : '语音描述想要生成的图像'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <textarea
              className="w-full h-20 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-700 placeholder-gray-400"
              placeholder={
                mode === 'modify'
                  ? '输入修改描述或点击麦克风进行语音输入（如：把天空改成日落色）...'
                  : '输入图像描述或点击麦克风进行语音输入...'
              }
              value={displayText}
              onChange={handleTextChange}
              onKeyPress={handleKeyPress}
              disabled={isListening}
            />
          </div>
          <div className="flex flex-col gap-2">
            {isSupported ? (
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={isGenerating}
                className={`p-4 rounded-xl transition-all duration-300 ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-indigo-500 text-white hover:bg-indigo-600'
                } ${isGenerating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {isListening ? <MicOff size={24} /> : <Mic size={24} />}
              </button>
            ) : (
              <button
                disabled
                className="p-4 rounded-xl bg-gray-200 text-gray-400 cursor-not-allowed"
              >
                <Mic size={24} />
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={!displayText.trim() || isGenerating}
              className={`p-4 rounded-xl transition-all duration-300 ${
                displayText.trim() && !isGenerating
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isGenerating ? <RefreshCw size={24} className="animate-spin" /> : <Send size={24} />}
            </button>
          </div>
        </div>
        {error && (
          <div className="mt-3 text-red-500 text-sm flex items-center gap-2">
            <span className="text-red-400">!</span>
            {error}
          </div>
        )}
        {isListening && (
          <div className="mt-3 flex items-center gap-2 text-indigo-500">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-sm">正在倾听...</span>
          </div>
        )}
        {isFinished && transcript && !isGenerating && (
          <div className="mt-3 text-green-500 text-sm flex items-center gap-2">
            <span className="text-green-400">✓</span>
            语音识别完成
          </div>
        )}
        {!isSupported && (
          <div className="mt-3 text-gray-400 text-sm">
            您的浏览器不支持语音识别功能，请使用文字输入
          </div>
        )}
      </div>
    </div>
  );
};