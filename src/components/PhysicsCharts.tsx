import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { SimResult } from '../types';
import { TRAJECTORIES } from '../physics/trajectories';

interface Props {
  simResult: SimResult;
  trajectoryType: string;
}

function downsample<T>(arr: T[], target: number): T[] {
  if (arr.length <= target) return arr;
  const step = Math.floor(arr.length / target);
  return arr.filter((_, i) => i % step === 0);
}

const CHART_STYLE = {
  background: '#0d1117',
  borderRadius: 6,
};

export default function PhysicsCharts({ simResult, trajectoryType }: Props) {
  const rawPoints = simResult.points;

  // Downsample для производительности
  const pts = downsample(rawPoints, 300).map(p => ({
    t: +p.t.toFixed(4),
    x: +(p.x * 1000).toFixed(2),
    y: +(p.y * 1000).toFixed(2),
    v: +p.v.toFixed(4),
    rho: +(Math.min(p.rho, 1.0) * 100).toFixed(2),  // см
    N_mN: +(p.N * 1000).toFixed(4),
    Ffr_mN: +(p.Ffr * 1000).toFixed(4),
  }));

  const traj = TRAJECTORIES[trajectoryType];
  const optimal = TRAJECTORIES['clothoid'];

  // Данные для y(x) — форма траектории
  const trajData = Array.from({ length: 100 }, (_, i) => {
    const x = traj.xStart + (traj.xEnd - traj.xStart) * i / 99;
    const xOpt = optimal.xStart + (optimal.xEnd - optimal.xStart) * i / 99;
    return {
      xMM: +(x * 1000).toFixed(2),
      current: +(traj.y(x) * 1000).toFixed(2),
      optimal: +(optimal.y(xOpt) * 1000).toFixed(2),
    };
  });

  const chartProps = {
    margin: { top: 5, right: 10, left: 0, bottom: 5 },
  };

  const commonGrid = <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />;
  const axisStyle = { tick: { fill: '#6b7280', fontSize: 10 } };

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* График v(t) */}
      <div className="card p-3" style={CHART_STYLE}>
        <div className="text-xs text-slate-400 mb-2 font-mono">v(t) — скорость семени, м/с</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={pts} {...chartProps}>
            {commonGrid}
            <XAxis dataKey="t" label={{ value: 't, с', position: 'insideBottomRight', offset: -5, style: { fill: '#6b7280', fontSize: 10 } }} {...axisStyle} />
            <YAxis {...axisStyle} />
            <Tooltip
              contentStyle={{ background: '#16213e', border: '1px solid #0f3460', fontSize: 10 }}
              formatter={(v: number) => [v.toFixed(3) + ' м/с', 'v']}
            />
            <Line type="monotone" dataKey="v" stroke="#38bdf8" dot={false} strokeWidth={2} name="v(t)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* График ρ(t) */}
      <div className="card p-3" style={CHART_STYLE}>
        <div className="text-xs text-slate-400 mb-2 font-mono">ρ(t) — радиус кривизны, см</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={pts} {...chartProps}>
            {commonGrid}
            <XAxis dataKey="t" label={{ value: 't, с', position: 'insideBottomRight', offset: -5, style: { fill: '#6b7280', fontSize: 10 } }} {...axisStyle} />
            <YAxis {...axisStyle} />
            <Tooltip
              contentStyle={{ background: '#16213e', border: '1px solid #0f3460', fontSize: 10 }}
              formatter={(v: number) => [v.toFixed(2) + ' см', 'ρ']}
            />
            <Line type="monotone" dataKey="rho" stroke="#a78bfa" dot={false} strokeWidth={2} name="ρ(t)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* График N(t) */}
      <div className="card p-3" style={CHART_STYLE}>
        <div className="text-xs text-slate-400 mb-2 font-mono">N(t) — нормальная реакция, мН</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={pts} {...chartProps}>
            {commonGrid}
            <XAxis dataKey="t" label={{ value: 't, с', position: 'insideBottomRight', offset: -5, style: { fill: '#6b7280', fontSize: 10 } }} {...axisStyle} />
            <YAxis {...axisStyle} />
            <Tooltip
              contentStyle={{ background: '#16213e', border: '1px solid #0f3460', fontSize: 10 }}
              formatter={(v: number) => [v.toFixed(3) + ' мН', 'N']}
            />
            <Line type="monotone" dataKey="N_mN" stroke="#fbbf24" dot={false} strokeWidth={2} name="N(t)" />
            <Line type="monotone" dataKey="Ffr_mN" stroke="#f87171" dot={false} strokeWidth={1.5} strokeDasharray="4 2" name="Fтр(t)" />
            <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* y(x) — форма траектории */}
      <div className="card p-3" style={CHART_STYLE}>
        <div className="text-xs text-slate-400 mb-2 font-mono">y(x) — форма семяпровода, мм</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={trajData} {...chartProps}>
            {commonGrid}
            <XAxis dataKey="xMM" label={{ value: 'x, мм', position: 'insideBottomRight', offset: -5, style: { fill: '#6b7280', fontSize: 10 } }} {...axisStyle} />
            <YAxis {...axisStyle} />
            <Tooltip
              contentStyle={{ background: '#16213e', border: '1px solid #0f3460', fontSize: 10 }}
              formatter={(v: number, name: string) => [v.toFixed(2) + ' мм', name]}
            />
            <Line type="monotone" dataKey="current" stroke="#38bdf8" dot={false} strokeWidth={2} name="Текущая" />
            {trajectoryType !== 'clothoid' && (
              <Line type="monotone" dataKey="optimal" stroke="#4ade80" dot={false} strokeWidth={1.5} strokeDasharray="4 2" name="Оптим." />
            )}
            <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Кнопки экспорта */}
      <div className="col-span-2 flex justify-end gap-2">
        <button
          onClick={() => {
            const csv = ['t,x_mm,y_mm,v,rho_cm,N_mN,Ffr_mN',
              ...pts.map(p => `${p.t},${p.x},${p.y},${p.v},${p.rho},${p.N_mN},${p.Ffr_mN}`)
            ].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = 'simulation_data.csv'; a.click();
          }}
          className="text-xs px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-300"
        >
          Сохранить CSV
        </button>
      </div>
    </div>
  );
}
