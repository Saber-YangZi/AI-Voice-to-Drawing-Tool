import { useState, useRef, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Download, Edit3, Move, Crop, Undo2, Redo2, Sun, Contrast, Maximize2, Minimize2 } from 'lucide-react';

interface ImageDisplayProps {
  imageUrl: string;
  prompt: string;
  onModify: (newPrompt: string) => void;
}

export const ImageDisplay = ({ imageUrl, prompt, onModify }: ImageDisplayProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  // 用 ref 保存当前 blob URL，供 cleanup 使用（避免 effect 依赖 blobUrl 引发无限循环）
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(false);

    // 清理上一次的 blob URL
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }

    const loadImage = async () => {
      try {
        console.log('尝试加载图片:', imageUrl);

        const response = await fetch(imageUrl);
        console.log('fetch响应状态:', response.status);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const blob = await response.blob();
        console.log('获取到blob:', blob.type, blob.size);

        const url = URL.createObjectURL(blob);
        console.log('创建的blob URL:', url);

        blobUrlRef.current = url;
        setBlobUrl(url);

        const img = new Image();
        img.onload = () => {
          console.log('图片加载成功');
          setIsLoading(false);
          setLoadError(false);
        };
        img.onerror = () => {
          console.error('图片加载失败');
          setIsLoading(false);
          setLoadError(true);
        };
        img.src = url;
      } catch (error) {
        console.error('图片加载异常:', error);
        setIsLoading(false);
        setLoadError(true);
      }
    };

    loadImage();

    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [imageUrl]); // 只依赖 imageUrl，内部用 ref 跟踪 blobUrl 避免无限循环
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [history, setHistory] = useState<{ scale: number; rotation: number; position: { x: number; y: number }; brightness: number; contrast: number }[]>([{ scale: 1, rotation: 0, position: { x: 0, y: 0 }, brightness: 100, contrast: 100 }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [modifyPrompt, setModifyPrompt] = useState('');
  const [showModifyModal, setShowModifyModal] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const saveToHistory = useCallback(() => {
    const newState = { scale, rotation, position, brightness, contrast };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newState);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [scale, rotation, position, brightness, contrast, history, historyIndex]);

  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.25, 5));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.25, 0.25));
  }, []);

  const handleReset = useCallback(() => {
    saveToHistory();
    setScale(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
    setBrightness(100);
    setContrast(100);
  }, [saveToHistory]);

  const handleRotate = useCallback(() => {
    saveToHistory();
    setRotation((prev) => prev + 90);
  }, [saveToHistory]);

  const handleRotateCCW = useCallback(() => {
    saveToHistory();
    setRotation((prev) => prev - 90);
  }, [saveToHistory]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true);
      setLastPosition({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  }, [scale, position]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - lastPosition.x,
        y: e.clientY - lastPosition.y,
      });
    }
  }, [isDragging, lastPosition]);

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      saveToHistory();
      setIsDragging(false);
    }
  }, [isDragging, saveToHistory]);

  // 用非 passive 的 wheel 监听器来支持 preventDefault（React 默认 passive）
  useEffect(() => {
    const container = imageContainerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setScale((prev) => Math.min(Math.max(prev + delta, 0.25), 5));
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, []);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      setScale(prevState.scale);
      setRotation(prevState.rotation);
      setPosition(prevState.position);
      setBrightness(prevState.brightness);
      setContrast(prevState.contrast);
      setHistoryIndex(historyIndex - 1);
    }
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setScale(nextState.scale);
      setRotation(nextState.rotation);
      setPosition(nextState.position);
      setBrightness(nextState.brightness);
      setContrast(nextState.contrast);
      setHistoryIndex(historyIndex + 1);
    }
  }, [history, historyIndex]);

  const handleBrightnessChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    saveToHistory();
    setBrightness(Number(e.target.value));
  }, [saveToHistory]);

  const handleContrastChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    saveToHistory();
    setContrast(Number(e.target.value));
  }, [saveToHistory]);

  const handleDownload = useCallback(async () => {
    try {
      let blob;
      if (imageUrl.startsWith('data:')) {
        const response = await fetch(imageUrl);
        blob = await response.blob();
      } else {
        const response = await fetch(imageUrl);
        blob = await response.blob();
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-image-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('下载失败:', error);
    }
  }, [imageUrl]);

  const handleFullscreen = useCallback(() => {
    const container = imageContainerRef.current;
    if (container) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        container.requestFullscreen();
      }
    }
  }, []);

  const handleApplyModify = useCallback(() => {
    if (modifyPrompt.trim()) {
      onModify(modifyPrompt);
      setShowModifyModal(false);
      setModifyPrompt('');
    }
  }, [modifyPrompt, onModify]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'z':
          if (e.shiftKey) {
            handleRedo();
          } else {
            handleUndo();
          }
          break;
        case '+':
        case '=':
          handleZoomIn();
          break;
        case '-':
          handleZoomOut();
          break;
        case '0':
          handleReset();
          break;
      }
    }
  }, [handleUndo, handleRedo, handleZoomIn, handleZoomOut, handleReset]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Edit3 className="text-white" size={20} />
              <h3 className="text-white font-semibold">生成结果</h3>
            </div>
            <button
              onClick={() => setShowModifyModal(true)}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <Edit3 size={16} />
              修改图像
            </button>
          </div>
        </div>

        <div className="p-6">
          <p className="text-gray-600 text-sm mb-4">描述: {prompt}</p>

          <div
            ref={imageContainerRef}
            className="relative bg-gray-100 rounded-xl overflow-hidden cursor-move select-none"
            style={{ height: '500px' }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            tabIndex={0}
            onKeyDown={handleKeyDown}
          >
            <div
              className="absolute inset-0 flex items-center justify-center transition-transform duration-100"
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
              }}
            >
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
                </div>
              ) : loadError ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <div className="text-6xl mb-4">📷</div>
                  <p className="text-sm">图片加载失败</p>
                  <p className="text-xs text-gray-400 mt-1">请检查网络连接或尝试刷新页面</p>
                  <button 
                    onClick={() => window.location.reload()}
                    className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                  >
                    刷新页面
                  </button>
                </div>
              ) : (
                <img
                  src={blobUrl || imageUrl}
                  alt="生成的图像"
                  className="max-w-full max-h-full object-contain"
                  style={{
                    filter: `brightness(${brightness}%) contrast(${contrast}%)`,
                    transition: 'filter 0.3s ease-out',
                  }}
                />
              )}
            </div>

            {scale > 1 && (
              <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                {Math.round(scale * 100)}%
              </div>
            )}

            {isDragging && (
              <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2">
                <Move size={14} />
                拖拽中...
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <div className="flex items-center gap-1">
              <button
                onClick={handleUndo}
                disabled={historyIndex === 0}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="撤销 (Ctrl+Z)"
              >
                <Undo2 size={18} className="text-gray-600" />
              </button>
              <button
                onClick={handleRedo}
                disabled={historyIndex === history.length - 1}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="重做 (Ctrl+Shift+Z)"
              >
                <Redo2 size={18} className="text-gray-600" />
              </button>
            </div>

            <div className="w-px h-6 bg-gray-200" />

            <div className="flex items-center gap-1">
              <button
                onClick={handleZoomOut}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="缩小 (Ctrl+-)"
              >
                <ZoomOut size={18} className="text-gray-600" />
              </button>
              <span className="text-sm text-gray-500 w-12 text-center">{Math.round(scale * 100)}%</span>
              <button
                onClick={handleZoomIn}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="放大 (Ctrl+=)"
              >
                <ZoomIn size={18} className="text-gray-600" />
              </button>
            </div>

            <div className="w-px h-6 bg-gray-200" />

            <div className="flex items-center gap-1">
              <button
                onClick={handleRotateCCW}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="逆时针旋转90°"
              >
                <RotateCcw size={18} className="text-gray-600" style={{ transform: 'scaleX(-1)' }} />
              </button>
              <button
                onClick={handleRotate}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="顺时针旋转90°"
              >
                <RotateCcw size={18} className="text-gray-600" />
              </button>
            </div>

            <div className="w-px h-6 bg-gray-200" />

            <button
              onClick={handleReset}
              className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              title="重置 (Ctrl+0)"
            >
              <Crop size={18} className="text-gray-600" />
            </button>

            <div className="w-px h-6 bg-gray-200" />

            <button
              onClick={handleFullscreen}
              className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              title="全屏"
            >
              <Maximize2 size={18} className="text-gray-600" />
            </button>

            <div className="w-px h-6 bg-gray-200" />

            <button
              onClick={handleDownload}
              className="p-2.5 bg-green-500 hover:bg-green-600 rounded-lg transition-colors"
              title="保存图片"
            >
              <Download size={18} className="text-white" />
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Sun size={18} className="text-yellow-500" />
                <div className="flex-1">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>亮度</span>
                    <span>{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={brightness}
                    onChange={handleBrightnessChange}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Contrast size={18} className="text-gray-600" />
                <div className="flex-1">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>对比度</span>
                    <span>{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={contrast}
                    onChange={handleContrastChange}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 text-xs text-gray-400 text-center">
            <span className="mr-4">拖拽: 移动图像</span>
            <span className="mr-4">滚轮: 缩放</span>
            <span>Ctrl+Z: 撤销</span>
          </div>
        </div>
      </div>

      {showModifyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">修改图像</h3>
            <p className="text-sm text-gray-500 mb-4">
              基于当前图像进行修改，输入修改描述：
            </p>
            <textarea
              className="w-full h-24 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-700"
              placeholder="例如：将天空改为日落颜色，添加一些云朵..."
              value={modifyPrompt}
              onChange={(e) => setModifyPrompt(e.target.value)}
            />
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setShowModifyModal(false)}
                className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleApplyModify}
                disabled={!modifyPrompt.trim()}
                className={`flex-1 py-2 rounded-lg transition-colors ${
                  modifyPrompt.trim()
                    ? 'bg-indigo-500 hover:bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                应用修改
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};