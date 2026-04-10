import React, { useState, useEffect, useRef } from 'react';
import katex from 'katex';
import { computeRegression, toCodedX1, toCodedX2 } from '../physics/regression';
import { MATERIAL_PRESETS } from '../constants/seedData';
import { Search } from 'lucide-react';

function KaTeXBlock({
  latex, highlight = false, className = '',
}: { latex: string; highlight?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(latex, ref.current, { displayMode: true, throwOnError: false });
      } catch {
        if (ref.current) ref.current.textContent = latex;
      }
    }
  }, [latex]);
  return (
    <div
      ref={ref}
      className={`overflow-x-auto py-1 ${highlight ? 'bg-yellow-400/10 rounded border border-yellow-400/30' : ''} ${className}`}
    />
  );
}

function NumberInput({
  label, value, min, max, step, unit, onChange,
}: {
  label: string; value: number; min: number; max: number;
  step: number; unit: string; onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-slate-400 w-36 shrink-0">{label}</span>
      <input
        type="number" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-24 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-sky-300 font-mono text-sm"
      />
      <span className="text-slate-500 text-xs">{unit}</span>
    </div>
  );
}

interface State {
  H: number;
  v: number;
  k: number;
  v0: number;
  mass: number;
  epsilon: number;
  vWinning: number;
  material: string;
}

const DEFAULT: State = {
  H: 100, v: 1.666, k: 0.365, v0: 1.7,
  mass: 3.883, epsilon: 0.65, vWinning: 4.5, material: 'polymer',
};

