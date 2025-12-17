import React, { useState, useEffect } from 'react';
import { FileInput, Clock, ChevronLeft } from 'lucide-react';
import { SignalData, AnalysisResult } from '../types';
import { formatTime, analyzeSignals } from '../utils/analysis';
import { AnalysisPanel } from './AnalysisPanel';
import { SignalChart } from './SignalChart';
import { ManualInputModal } from './ManualInputModal';

interface AnalysisViewProps {
  onBack: () => void;
  initialData?: number[]; // Timestamps in seconds
  initialFileName?: string;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ onBack, initialData, initialFileName }) => {
  // State
  const [signals, setSignals] = useState<SignalData[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult>(analyzeSignals([]));
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Load initial data if present
  useEffect(() => {
    if (initialData && initialData.length > 0) {
      handleSimulation(initialData);
    }
  }, [initialData]);

  // Manual Simulation / Load File Data
  const handleSimulation = (timestampsInSeconds: number[]) => {
    let simulatedLastTime = 0;
    const simulatedSignals: SignalData[] = timestampsInSeconds.map((ts, idx) => {
      const ms = ts * 1000;
      const interval = ms - simulatedLastTime;
      simulatedLastTime = ms;
      return {
        id: idx + 1,
        timestamp: ms,
        interval: interval,
        formattedTime: formatTime(ms)
      };
    });

    setSignals(simulatedSignals);
    setAnalysis(analyzeSignals(simulatedSignals));
  };

  return (
    <div className="w-full">
        {/* Header with Back Button and Actions */}
        <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4 overflow-hidden">
                <button 
                onClick={onBack}
                className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors shrink-0"
                >
                <ChevronLeft className="w-6 h-6" />
                </button>
                <div className="overflow-hidden">
                    <h2 className="text-base font-bold text-white tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
                        {initialFileName ? `分析: ${initialFileName}` : '信号模式分析'}
                    </h2>
                    <p className="text-sm text-gray-400 whitespace-nowrap">
                        {signals.length > 0 ? `共加载 ${signals.length} 条信号数据` : '请导入数据进行分析'}
                    </p>
                </div>
            </div>

            <button 
                onClick={() => setIsManualModalOpen(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-primary-900/20 transition-all active:scale-95 whitespace-nowrap shrink-0"
            >
                <FileInput className="w-4 h-4" /> 模拟数据
            </button>
        </div>

        {/* Analytics Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Data Log */}
          {/* Using max-h and flex to adapt to content while keeping scroll capability */}
          <div className="lg:col-span-1 bg-gray-800/30 rounded-xl border border-gray-800 flex flex-col max-h-[600px]">
             <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/20 rounded-t-xl">
               <h3 className="font-bold text-gray-300 flex items-center gap-2">
                 <Clock className="w-4 h-4" /> 信号日志
               </h3>
               <span className="bg-gray-800 text-gray-400 text-xs px-2 py-1 rounded">
                 计数: {signals.length}
               </span>
             </div>
             
             <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent min-h-[200px]">
               {signals.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-gray-600 text-sm italic p-8">
                   暂无数据。<br/>请点击右上角导入。
                 </div>
               ) : (
                 signals.map((s) => (
                   <div key={s.id} className="bg-gray-900/50 p-3 rounded border border-gray-800/50 flex justify-between items-center text-sm group hover:bg-gray-800 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-gray-500 text-xs font-mono w-8">#{s.id}</span>
                        <span className="text-gray-200 font-mono">{s.formattedTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 uppercase tracking-wide group-hover:text-gray-400">间隔</span>
                        <span className={`${s.interval === 0 ? 'text-gray-500' : 'text-primary-400'} font-mono font-bold`}>
                          {s.interval === 0 ? '--' : `${(s.interval / 1000).toFixed(2)}秒`}
                        </span>
                      </div>
                   </div>
                 ))
               )}
             </div>
          </div>

          {/* Right Column: Analysis & Visualization */}
          <div className="lg:col-span-2 space-y-6">
            
            <AnalysisPanel result={analysis} />
            <SignalChart data={signals} avgInterval={analysis.avgInterval} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
              <div className="bg-gray-900/30 p-3 rounded border border-gray-800">
                <strong className="text-red-400 block mb-1">环境复杂请重新监测</strong>
                信号频率过高（平均 &lt; 5秒）。环境可能拥挤或存在持续信号源。
              </div>
              <div className="bg-gray-900/30 p-3 rounded border border-gray-800">
                 <strong className="text-green-400 block mb-1">存在定时工作的设备</strong>
                 检测到稳定的时间间隔（例如：10分钟 ±10秒）。
              </div>
              <div className="bg-gray-900/30 p-3 rounded border border-gray-800">
                 <strong className="text-yellow-400 block mb-1">无明显定时规律</strong>
                 信号随机出现，无明显模式。可能是人为触发或间歇性干扰。
              </div>
            </div>

          </div>

        </section>

      <ManualInputModal 
        isOpen={isManualModalOpen} 
        onClose={() => setIsManualModalOpen(false)} 
        onSimulate={handleSimulation} 
      />
    </div>
  );
};