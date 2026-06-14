interface LoadingSpinnerProps {
  prompt: string;
  isModifying?: boolean;
}

export const LoadingSpinner = ({ prompt, isModifying = false }: LoadingSpinnerProps) => {
  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
        <div className="flex flex-col items-center justify-center">
          <div className="relative w-24 h-24 mb-6">
            <div className="absolute inset-0 border-4 border-indigo-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-transparent border-t-indigo-500 rounded-full animate-spin"></div>
            <div className="absolute inset-2 border-4 border-transparent border-b-violet-500 rounded-full animate-spin" style={{ animationDuration: '1.5s' }}></div>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {isModifying ? 'AI正在修改图像...' : 'AI正在创作中...'}
          </h3>
          <p className="text-gray-500 text-center max-w-md">
            {isModifying ? (
              <span className="text-violet-600 font-medium">{prompt}</span>
            ) : (
              <>
                正在根据您的描述生成图像:<br />
                <span className="text-indigo-600 font-medium">{prompt}</span>
              </>
            )}
          </p>
          <div className="mt-6 flex gap-2">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full ${isModifying ? 'bg-violet-500' : 'bg-indigo-500'}`}
                style={{ animation: `pulse 1.5s ease-in-out ${i * 0.15}s infinite` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};