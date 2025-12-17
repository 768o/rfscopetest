import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { SignalData } from '../types';

interface SignalChartProps {
  data: SignalData[];
  avgInterval: number;
}

export const SignalChart: React.FC<SignalChartProps> = ({ data, avgInterval }) => {
  // We need at least 2 valid points to draw a line (Total 3 points: 1 anchor + 2 data)
  // Actually, even 1 valid point (2 total) is enough to show a dot, but we check < 2 total for simplicity 
  // or < 3 if we want to match analysis logic. Let's allow chart for 2+ signals (1 valid interval).
  if (data.length < 2) {
    return (
      <div className="h-64 flex items-center justify-center border border-gray-800 rounded-lg bg-gray-900/30 text-gray-500">
        数据不足，无法生成图表
      </div>
    );
  }

  // Ignore the first data point (Anchor)
  // Prepare data for chart: X axis = Index, Y axis = Interval (s)
  const chartData = data.slice(1).map((d) => ({
    id: d.id,
    interval: parseFloat((d.interval / 1000).toFixed(2)),
    time: d.formattedTime
  }));

  const maxInterval = Math.max(...chartData.map(d => d.interval));
  const domainMax = Math.ceil(maxInterval * 1.2); // Add some headroom

  return (
    <div className="h-64 w-full bg-gray-900/30 border border-gray-800 rounded-lg p-4">
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">间隔稳定性分析</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
          <XAxis 
            dataKey="id" 
            stroke="#9ca3af" 
            tick={{ fill: '#6b7280', fontSize: 12 }}
            label={{ value: '信号序号', position: 'insideBottomRight', offset: -5, fill: '#6b7280', fontSize: 10 }}
          />
          <YAxis 
            stroke="#9ca3af" 
            tick={{ fill: '#6b7280', fontSize: 12 }}
            domain={[0, domainMax]}
            unit="秒"
            width={40}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '8px' }}
            itemStyle={{ color: '#10b981' }}
            labelStyle={{ color: '#9ca3af' }}
            formatter={(value: number) => [`${value}秒`, '间隔时间']}
            labelFormatter={(label) => `信号 #${label}`}
          />
          {avgInterval > 0 && (
            <ReferenceLine y={avgInterval} stroke="#f59e0b" strokeDasharray="3 3" label={{ position: 'insideTopLeft',  value: '平均值', fill: '#f59e0b', fontSize: 10 }} />
          )}
          <Line 
            type="monotone" 
            dataKey="interval" 
            stroke="#10b981" 
            strokeWidth={2} 
            dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }} 
            activeDot={{ r: 6, fill: '#34d399' }} 
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};