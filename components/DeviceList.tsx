import React, { useState, useEffect } from 'react';
import { Bluetooth, Trash2, ChevronRight, Plus, Smartphone } from 'lucide-react';
import { Device } from '../types';

interface DeviceListProps {
  devices: Device[];
  onAddDevice: () => void;
  onSelectDevice: (device: Device) => void;
  onDeleteDevice: (deviceId: string) => void;
}

// Custom 4-bar Battery Icon Component
const BatteryIcon = ({ level }: { level: number }) => {
  // Determine color based on level
  let colorClass = 'bg-primary-500';
  if (level <= 20) colorClass = 'bg-red-500';
  else if (level <= 50) colorClass = 'bg-yellow-500';

  return (
    <div className="flex items-center" title={`电量: ${level}%`}>
      <div className="relative w-7 h-3.5 border border-gray-500 rounded-sm p-[1px] flex gap-[1px]">
        {/* Positive terminal nib */}
        <div className="absolute -right-[3px] top-[3px] bottom-[3px] w-[2px] bg-gray-500 rounded-r-[1px]" />

        {/* 4 Bars */}
        <div className={`flex-1 rounded-[0.5px] ${level > 10 ? colorClass : 'bg-transparent'}`} />
        <div className={`flex-1 rounded-[0.5px] ${level > 35 ? colorClass : 'bg-transparent'}`} />
        <div className={`flex-1 rounded-[0.5px] ${level > 60 ? colorClass : 'bg-transparent'}`} />
        <div className={`flex-1 rounded-[0.5px] ${level > 85 ? colorClass : 'bg-transparent'}`} />
      </div>
    </div>
  );
};

// Banner/Carousel Component
const BannerCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const slides = [
    {
      id: 1,
      bg: 'bg-gradient-to-r from-blue-900 to-indigo-900',
      title: 'KD65 Pro 系列',
      subtitle: '新一代高精度射频监测设备',
      tag: '新品上市'
    },
    {
      id: 2,
      bg: 'bg-gradient-to-r from-emerald-900 to-teal-900',
      title: '固件更新 v2.1',
      subtitle: '提升20%的信号捕获灵敏度',
      tag: '重要更新'
    },
    {
      id: 3,
      bg: 'bg-gradient-to-r from-purple-900 to-pink-900',
      title: '专业数据分析服务',
      subtitle: '云端同步，AI 智能识别模式',
      tag: '高级功能'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="w-full h-40 md:h-48 rounded-2xl overflow-hidden relative shadow-2xl mb-8 group">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out flex flex-col justify-center px-8 md:px-12 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          } ${slide.bg}`}
        >
          <span className="inline-block px-2 py-1 bg-white/10 backdrop-blur-sm rounded text-xs text-white/90 w-fit mb-2 border border-white/20">
            {slide.tag}
          </span>
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-1 tracking-tight">{slide.title}</h3>
          <p className="text-gray-300 text-sm md:text-base">{slide.subtitle}</p>
        </div>
      ))}
      
      {/* Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            className={`w-2 h-2 rounded-full transition-all ${
              idx === currentSlide ? 'bg-white w-4' : 'bg-white/40 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export const DeviceList: React.FC<DeviceListProps> = ({ 
  devices, 
  onAddDevice, 
  onSelectDevice, 
  onDeleteDevice 
}) => {
  return (
    <div className="max-w-3xl mx-auto">
      
      {/* Top Banner Carousel */}
      <BannerCarousel />

      <div className="flex justify-between items-center mb-6 px-1">
        <h2 className="text-xl font-bold text-white tracking-tight">我的设备</h2>
        <button 
          onClick={onAddDevice}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-primary-900/20 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" /> 添加
        </button>
      </div>

      <div className="space-y-3">
        {devices.length === 0 ? (
          <div className="text-center py-12 bg-gray-800/30 rounded-2xl border border-gray-800 border-dashed">
            <Bluetooth className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">暂无连接设备</p>
          </div>
        ) : (
          devices.map((device) => (
            <div 
              key={device.id} 
              className="bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 flex items-center justify-between hover:border-gray-600 hover:bg-gray-800/80 transition-all group"
            >
              {/* Left: Icon & Name */}
              <div className="flex items-center gap-3 overflow-hidden mr-4">
                <div className={`p-2 rounded-lg shrink-0 ${device.isConnected ? 'bg-primary-500/10 text-primary-500' : 'bg-gray-700 text-gray-400'}`}>
                  <Smartphone className="w-5 h-5" />
                </div>
                
                <div className="flex flex-col min-w-0">
                   <h3 className="font-bold text-white text-base truncate pr-2 leading-tight">
                     {device.name}
                   </h3>
                   <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${device.isConnected ? 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]' : 'bg-gray-500'}`}></span>
                      {device.isConnected ? '已连接' : '离线'}
                   </div>
                </div>
              </div>

              {/* Right: Actions & Battery */}
              <div className="flex items-center gap-3 shrink-0">
                {/* Battery Icon */}
                {device.isConnected && (
                  <div className="mr-1">
                    <BatteryIcon level={device.batteryLevel} />
                  </div>
                )}

                {/* Enter Button (Compact) */}
                <button 
                  onClick={() => onSelectDevice(device)}
                  className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-md font-medium transition-colors whitespace-nowrap"
                >
                  进入
                </button>

                {/* Delete Button */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDevice(device.id);
                  }}
                  className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                  title="删除设备"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};