export default function ParameterCalculator() {
  const [state, setState] = useState<State>(DEFAULT);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optPath, setOptPath] = useState<[number, number, number][]>([]);

  const set = (key: keyof State) => (v: number | string) =>
    setState(prev => ({
      ...prev, [key]: v,
      ...(key === 'material' ? { k: MATERIAL_PRESETS[v as keyof typeof MATERIAL_PRESETS]?.k ?? prev.k } : {}),
    }));

  const x1 = toCodedX1(state.H);
  const x2 = toCodedX2(state.v);
  const reg = computeRegression(state.H, state.v);

  // Строим подсвеченную формулу с реальными значениями
  const buildFormulaLatex = () => {
    const x1s = x1.toFixed(3);
    const x2s = x2.toFixed(3);
    const x1_2 = (x1 * x1).toFixed(3);
    const x2_2 = (x2 * x2).toFixed(3);
    return `c = 0.549 + 0.092\\cdot\\underbrace{${x1s}}_{x_1} + 0.033\\cdot\\underbrace{${x2s}}_{x_2} - 0.008\\cdot\\underbrace{${x1_2}}_{x_1^2} - 0.002\\cdot\\underbrace{${x2_2}}_{x_2^2} = \\boxed{${reg.c.toFixed(3)}}`;
  };

  const statusColors = {
    optimal: 'text-green-400', good: 'text-yellow-400',
    warning: 'text-orange-400', bad: 'text-red-400',
  };
  const statusLabels = {
    optimal: 'ОПТИМАЛЬНО', good: 'ХОРОШО', warning: 'ДОПУСТИМО', bad: 'ПЛОХО',
  };

  // Градиентный спуск к оптимуму
  const findOptimum = () => {
    setIsOptimizing(true);
    const path: [number, number, number][] = [];
    let H = state.H, v = state.v;
    const lr = 2.0;
    for (let step = 0; step < 60; step++) {
      const x1 = toCodedX1(H), x2 = toCodedX2(v);
      // Градиент: dc/dH = (0.092 - 0.016*x1) * dx1/dH = ... / 50
      const dcdx1 = 0.092 - 2 * 0.008 * x1;
      const dcdx2 = 0.033 - 2 * 0.002 * x2;
      H = Math.min(150, Math.max(50, H + lr * dcdx1));
      v = Math.min(2.22, Math.max(1.11, v + lr * dcdx2 * 0.05));
      const c = computeRegression(H, v).c;
      path.push([H, v, c]);
    }
    setOptPath(path);
    // Анимируем переход к оптимуму
    let i = 0;
    const interval = setInterval(() => {
      if (i >= path.length) {
        clearInterval(interval);
        setIsOptimizing(false);
        return;
      }
      const [H2, v2] = path[i];
      setState(prev => ({ ...prev, H: +H2.toFixed(1), v: +v2.toFixed(3) }));
      i++;
    }, 50);
  };

  return (
    <div className="grid grid-cols-2 gap-6">
      {/* Левая колонка — входные параметры */}
      <div className="card p-4 flex flex-col gap-3">
        <div className="text-sm font-semibold text-slate-300 border-b border-slate-700 pb-2">
          Входные параметры
        </div>

        <NumberInput label="Высота падения H" value={state.H}
          min={50} max={150} step={5} unit="мм" onChange={v => set('H')(v)} />
        <NumberInput label="Скорость агрегата v" value={state.v}
          min={1.11} max={2.22} step={0.05} unit="м/с" onChange={v => set('v')(v)} />
        <NumberInput label="Коэф. трения k" value={state.k}
          min={0.30} max={0.70} step={0.01} unit="" onChange={v => set('k')(v)} />
        <NumberInput label="Нач. скорость v₀" value={state.v0}
          min={0.5} max={5.0} step={0.1} unit="м/с" onChange={v => set('v0')(v)} />
        <NumberInput label="Масса семени m" value={state.mass}
          min={3.0} max={5.0} step={0.05} unit="мг" onChange={v => set('mass')(v)} />
        <NumberInput label="Коэф. восст. ε" value={state.epsilon}
          min={0.3} max={0.7} step={0.05} unit="" onChange={v => set('epsilon')(v)} />
        <NumberInput label="Скорость витания" value={state.vWinning}
          min={4.0} max={5.5} step={0.1} unit="м/с" onChange={v => set('vWinning')(v)} />

        {/* Материал */}
        <div>
          <span className="text-slate-400 text-sm">Материал трубки</span>
          <div className="flex gap-2 mt-1">
            {Object.entries(MATERIAL_PRESETS).map(([key, mat]) => (
              <button key={key}
                onClick={() => setState(prev => ({ ...prev, material: key, k: mat.k }))}
                className={`text-xs px-2 py-1 rounded ${state.material === key ? 'bg-accent text-white' : 'bg-slate-700 text-gray-400'}`}
                style={{ borderLeft: `3px solid ${mat.color}` }}
              >
                {mat.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={findOptimum}
          disabled={isOptimizing}
          className="mt-2 flex items-center gap-2 justify-center text-xs px-3 py-2 rounded bg-highlight hover:bg-red-700 text-white disabled:opacity-50"
        >
          <Search size={12} />
          {isOptimizing ? 'Поиск...' : 'Найти оптимум (градиентный спуск)'}
        </button>

        {optPath.length > 0 && (
          <div className="text-xs text-slate-400 bg-slate-900 rounded p-2">
            Путь оптимизации: {optPath.length} шагов →{' '}
            <span className="text-green-400">H={optPath[optPath.length-1][0].toFixed(0)} мм,
            v={optPath[optPath.length-1][1].toFixed(2)} м/с,
            c={optPath[optPath.length-1][2].toFixed(3)}</span>
          </div>
        )}
      </div>

      {/* Правая колонка — результаты */}
      <div className="flex flex-col gap-4">
        {/* Кодированные единицы */}
        <div className="card p-4 flex flex-col gap-2">
          <div className="text-sm font-semibold text-slate-300 border-b border-slate-700 pb-2">
            Кодированные единицы
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-slate-400">x₁ = (H − 100) / 50</span>
              <div className="font-mono text-sky-300 text-lg">{x1.toFixed(3)}</div>
            </div>
            <div>
              <span className="text-slate-400">x₂ = (v − 1.666) / 0.555</span>
              <div className="font-mono text-sky-300 text-lg">{x2.toFixed(3)}</div>
            </div>
          </div>
        </div>

        {/* Формула с подсветкой */}
        <div className="card p-4">
          <div className="text-sm font-semibold text-slate-300 border-b border-slate-700 pb-2 mb-2">
            Формула регрессии (с подстановкой)
          </div>
          <KaTeXBlock latex={buildFormulaLatex()} highlight />
        </div>

        {/* Результаты */}
        <div className="card p-4 flex flex-col gap-3">
          <div className="text-sm font-semibold text-slate-300 border-b border-slate-700 pb-2">
            Расчётные результаты
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs text-slate-400">Равномерность c</div>
              <div className={`text-2xl font-mono font-bold ${statusColors[reg.status]}`}>
                {reg.c.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Расстояние</div>
              <div className="text-2xl font-mono font-bold text-purple-300">
                {reg.distance.toFixed(1)} мм
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Единичный высев</div>
              <div className="text-lg font-mono text-amber-300">
                {reg.singleSeeding.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Статус</div>
              <div className={`text-lg font-bold ${statusColors[reg.status]}`}>
                {statusLabels[reg.status]}
              </div>
            </div>
          </div>

          {/* Шкала качества */}
          <div>
            <div className="text-xs text-slate-400 mb-1">Шкала равномерности</div>
            <div className="relative h-3 rounded-full" style={{ background: 'linear-gradient(to right, #dc2626, #f97316, #facc15, #22c55e)' }}>
              <div
                className="absolute top-0 -translate-x-1/2 w-3 h-3 rounded-full bg-white border-2 border-slate-900"
                style={{ left: `${Math.min(100, Math.max(0, (reg.c - 0.5) / 0.5 * 100))}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-600 mt-0.5">
              <span>0.5</span><span>0.75</span><span>0.995</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
