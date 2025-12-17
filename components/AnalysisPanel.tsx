import React from 'react';
import { Activity, Radio, AlertTriangle, CheckCircle } from 'lucide-react';
import { AnalysisResult, DetectionType } from '../types';

interface AnalysisPanelProps {
  result: AnalysisResult;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ result }) => {
  const getIcon = () => {
    switch (result.type) {
      case DetectionType.PERIODIC: return <CheckCircle className="w-8 h-8 text-green-500" />;
      case DetectionType.NOISE: return <Activity className="w-8 h-8 text-red-500" />;
      case DetectionType.IRREGULAR: return <AlertTriangle className="w-8 h-8 text-yellow-500" />;
      default: return <Radio className="w-8 h-8 text-gray-400" />;
    }
  };

  const getBorderColor = () => {
    switch (result.type) {
      case DetectionType.PERIODIC: return 'border-green-500/50 bg-green-900/10';
      case DetectionType.NOISE: return 'border-red-500/50 bg-red-900/10';
      case DetectionType.IRREGULAR: return 'border-yellow-500/50 bg-yellow-900/10';
      default: return 'border-gray-700 bg-gray-800/50';
    }
  };

  return (
    <div className={`rounded-xl border-2 p-6 flex flex-col items-center text-center transition-all duration-300 ${getBorderColor()}`}>
      <div className="mb-4 p-3 bg-gray-900 rounded-full shadow-lg border border-gray-700">
        {getIcon()}
      </div>
      
      <h2 className={`text-2xl font-bold mb-2 ${result.color}`}>
        {result.title}
      </h2>
      
      <p className="text-gray-300 mb-6 text-sm leading-relaxed max-w-xs">
        {result.description}
      </p>

      {result.type !== DetectionType.INSUFFICIENT && (
        <div className="w-full grid grid-cols-2 gap-4 mt-auto">
           <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700/50">
             <span className="block text-xs text-gray-500 uppercase font-bold tracking-wider">平均间隔</span>
             <span className="text-lg font-mono text-white">{result.avgInterval.toFixed(1)}秒</span>
           </div>
           <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700/50">
             <span className="block text-xs text-gray-500 uppercase font-bold tracking-wider">置信度</span>
             <span className="text-lg font-mono text-white">{result.confidence}%</span>
           </div>
        </div>
      )}
    </div>
  );
};