export interface SignalData {
  id: number;
  timestamp: number; // Total elapsed time in milliseconds when signal occurred
  interval: number; // Time difference from previous signal (or start) in milliseconds
  formattedTime: string; // HH:MM:SS string
}

export enum DetectionType {
  INSUFFICIENT = 'INSUFFICIENT',
  NOISE = 'NOISE',
  PERIODIC = 'PERIODIC',
  IRREGULAR = 'IRREGULAR'
}

export interface AnalysisResult {
  type: DetectionType;
  title: string;
  description: string;
  confidence: number; // 0-100
  avgInterval: number; // in seconds
  color: string;
}

export interface ManualInputState {
  isOpen: boolean;
  text: string;
}

export interface Device {
  id: string;
  name: string;
  batteryLevel: number; // 0-100
  isConnected: boolean;
  gattServer?: any;
}

export interface DeviceFile {
  id: string;
  name: string; // Used for "Monitoring Duration" e.g., "1小时20分钟"
  content: string; // The simulated txt content
}

export type ViewState = 'DEVICE_LIST' | 'FILE_LIST' | 'ANALYSIS';