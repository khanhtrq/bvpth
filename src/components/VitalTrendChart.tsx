import React from 'react';
import { VitalSigns } from '../types/patient';

interface VitalTrendChartProps {
  records: VitalSigns[];
}

export const VitalTrendChart: React.FC<VitalTrendChartProps> = ({ records }) => {
  if (records.length === 0) {
    return (
      <div
        style={{
          padding: 16,
          borderRadius: 10,
          border: '1px dashed var(--border-strong)',
          background: 'var(--bg-surface-soft)',
          color: 'var(--text-muted)',
          fontSize: 13,
          textAlign: 'center',
        }}
      >
        Chưa có dữ liệu sinh hiệu để vẽ biểu đồ diễn biến.
      </div>
    );
  }

  const width = 460;
  const height = 145;
  const padX = 36;
  const padY = 22;

  const renderLine = (
    title: string,
    unit: string,
    values: number[],
    minVal: number,
    maxVal: number,
    strokeColor: string,
    threshold?: number
  ) => {
    const stepX =
      values.length > 1 ? (width - padX * 2) / (values.length - 1) : 0;
    const range = Math.max(maxVal - minVal, 1);

    const points = values.map((val, idx) => {
      const x = values.length === 1 ? width / 2 : padX + idx * stepX;
      const y = height - padY - ((val - minVal) / range) * (height - padY * 2);
      return { x, y, val };
    });

    const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
    const thresholdY =
      threshold !== undefined
        ? height - padY - ((threshold - minVal) / range) * (height - padY * 2)
        : null;

    return (
      <div
        style={{
          padding: 12,
          borderRadius: 10,
          border: '1px solid var(--border-light)',
          background: '#ffffff',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
            fontSize: 12.5,
          }}
        >
          <strong>{title}</strong>
          <span className="tabular" style={{ color: 'var(--primary-dark)', fontWeight: 700 }}>
            Gần nhất: {values[values.length - 1]} {unit}
          </span>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 145, display: 'block' }}
        >
          {/* Baseline */}
          <line
            x1={padX}
            y1={height - padY}
            x2={width - padX}
            y2={height - padY}
            stroke="#d4e8dc"
            strokeWidth="1"
          />

          {/* Safety threshold line */}
          {thresholdY !== null && thresholdY >= padY && thresholdY <= height - padY && (
            <>
              <line
                x1={padX}
                y1={thresholdY}
                x2={width - padX}
                y2={thresholdY}
                stroke="#e07a7a"
                strokeDasharray="4 3"
                strokeWidth="1"
              />
              <text
                x={width - padX}
                y={thresholdY - 4}
                textAnchor="end"
                fontSize="10"
                fill="#b42318"
              >
                Ngưỡng {threshold}
                {unit}
              </text>
            </>
          )}

          {points.length > 1 && (
            <polyline
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              points={polyline}
            />
          )}

          {points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill="#ffffff"
                stroke={strokeColor}
                strokeWidth="2.5"
              />
              <text
                x={p.x}
                y={p.y - 9}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#163024"
              >
                {p.val}
              </text>
              <text
                x={p.x}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill="#698678"
              >
                {records[idx].recordedAt.split(' ')[1] || records[idx].recordedAt}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  const spo2Vals = records.map((r) => r.spo2);
  const weightVals = records.map((r) => r.weight);
  const minW = Math.floor(Math.min(...weightVals) - 3);
  const maxW = Math.ceil(Math.max(...weightVals) + 3);

  return (
    <div className="grid-2">
      {renderLine('Diễn biến SpO₂ (%)', '%', spo2Vals, 86, 100, '#1b8053', 94)}
      {renderLine('Diễn biến Cân nặng (kg)', 'kg', weightVals, minW, maxW, '#0f6873')}
    </div>
  );
};
