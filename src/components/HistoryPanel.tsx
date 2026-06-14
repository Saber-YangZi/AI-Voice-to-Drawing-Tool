import { History } from 'lucide-react';
import { ImageHistoryItem } from '../types';

interface HistoryPanelProps {
  history: ImageHistoryItem[];
  onSelect: (item: ImageHistoryItem) => void;
}

export const HistoryPanel = ({ history, onSelect }: HistoryPanelProps) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-4xl mx-auto mt-6">
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <History className="text-indigo-500" size={20} />
          <h3 className="font-semibold text-gray-800">历史记录</h3>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {history.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelect(item)}
              className="flex-shrink-0 cursor-pointer group"
            >
              <div className="relative w-32 h-32 rounded-xl overflow-hidden border-2 border-transparent group-hover:border-indigo-500 transition-all">
                <img
                  src={item.imageUrl}
                  alt={item.prompt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                    点击查看
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2 max-w-32 truncate" title={item.prompt}>
                {item.prompt}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};