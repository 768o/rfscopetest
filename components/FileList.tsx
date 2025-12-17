import React, { useState, useEffect } from 'react';
import { ChevronLeft, RefreshCw, Download } from 'lucide-react';
import { Device, DeviceFile } from '../types';

interface FileListProps {
  device: Device;
  files: DeviceFile[];
  onBack: () => void;
  onAnalyze: (file: DeviceFile) => void;
  onDeleteFile: (fileId: string) => void;
}

export const FileList: React.FC<FileListProps> = ({ 
  device, 
  files, 
  onBack, 
  onAnalyze, 
  onDeleteFile 
}) => {
  const [isSyncing, setIsSyncing] = useState(true);

  // Simulate auto-sync on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSyncing(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleManualSync = () => {
    setIsSyncing(true);
    // Simulate network delay
    setTimeout(() => {
      setIsSyncing(false);
    }, 1500);
  };

  // Create reversed list for display (Descending order)
  const displayFiles = [...files].reverse();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
           <h2 className="text-2xl font-bold text-white tracking-tight">{device.name}</h2>
           <div className="flex items-center gap-2 mt-1">
             <span className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></span>
             <p className="text-gray-400 text-sm">
               {isSyncing ? '正在同步监测记录...' : `同步完成 / 共发现 ${files.length} 条记录`}
             </p>
           </div>
        </div>
      </div>

      <div className="bg-gray-800/30 rounded-xl border border-gray-700 overflow-hidden min-h-[400px] flex flex-col">
        {/* Header with Sync Button - Grid Layout */}
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-700 bg-gray-900/50 items-center">
           <div className="col-span-2 text-xs font-bold text-gray-400 uppercase tracking-wider pl-2">序号</div>
           <div className="col-span-4 text-xs font-bold text-gray-400 uppercase tracking-wider">监测时长</div>
           
           <div className="col-span-6 flex justify-end items-center">
             <button 
                onClick={handleManualSync}
                disabled={isSyncing}
                className="flex items-center gap-1.5 text-xs font-bold text-primary-500 hover:text-primary-400 transition-colors uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed group"
             >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
                同步刷新
             </button>
           </div>
        </div>

        {/* Content */}
        {isSyncing ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
             <div className="relative">
               <RefreshCw className="w-12 h-12 text-primary-500 animate-spin" />
               <div className="absolute inset-0 flex items-center justify-center">
                 <Download className="w-5 h-5 text-white" />
               </div>
             </div>
             <p className="text-gray-400 animate-pulse">正在从设备下载数据...</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-700/50">
            {displayFiles.length === 0 ? (
              <div className="p-8 text-center text-gray-500 italic">暂无记录文件</div>
            ) : (
              displayFiles.map((file, index) => {
                // Calculate original index (1-based) assuming descending display
                const serialNumber = files.length - index;
                
                return (
                  <div key={file.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-gray-800/50 transition-colors">
                    
                    {/* Serial Column */}
                    <div className="col-span-2 pl-2">
                      <span className="text-gray-500 font-mono text-sm">#{serialNumber}</span>
                    </div>

                    {/* Duration Column */}
                    <div className="col-span-4 flex items-center">
                      <span className="font-bold text-white text-lg block">{file.name}</span>
                    </div>

                    {/* Actions Column - Text Only Buttons */}
                    <div className="col-span-6 flex justify-end gap-3">
                      
                      <button 
                        onClick={() => alert(`数据内容预览:\n${file.content}`)}
                        className="px-4 py-1.5 bg-gray-700/50 hover:bg-gray-700 text-gray-300 border border-gray-600 rounded-md text-sm transition-all"
                        title="查看明细"
                      >
                        明细
                      </button>
                      
                      <button 
                        onClick={() => onDeleteFile(file.id)}
                        className="px-4 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 rounded-md text-sm transition-all"
                        title="删除"
                      >
                        删除
                      </button>

                      <button 
                        onClick={() => onAnalyze(file)}
                        className="px-4 py-1.5 bg-primary-600/20 hover:bg-primary-600/30 text-primary-400 border border-primary-600/50 rounded-md text-sm transition-all shadow-lg shadow-primary-900/10"
                        title="分析"
                      >
                        分析
                      </button>

                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};