import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { computeEconomics } from '../physics/economics';
import { EcoParams } from '../types';

function SliderRow({
  label, value, min, max, step, unit, onChange, decimals = 0,
}: {
  label: string; value: number; min: number; max: number; step: number;
  unit: string; onChange: (v: number) => void; decimals?: number;
}) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-0.5">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-sky-300">{value.toFixed(decimals)} {unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))} className="w-full" />
    </div>
  );
}

const DEFAULT_BASE: EcoParams = {
  balanceCost: 910000, amortRate: 0.11, productivity: 0.25, annualLoad: 320,
  repairRate: 0.06, laborRate: 178, fieldArea: 200, yieldBase: 500, yieldGain: 0.166, priceOnion: 15,
};
const DEFAULT_MOD: EcoParams = {
  balanceCost: 920574, amortRate: 0.11, productivity: 0.375, annualLoad: 320,
  repairRate: 0.06, laborRate: 178, fieldArea: 200, yieldBase: 500, yieldGain: 0.166, priceOnion: 15,
};

export default function EconomicsPanel() {
  const [base, setBase] = useState<EcoParams>(DEFAULT_BASE);
  const [mod, setMod] = useState<EcoParams>(DEFAULT_MOD);

  const setB = (key: keyof EcoParams) => (v: number) => setBase(prev => ({ ...prev, [key]: v }));
  const setM = (key: keyof EcoParams) => (v: number) => setMod(prev => ({ ...prev, [key]: v }));

  const baseRes = computeEconomics(base);
  const modRes = computeEconomics(mod);

  const economy = baseRes.total - modRes.total;
  const seasonEconomy = economy * base.fieldArea;

  // Дополнительная выручка от урожая
  const addRevenue = base.fieldArea * base.yieldBase * base.yieldGain * (base.priceOnion * 1000) / 1e6; // млн руб
  const totalEffect = (seasonEconomy + addRevenue * 1e6) / 1e3; // тыс. руб

  // Срок окупаемости
  const extraCost = mod.balanceCost - base.balanceCost;
  const payback = extraCost > 0 ? extraCost / (seasonEconomy + addRevenue * 1e6) : 0;

  const barData = [
    { name: 'Амортиз.', base: +baseRes.amort.toFixed(1), mod: +modRes.amort.toFixed(1) },
    { name: 'Ремонт', base: +baseRes.repair.toFixed(1), mod: +modRes.repair.toFixed(1) },
    { name: 'Труд', base: +baseRes.labor.toFixed(1), mod: +modRes.labor.toFixed(1) },
    { name: 'ИТОГО', base: +baseRes.total.toFixed(1), mod: +modRes.total.toFixed(1) },
  ];

  const formatRub = (v: number) => v.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-4">
        {/* Базовый вариант */}
        <div className="card p-4">
          <div className="text-sm font-semibold text-slate-300 border-b border-slate-700 pb-2 mb-3">
            Базовый вариант
          </div>
          <SliderRow label="Балансовая стоимость" value={base.balanceCost}
            min={800000} max={1500000} step={10000} unit="руб"
            onChange={setB('balanceCost')} />
          <SliderRow label="Норма амортизации a" value={base.amortRate}
            min={0.05} max={0.15} step={0.01} unit="д.е." decimals={2}
            onChange={setB('amortRate')} />
          <SliderRow label="Производительность W" value={base.productivity}
            min={0.1} max={1.0} step={0.05} unit="га/ч" decimals={2}
            onChange={setB('productivity')} />
          <SliderRow label="Годовая загрузка Q" value={base.annualLoad}
            min={100} max={500} step={10} unit="ч"
            onChange={setB('annualLoad')} />
          <SliderRow label="Норма ремонта b" value={base.repairRate}
            min={0.03} max={0.10} step={0.01} unit="д.е." decimals={2}
            onChange={setB('repairRate')} />
          <SliderRow label="Оплата труда" value={base.laborRate}
            min={100} max={500} step={10} unit="руб/чел-ч"
            onChange={setB('laborRate')} />
        </div>

        {/* Модернизированный вариант */}
        <div className="card p-4">
          <div className="text-sm font-semibold text-slate-300 border-b border-slate-700 pb-2 mb-3">
            Модернизированный вариант
          </div>
          <SliderRow label="Балансовая стоимость" value={mod.balanceCost}
            min={800000} max={1500000} step={10000} unit="руб"
            onChange={setM('balanceCost')} />
          <SliderRow label="Норма амортизации a" value={mod.amortRate}
            min={0.05} max={0.15} step={0.01} unit="д.е." decimals={2}
            onChange={setM('amortRate')} />
          <SliderRow label="Производительность W" value={mod.productivity}
            min={0.1} max={1.0} step={0.05} unit="га/ч" decimals={2}
            onChange={setM('productivity')} />
          <SliderRow label="Годовая загрузка Q" value={mod.annualLoad}
            min={100} max={500} step={10} unit="ч"
            onChange={setM('annualLoad')} />
          <SliderRow label="Норма ремонта b" value={mod.repairRate}
            min={0.03} max={0.10} step={0.01} unit="д.е." decimals={2}
            onChange={setM('repairRate')} />
          <SliderRow label="Оплата труда" value={mod.laborRate}
            min={100} max={500} step={10} unit="руб/чел-ч"
            onChange={setM('laborRate')} />
        </div>

        {/* Агрономические параметры */}
        <div className="card p-4">
          <div className="text-sm font-semibold text-slate-300 border-b border-slate-700 pb-2 mb-3">
            Агрономические данные
          </div>
          <SliderRow label="Площадь поля" value={base.fieldArea}
            min={50} max={500} step={10} unit="га"
            onChange={v => { setB('fieldArea')(v); setM('fieldArea')(v); }} />
          <SliderRow label="Урожайность (базов.)" value={base.yieldBase}
            min={400} max={600} step={10} unit="т/га"
            onChange={setB('yieldBase')} />
          <SliderRow label="Прибавка урожая" value={base.yieldGain * 100}
            min={5} max={25} step={0.5} unit="%" decimals={1}
            onChange={v => { setB('yieldGain')(v / 100); setM('yieldGain')(v / 100); }} />
          <SliderRow label="Цена лука" value={base.priceOnion}
            min={5} max={30} step={1} unit="руб/кг"
            onChange={v => { setB('priceOnion')(v); setM('priceOnion')(v); }} />
        </div>
      </div>

      {/* Сравнительная таблица */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-1 text-slate-400">Статья затрат</th>
                <th className="text-right py-1 text-slate-300">Базовый</th>
                <th className="text-right py-1 text-slate-300">Модерниз.</th>
                <th className="text-right py-1 text-emerald-400">Экономия</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Амортизация Aр, руб/га', baseRes.amort, modRes.amort],
                ['Ремонт Рр, руб/га', baseRes.repair, modRes.repair],
                ['Труд Тр, руб/га', baseRes.labor, modRes.labor],
                ['ИТОГО Эр, руб/га', baseRes.total, modRes.total],
              ].map(([name, b, m]) => (
                <tr key={String(name)} className="border-b border-slate-800">
                  <td className="py-1.5 text-slate-400 text-xs">{name}</td>
                  <td className="py-1.5 text-right font-mono text-slate-300">{formatRub(b as number)}</td>
                  <td className="py-1.5 text-right font-mono text-slate-300">{formatRub(m as number)}</td>
                  <td className="py-1.5 text-right font-mono text-emerald-400">
                    {(b as number) > (m as number)
                      ? `▼ ${formatRub((b as number) - (m as number))}`
                      : `▲ ${formatRub((m as number) - (b as number))}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-900 rounded p-2">
              <div className="text-slate-400">Экономия/га</div>
              <div className="text-emerald-400 font-mono font-bold text-lg">
                {economy > 0 ? formatRub(economy) : `−${formatRub(-economy)}`} руб
              </div>
            </div>
            <div className="bg-slate-900 rounded p-2">
              <div className="text-slate-400">Экономия/сезон</div>
              <div className="text-emerald-400 font-mono font-bold text-lg">
                {formatRub(seasonEconomy)} руб
              </div>
            </div>
            <div className="bg-slate-900 rounded p-2">
              <div className="text-slate-400">Доп. выручка от урожая</div>
              <div className="text-amber-400 font-mono font-bold">
                +{(addRevenue * 1e6 / 1000).toFixed(0)} тыс.руб/сезон
              </div>
            </div>
            <div className="bg-slate-900 rounded p-2">
              <div className="text-slate-400">Срок окупаемости</div>
              <div className="text-purple-400 font-mono font-bold text-lg">
                {payback < 0.1 ? '<0.1' : payback.toFixed(1)} лет
              </div>
            </div>
          </div>
        </div>

        {/* Гистограмма */}
        <div className="card p-4">
          <div className="text-xs text-slate-400 mb-2">Сравнение статей затрат, руб/га</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ background: '#16213e', border: '1px solid #0f3460', fontSize: 11 }}
                formatter={(v: number) => [formatRub(v) + ' руб/га', '']}
              />
              <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
              <Bar dataKey="base" fill="#0f3460" name="Базовый" radius={[3, 3, 0, 0]} />
              <Bar dataKey="mod" fill="#e94560" name="Модерниз." radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
