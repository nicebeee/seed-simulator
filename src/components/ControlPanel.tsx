import React from 'react';
import { SimParams } from '../types';
import { MATERIAL_PRESETS } from '../constants/seedData';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface Props {
  params: SimParams;
  onChange: <K extends keyof SimParams>(key: K, val: SimParams[K]) => void;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
}

function Slider({
  label, value, min, max, step, unit, onChange, decimals = 2,
}: {
  label: string; value: number; min: number; max: number; step: number;
  unit: string; onChange: (v: number) => void; decimals?: number;
}) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-0.5">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono text-sky-300">{value.toFixed(decimals)} {unit}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-[10px] text-gray-600">
        <span>{min}</span><span>{max}</span>
      </div>
    </div>
  );
}

export default function ControlPanel({ params, onChange, onPlay, onPause, onReset }: Props) {
  return (
    <div className="flex flex-col gap-3 text-sm h-full overflow-y-auto pr-1">
      {/* Play controls */}
      <div className="flex gap-2">
        {params.isPlaying
          ? <button onClick={onPause}
              className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-yellow-600 hover:bg-yellow-500 text-white text-xs">
              <Pause size={12} /> Пауза
            </button>
          : <button onClick={onPlay}
              className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs">
              <Play size={12} /> Старт
            </button>
        }
        <button onClick={onReset}
          className="flex items-center justify-center px-2 py-1.5 rounded bg-slate-600 hover:bg-slate-500 text-white text-xs">
          <RotateCcw size={12} />
        </button>
      </div>

      {/* Sim speed */}
      <div>
        <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Скорость симуляции</div>
        <div className="flex gap-1">
          {[0.25, 1, 4].map(s => (
            <button key={s}
              onClick={() => onChange('simSpeed', s)}
              className={`flex-1 py-1 rounded text-xs ${params.simSpeed === s ? 'bg-rose-700 text-white' : 'bg-slate-700 text-gray-400'}`}>
              {s}×
            </button>
          ))}
        </div>
      </div>

      <hr className="border-slate-700" />

      {/* Trajectory type */}
      <div>
        <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Форма траектории</div>
        <div className="flex flex-col gap-1">
          {(['circle', 'parabola', 'clothoid'] as const).map(t => (
            <button key={t}
              onClick={() => onChange('trajectoryType', t)}
              className={`py-1 rounded text-xs text-left px-2 ${params.trajectoryType === t ? 'bg-accent text-white border border-sky-500' : 'bg-slate-700 text-gray-400'}`}>
              {t === 'circle' ? 'Дуга окружности' : t === 'parabola' ? 'Парабола' : 'Клотоида (оптим.)'}
            </button>
          ))}
        </div>
      </div>

      {/* Material */}
      <div>
        <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Материал семяпровода</div>
        <div className="flex flex-col gap-1">
          {(Object.entries(MATERIAL_PRESETS) as [SimParams['material'], typeof MATERIAL_PRESETS[keyof typeof MATERIAL_PRESETS]][]).map(([key, mat]) => (
            <button key={key}
              onClick={() => onChange('material', key)}
              className={`py-1 rounded text-xs text-left px-2 ${params.material === key ? 'bg-accent text-white border border-sky-500' : 'bg-slate-700 text-gray-400'}`}>
              <span style={{ color: mat.color }}>■</span> {mat.label} (k={mat.k})
            </button>
          ))}
        </div>
      </div>

      <hr className="border-slate-700" />

      <Slider label="Начальная скорость v₀" value={params.v0}
        min={0.5} max={5.0} step={0.05} unit="м/с"
        onChange={v => onChange('v0', v)} />

      <Slider label="Коэф. трения k" value={params.k}
        min={0.30} max={0.70} step={0.01} unit=""
        onChange={v => onChange('k', v)} />

      <Slider label="Скорость агрегата" value={params.vAggregate}
        min={0.5} max={3.0} step={0.05} unit="м/с"
        onChange={v => onChange('vAggregate', v)} />

      <Slider label="Высота падения H" value={params.H}
        min={50} max={200} step={5} unit="мм" decimals={0}
        onChange={v => onChange('H', v)} />

      <Slider label="Масса семени m" value={params.mass * 1e6}
        min={3.0} max={5.0} step={0.05} unit="мг" decimals={2}
        onChange={v => onChange('mass', v * 1e-6)} />

      <Slider label="Коэф. восстановления ε" value={params.epsilon}
        min={0.3} max={0.7} step={0.05} unit=""
        onChange={v => onChange('epsilon', v)} />
    </div>
  );
}
