import React, { useState, useRef } from 'react';
import { X, Play, Upload } from 'lucide-react';

interface ManualInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSimulate: (timestamps: number[]) => void;
}

export const ManualInputModal: React.FC<ManualInputModalProps> = ({ isOpen, onClose, onSimulate }) => {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSubmit = () => {
    setError(null);
    try {
      // Parse input: allows comma, newline, or space separated
      const parts = input.split(/[\s,\n]+/).filter(s => s.trim() !== '');
      
      if (parts.length === 0) {
        throw new Error("请输入数据。");
      }

      const intervals = parts.map(p => {
        const n = parseFloat(p);
        if (isNaN(n) || n < 0) throw new Error(`无效的数值格式: ${p}`);
        return n;
      });

      // 注意：这里不再排序，因为输入的是分段间隔，顺序代表了时间发生的先后顺序。
      // 将分段间隔 (Intervals) 转换为累计时间戳 (Cumulative Timestamps)
      // 例如输入: 60, 60, 60 -> 转换为: 60, 120, 180
      let cumulativeTime = 0;
      const timestamps = intervals.map(interval => {
        cumulativeTime += interval;
        return Number(cumulativeTime.toFixed(3));
      });

      onSimulate(timestamps);
      onClose();
      setInput('');
    } catch (err: any) {
      setError(err.message || "输入格式无效");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setInput(content);
        setError(null);
      }
    };
    reader.readAsText(file);
    // Reset the input so the same file can be selected again if needed
    e.target.value = '';
  };

  const loadExample = (type: 'periodic' | 'noise' | 'irregular' | 'periodic_noise') => {
    let data: number[] = [];
    if (type === 'periodic') {
      // 间隔模式：每次都是 600秒 左右，生成100条
      for (let i = 0; i < 100; i++) {
        const interval = 600 + (Math.random() * 10 - 5); // 600 +/- 5s
        data.push(Number(interval.toFixed(1)));
      }
    } else if (type === 'noise') {
      // 间隔模式：每次间隔 1-3秒，生成100条
      for (let i = 0; i < 100; i++) {
        const interval = 1 + Math.random() * 2;
        data.push(Number(interval.toFixed(1)));
      }
    } else if (type === 'periodic_noise') {
      // 间隔模式：90%以上是600秒，混合少量随机干扰
      for (let i = 0; i < 100; i++) {
        // 每12个信号插入一个噪音，保证噪音占比 < 10% (约8%)
        const isNoise = (i > 0 && i % 12 === 0);
        
        if (isNoise) {
            // 随机干扰值 20s - 300s
            const noise = 20 + Math.random() * 280;
            data.push(Number(noise.toFixed(1)));
        } else {
            // 正常信号
            const interval = 600 + (Math.random() * 10 - 5);
            data.push(Number(interval.toFixed(1)));
        }
      }
    } else {
      // 间隔模式：无规律间隔，生成100条
      for (let i = 0; i < 100; i++) {
        // 随机生成 5秒 到 300秒 之间的间隔
        const interval = 5 + Math.random() * 295;
        data.push(Number(interval.toFixed(1)));
      }
    }
    setInput(data.join(', '));
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-700 bg-gray-800/50">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
             <Play className="w-5 h-5 text-primary-500" /> 模拟分析模式
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6">
          <div className="flex justify-between items-end mb-2 gap-4">
             <p className="text-gray-400 text-sm">
                输入记录的<strong>分段间隔时间</strong>（秒）。<br/>
                即每次信号出现距离上一次信号的时间差。
             </p>
             <div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept=".txt" 
                  className="hidden" 
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded border border-gray-600 text-xs transition-colors whitespace-nowrap"
                >
                  <Upload className="w-3 h-3" /> 导入 TXT
                </button>
             </div>
          </div>
          
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full h-32 bg-black/50 border border-gray-700 rounded-lg p-3 text-white font-mono focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none transition-all resize-none"
            placeholder="例如: 60, 60, 60 (表示每60秒出现一次)"
          />
          
          {error && (
            <div className="mt-2 text-red-500 text-sm bg-red-900/20 p-2 rounded border border-red-900/50">
              错误: {error}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2">
            <span className="text-xs text-gray-500">快速加载预设数据（100条）：</span>
            <div className="grid grid-cols-2 gap-2">
                <button onClick={() => loadExample('periodic')} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded text-xs text-green-400 transition-colors">
                纯净定时 
                </button>
                <button onClick={() => loadExample('periodic_noise')} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded text-xs text-emerald-400 transition-colors font-bold border-emerald-500/30">
                含干扰定时 
                </button>
                <button onClick={() => loadExample('noise')} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded text-xs text-red-400 transition-colors">
                高频噪音 
                </button>
                <button onClick={() => loadExample('irregular')} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded text-xs text-yellow-400 transition-colors">
                无规律随机
                </button>
            </div>
          </div>
        </div>

        <div className="p-4 bg-gray-800/50 border-t border-gray-700 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-gray-300 hover:text-white font-medium text-sm">
            取消
          </button>
          <button onClick={handleSubmit} className="px-6 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-bold shadow-lg shadow-primary-500/20 transition-all text-sm">
            开始分析
          </button>
        </div>
      </div>
    </div>
  );
};