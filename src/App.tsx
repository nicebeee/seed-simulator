import React, { useState, useCallback } from 'react';
import { useSimulation } from './hooks/useSimulation';
import FormulasSidebar from './components/FormulasSidebar';
import ControlPanel from './components/ControlPanel';
import SimulatorCanvas from './components/SimulatorCanvas';
import PhysicsCharts from './components/PhysicsCharts';
import ResponseSurface3D from './components/ResponseSurface3D';
import ParameterCalculator from './components/ParameterCalculator';
import EconomicsPanel from './components/EconomicsPanel';
import { SimParams } from './types';

type Tab = 'simulation' | 'surface' | 'calculator' | 'economics' | 'help';

const TABS: { id: Tab; label: string }[] = [
  { id: 'simulation', label: 'Симуляция траектории' },
  { id: 'surface', label: 'Поверхность отклика' },
  { id: 'calculator', label: 'Калькулятор' },
  { id: 'economics', label: 'Экономика' },
  { id: 'help', label: 'Справка' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('simulation');
  const { params, updateParam, simResult } = useSimulation();

  const handlePlay = useCallback(() => updateParam('isPlaying', true), [updateParam]);
  const handlePause = useCallback(() => updateParam('isPlaying', false), [updateParam]);
  const handleReset = useCallback(() => {
    updateParam('isPlaying', false);
  }, [updateParam]);

  return (
    <div style={{ minHeight: '100vh', background: '#1a1a2e', color: '#e0e0e0' }}>
      {/* Header */}
      <header style={{ background: '#16213e', borderBottom: '1px solid #0f3460', padding: '10px 20px' }}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-base font-bold text-white">
              Симулятор пневматического высевающего аппарата точного высева
            </h1>
            <p className="text-xs text-slate-400">
              по диссертации к.т.н. Михайлова Д.С., ВГАУ, 2024 — лук «Москва»
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded font-mono ${
              params.trajectoryType === 'clothoid'
                ? 'bg-emerald-900 text-emerald-300'
                : 'bg-slate-700 text-slate-400'
            }`}>
              {params.trajectoryType === 'clothoid' ? '★ Оптимальная траектория' : 'Стандартная траектория'}
            </span>
            <span className="text-xs px-2 py-1 rounded font-mono bg-slate-800 text-slate-300">
              k={params.k.toFixed(3)} | v₀={params.v0.toFixed(2)} м/с
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mt-3">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-xs px-3 py-1.5 rounded-t transition-colors ${
                activeTab === tab.id ? 'tab-active' : 'tab-inactive'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main layout */}
      <div className="flex" style={{ height: 'calc(100vh - 100px)' }}>
        {/* Sidebar формул */}
        <div style={{
          width: 220, minWidth: 220,
          background: '#16213e',
          borderRight: '1px solid #0f3460',
          padding: '10px 8px',
          overflowY: 'auto',
        }}>
          <FormulasSidebar
            activeFormulaId={
              activeTab === 'simulation' ? 'motion' :
              activeTab === 'surface' ? 'regression' :
              activeTab === 'calculator' ? 'regression' :
              activeTab === 'economics' ? 'amort' : undefined
            }
          />
        </div>

        {/* Centre content */}
        <div className="flex-1 overflow-y-auto p-4 min-w-0">
          {activeTab === 'simulation' && (
            <div className="flex flex-col gap-4">
              <SimulatorCanvas params={params} simResult={simResult} />
              <PhysicsCharts simResult={simResult} trajectoryType={params.trajectoryType} />
            </div>
          )}

          {activeTab === 'surface' && (
            <ResponseSurface3D currentH={params.H} currentV={params.vAggregate} />
          )}

          {activeTab === 'calculator' && (
            <ParameterCalculator />
          )}

          {activeTab === 'economics' && (
            <EconomicsPanel />
          )}

          {activeTab === 'help' && (
            <HelpTab />
          )}
        </div>

        {/* Right control panel (only on simulation tab) */}
        {activeTab === 'simulation' && (
          <div style={{
            width: 200, minWidth: 200,
            background: '#16213e',
            borderLeft: '1px solid #0f3460',
            padding: '10px 8px',
            overflowY: 'auto',
          }}>
            <ControlPanel
              params={params}
              onChange={updateParam}
              onPlay={handlePlay}
              onPause={handlePause}
              onReset={handleReset}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function HelpTab() {
  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6 text-sm">
      <div className="card p-6">
        <h2 className="text-lg font-bold text-white mb-3">О симуляторе</h2>
        <p className="text-slate-300 leading-relaxed">
          Интерактивный физический симулятор пневматического высевающего аппарата точного высева
          реализует математическую модель движения семян лука «Москва» по семяпроводу,
          основанную на диссертации к.т.н. Михайлова Д.С. (ВГАУ, 2024).
        </p>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-bold text-white mb-3">Модули системы</h2>
        <div className="flex flex-col gap-3">
          {[
            ['Симуляция траектории', 'Canvas-анимация движения семени с решением ОДУ методом Рунге-Кутта 4-го порядка. Три формы семяпровода: дуга, парабола, клотоида. Визуализация векторов сил.'],
            ['Поверхность отклика', '3D-поверхность уравнения регрессии c(H, v). Интерактивная 3D-визуализация через Three.js + контурный график.'],
            ['Калькулятор параметров', 'Мгновенный расчёт равномерности высева по формуле 4.3. Подстановка реальных значений в формулу с подсветкой. Градиентный поиск оптимума.'],
            ['Экономический анализ', 'Сравнение базового и модернизированного вариантов. Расчёт амортизации, ремонта, оплаты труда (формулы 5.1-5.3). Срок окупаемости.'],
          ].map(([title, desc]) => (
            <div key={title} className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-highlight mt-1.5 shrink-0" />
              <div>
                <div className="font-semibold text-sky-300">{title}</div>
                <div className="text-slate-400 text-xs leading-relaxed">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-bold text-white mb-3">Физические параметры семян лука «Москва»</h2>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left py-1 text-slate-400">Параметр</th>
              <th className="text-right py-1 text-slate-400">Среднее</th>
              <th className="text-right py-1 text-slate-400">Диапазон</th>
            </tr>
          </thead>
          <tbody className="text-slate-300">
            {[
              ['Длина семени', '3.02 мм', '2.98–3.31 мм'],
              ['Ширина семени', '2.255 мм', '2.20–2.56 мм'],
              ['Толщина семени', '2.03 мм', '1.98–2.29 мм'],
              ['Масса 1000 семян', '3.883 г', '3.487–4.080 г'],
              ['Объёмная масса', '514.7 г/л', '512.5–516.9 г/л'],
              ['Скорость витания', '4.5 м/с', '4.0–5.5 м/с'],
              ['Трение: сталь окраш.', '0.47', '0.45–0.49'],
              ['Трение: резина', '0.62', '0.61–0.63'],
              ['Трение: полимер', '0.365', '0.35–0.38'],
            ].map(([p, m, r]) => (
              <tr key={p} className="border-b border-slate-800">
                <td className="py-1">{p}</td>
                <td className="py-1 text-right font-mono text-sky-300">{m}</td>
                <td className="py-1 text-right text-slate-500">{r}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-bold text-white mb-3">Точка оптимума (диссертация)</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            ['H', '100 мм', 'высота падения'],
            ['v', '1.67 м/с (6 км/ч)', 'скорость агрегата'],
            ['c', '0.995', 'равномерность'],
          ].map(([sym, val, desc]) => (
            <div key={sym} className="bg-slate-900 rounded p-3">
              <div className="text-2xl font-bold text-highlight font-mono">{sym}</div>
              <div className="text-sky-300 font-mono">{val}</div>
              <div className="text-slate-500 text-xs">{desc}</div>
            </div>
          ))}
        </div>
        <p className="text-slate-400 text-xs mt-3">
          При этих параметрах расстояние между семенами 48.7 мм, единичный высев &gt;94%.
        </p>
      </div>
    </div>
  );
}
