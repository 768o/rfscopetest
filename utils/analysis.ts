import { SignalData, AnalysisResult, DetectionType } from '../types';

export const formatTime = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = Math.floor((ms % 1000) / 10); // 2 digits

  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(minutes)}:${pad(seconds)}.${pad(milliseconds)}`;
};

interface IntervalCluster {
  sum: number;
  count: number;
  min: number;
  max: number;
  values: number[];
}

export const analyzeSignals = (signals: SignalData[]): AnalysisResult => {
  // Need at least 3 points (2 intervals) to compare
  if (signals.length < 3) {
    return {
      type: DetectionType.INSUFFICIENT,
      title: "数据不足",
      description: "等待更多信号数据以建立分析模式...",
      confidence: 0,
      avgInterval: 0,
      color: "text-gray-400"
    };
  }

  // Slice off the first signal (index 0) as anchor
  const validSignals = signals.slice(1);
  
  // Extract intervals in seconds
  const intervals = validSignals.map(s => s.interval / 1000);
  const totalCount = intervals.length;

  // --- Step 1: Clustering Algorithm (Improved Robustness) ---
  // We group intervals that are close to each other.
  // Tolerance: Allow +/- 10 seconds or 10% deviation, whichever is larger, 
  // to handle both short and long intervals effectively.
  const clusters: IntervalCluster[] = [];

  intervals.forEach(val => {
    // Try to find a fitting cluster
    const match = clusters.find(c => {
      const currentAvg = c.sum / c.count;
      // Dynamic tolerance: 10 seconds absolute or 10% relative
      const tolerance = Math.max(10, currentAvg * 0.1); 
      return Math.abs(val - currentAvg) <= tolerance;
    });

    if (match) {
      match.sum += val;
      match.count++;
      match.min = Math.min(match.min, val);
      match.max = Math.max(match.max, val);
      match.values.push(val);
    } else {
      clusters.push({ 
        sum: val, 
        count: 1, 
        min: val, 
        max: val,
        values: [val] 
      });
    }
  });

  // --- Step 2: Analyze Clusters ---
  
  // Sort clusters by count (descending) to find the "Dominant Pattern"
  clusters.sort((a, b) => b.count - a.count);
  const dominantCluster = clusters[0];
  
  const dominantCount = dominantCluster.count;
  const dominantAvg = dominantCluster.sum / dominantCount;
  const dominanceRatio = dominantCount / totalCount; // 0.0 to 1.0

  // --- Logic 1: High Frequency Noise (Dominant pattern is very short) ---
  if (dominantAvg < 5) {
    return {
      type: DetectionType.NOISE,
      title: "环境复杂请重新监测",
      description: `检测到高频信号（平均 ${(dominantAvg).toFixed(2)}秒），虽然存在规律，但频率过高，判定为环境噪音或持续发射源。`,
      confidence: Math.min(Math.round(dominanceRatio * 100) + 10, 99),
      avgInterval: dominantAvg,
      color: "text-red-500"
    };
  }

  // --- Logic 2: Periodic Device (Strict 90% Threshold) ---
  // Strict requirement: The dominant pattern must account for >= 90% of all signals.
  // This allows us to confidently ignore the remaining <10% as random interference.
  
  if (dominanceRatio >= 0.9) { 
    // Calculate variance/stability within the cluster
    const variance = dominantCluster.max - dominantCluster.min;
    
    // Check if we excluded outliers
    const outliersCount = totalCount - dominantCount;
    const outlierText = outliersCount > 0 ? ` (已智能过滤 ${outliersCount} 次干扰信号)` : "";

    return {
      type: DetectionType.PERIODIC,
      title: "存在定时工作的设备",
      description: `在 ${totalCount} 次记录中，有 ${dominantCount} 次符合主导规律（占比 ${(dominanceRatio*100).toFixed(1)}%）。计算得出循环间隔约 ${formatTime(dominantAvg * 1000)}${outlierText}。`,
      confidence: Math.round(dominanceRatio * 100),
      avgInterval: dominantAvg,
      color: "text-green-500"
    };
  }

  // --- Logic 3: Irregular ---
  // Calculate global mean just for display purposes
  const globalSum = intervals.reduce((a,b) => a+b, 0);
  const globalMean = globalSum / totalCount;
  
  // Refined description for irregular
  const desc = dominanceRatio > 0.5 
    ? `虽然检测到部分规律（占比 ${(dominanceRatio*100).toFixed(0)}%），但未达到 90% 的严格判定标准。信号可能存在较大波动或较多干扰。`
    : "信号出现时间高度随机，未检测到明显的主导频率模式。";

  return {
    type: DetectionType.IRREGULAR,
    title: "无明显定时规律",
    description: desc,
    confidence: Math.round((1 - dominanceRatio) * 100), // Confidence in it being irregular
    avgInterval: globalMean,
    color: "text-yellow-500"
  };
};