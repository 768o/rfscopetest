import React, { useState } from 'react';
import { Device, DeviceFile, ViewState } from './types';
import { DeviceList } from './components/DeviceList';
import { FileList } from './components/FileList';
import { AnalysisView } from './components/AnalysisView';

// Mock data generator for files
const generateMockFiles = (deviceId: string): DeviceFile[] => {
  return [
    {
      id: 'f1',
      name: '0小时50分钟',
      content: '600, 600, 595, 605, 600' // Periodic
    },
    {
      id: 'f2',
      name: '0小时02分钟',
      content: '2, 3, 1, 2, 4, 1, 3' // Noise
    },
    {
      id: 'f3',
      name: '0小时15分钟',
      content: '50, 120, 300, 20, 180, 45' // Irregular
    }
  ];
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('DEVICE_LIST');
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [currentFiles, setCurrentFiles] = useState<DeviceFile[]>([]);
  
  // For analysis
  const [analysisInitialData, setAnalysisInitialData] = useState<number[]>([]);
  const [analysisFileName, setAnalysisFileName] = useState<string>("");

  // Bluetooth Logic
  const handleAddDevice = async () => {
    try {
      // In a real app, we use navigator.bluetooth
      // For this demo, we mock the finding of "KD65"
      console.log("Requesting Bluetooth Device with namePrefix 'KD65'...");
      
      // Real code structure (commented out to avoid errors in environments without HW):
      /*
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'KD65' }],
        optionalServices: ['battery_service']
      });
      // connect...
      */
      
      // Mock result
      const newDevice: Device = {
        id: `dev_${Date.now()}`,
        name: 'KD65-Pro-Monitor',
        batteryLevel: Math.floor(Math.random() * 40) + 60,
        isConnected: true
      };
      
      setDevices(prev => [...prev, newDevice]);
    } catch (error) {
      console.error("Bluetooth Error:", error);
      alert("未找到设备或用户取消连接");
    }
  };

  const handleSelectDevice = (device: Device) => {
    setSelectedDevice(device);
    // Load files for this device
    setCurrentFiles(generateMockFiles(device.id));
    setCurrentView('FILE_LIST');
  };

  const handleDeleteDevice = (deviceId: string) => {
    setDevices(prev => prev.filter(d => d.id !== deviceId));
    if (selectedDevice?.id === deviceId) {
      setSelectedDevice(null);
      setCurrentView('DEVICE_LIST');
    }
  };

  // File Logic
  const handleDeleteFile = (fileId: string) => {
    setCurrentFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleAnalyzeFile = (file: DeviceFile) => {
    try {
        // Parse content: Comma separated string -> Interval Array -> Timestamp Array
        const parts = file.content.split(/[\s,\n]+/).filter(s => s.trim() !== '');
        const intervals = parts.map(p => parseFloat(p));
        
        // Convert intervals to cumulative timestamps (seconds)
        let cumulative = 0;
        const timestamps = intervals.map(interval => {
            cumulative += interval;
            return Number(cumulative.toFixed(3));
        });

        setAnalysisInitialData(timestamps);
        setAnalysisFileName(`监测时长 ${file.name}`);
        setCurrentView('ANALYSIS');
    } catch (e) {
        alert("文件格式无法解析");
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'DEVICE_LIST':
        return (
          <DeviceList 
            devices={devices}
            onAddDevice={handleAddDevice}
            onSelectDevice={handleSelectDevice}
            onDeleteDevice={handleDeleteDevice}
          />
        );
      case 'FILE_LIST':
        if (!selectedDevice) return null;
        return (
          <FileList 
            device={selectedDevice}
            files={currentFiles}
            onBack={() => setCurrentView('DEVICE_LIST')}
            onAnalyze={handleAnalyzeFile}
            onDeleteFile={handleDeleteFile}
          />
        );
      case 'ANALYSIS':
        return (
          <AnalysisView 
            onBack={() => {
                // If we came from a file, go back to file list. 
                // However, user might have used manual input inside analysis view.
                // We default to returning to file list if a device is selected, else home.
                setCurrentView(selectedDevice ? 'FILE_LIST' : 'DEVICE_LIST');
            }}
            initialData={analysisInitialData}
            initialFileName={analysisFileName}
          />
        );
      default:
        return <div>Unknown View</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans selection:bg-primary-500/30">
      
      {/* Header - Centered Title, Logo Removed */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 relative flex items-center justify-center">
          
          {/* Centered Title */}
          <h1 className="font-bold text-lg tracking-tight text-white">射频信号分析仪</h1>

          {/* Right aligned status - Absolutely positioned to not affect center alignment */}
          {selectedDevice && currentView !== 'DEVICE_LIST' && (
              <div className="absolute right-4 text-sm text-gray-400 font-mono hidden md:block">
                  已连接: <span className="text-primary-400">{selectedDevice.name}</span>
              </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {renderContent()}
      </main>

    </div>
  );
};

export default App;