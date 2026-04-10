import React, { useRef, useEffect, useState, useCallback } from 'react';
import { SimParams, SimResult, SimPoint } from '../types';
import { TRAJECTORIES } from '../physics/trajectories';
import { computeRadius } from '../physics/particleSolver';
import { G } from '../constants/seedData';

interface Props {
  params: SimParams;
  simResult: SimResult;
}

// Цвет по скорости (синий → жёлтый → красный)
function speedColor(v: number, vMin = 0, vMax = 5): string {
  const t = Math.min(1, Math.max(0, (v - vMin) / (vMax - vMin)));
  const r = Math.round(t < 0.5 ? t * 2 * 200 : 200 + (t - 0.5) * 2 * 55);
  const g = Math.round(t < 0.5 ? 100 + t * 2 * 100 : 200 - (t - 0.5) * 2 * 200);
  const b = Math.round(t < 0.5 ? 255 - t * 2 * 255 : 0);
  return `rgb(${r},${g},${b})`;
}

const CW = 800, CH = 420;
const DPR = Math.min(window.devicePixelRatio || 1, 3);
const PAD_L = 80, PAD_T = 60, PAD_R = 40, PAD_B = 60;
const PLOT_W = CW - PAD_L - PAD_R;
const PLOT_H = CH - PAD_T - PAD_B;

export default function SimulatorCanvas({ params, simResult }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const furrowOffsetRef = useRef<number>(0);

  const [currentPoint, setCurrentPoint] = useState<SimPoint | null>(null);
  const [deviation, setDeviation] = useState<number>(0);

  const traj = TRAJECTORIES[params.trajectoryType];
  const points = simResult.points;

  // Маппинг физических координат → пиксели
  const physToPixel = useCallback((x: number, y: number): [number, number] => {
    const scaleX = PLOT_W / (traj.xEnd - traj.xStart + 0.01);
    const scaleY = PLOT_H / (traj.yStart + 0.02);
    const px = PAD_L + (x - traj.xStart) * scaleX;
    const py = PAD_T + (traj.yStart + 0.01 - y) * scaleY;
    return [px, py];
  }, [traj]);

  const drawFrame = useCallback((ctx: CanvasRenderingContext2D, progress: number, furrowOffset: number) => {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, CW, CH);

    // Фон
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, CW, CH);

    // Область симуляции
    ctx.fillStyle = '#111827';
    ctx.fillRect(PAD_L, PAD_T, PLOT_W, PLOT_H);

    // --- Рисуем борозду (движется влево) ---
    const furrowY = PAD_T + PLOT_H - 8;
    ctx.save();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let px = PAD_L; px <= PAD_L + PLOT_W; px += 1) {
      const wave = Math.sin((px + furrowOffset * 50) * 0.1) * 3;
      if (px === PAD_L) ctx.moveTo(px, furrowY + wave);
      else ctx.lineTo(px, furrowY + wave);
    }
    ctx.stroke();
    // Земля ниже
    ctx.fillStyle = '#451a0388';
    ctx.fillRect(PAD_L, furrowY, PLOT_W, CH - furrowY);
    ctx.restore();

    // --- Рисуем диск (вращается) ---
    const discX = PAD_L - 25;
    const discY = PAD_T + 15;
    const discR = 18;
    ctx.save();
    ctx.translate(discX, discY);
    ctx.rotate(progress * 10);
    ctx.beginPath();
    ctx.arc(0, 0, discR, 0, Math.PI * 2);
    ctx.fillStyle = '#1e40af44';
    ctx.fill();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Метки на диске
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 14, Math.sin(a) * 14, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#93c5fd';
      ctx.fill();
    }
    ctx.restore();

    // --- Рисуем траекторию семяпровода ---
    const N_TRAJ = 200;
    const dx = (traj.xEnd - traj.xStart) / N_TRAJ;

    // Тень / трубка
    ctx.save();
    ctx.lineWidth = 10;
    ctx.strokeStyle = `${TRAJECTORIES[params.trajectoryType].color}22`;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= N_TRAJ; i++) {
      const xp = traj.xStart + i * dx;
      const yp = traj.y(xp);
      const [px, py] = physToPixel(xp, yp);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Основная линия траектории
    ctx.lineWidth = 3;
    ctx.strokeStyle = TRAJECTORIES[params.trajectoryType].color;
    ctx.beginPath();
    for (let i = 0; i <= N_TRAJ; i++) {
      const xp = traj.xStart + i * dx;
      const yp = traj.y(xp);
      const [px, py] = physToPixel(xp, yp);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // --- Трек скорости (последние 50 позиций) ---
    if (points.length > 0) {
      const iCurrent = Math.min(points.length - 1, Math.floor(progress * (points.length - 1)));
      const trailStart = Math.max(0, iCurrent - 50);
      ctx.save();
      for (let i = trailStart; i <= iCurrent; i++) {
        const pt = points[i];
        const [px, py] = physToPixel(pt.x, pt.y);
        const alpha = (i - trailStart) / 50;
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fillStyle = speedColor(pt.v, 0, 3) + Math.round(alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      }
      ctx.restore();

      // --- Текущее положение семени ---
      const pt = points[iCurrent];
      const [seedX, seedY] = physToPixel(pt.x, pt.y);

      // Векторы сил
      const forceScale = 8000;
      const yp = traj.dy(pt.x);
      const angle = Math.atan2(yp, 1);

      // Сила тяжести (вниз, зелёный)
      ctx.save();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(seedX, seedY);
      ctx.lineTo(seedX, seedY + params.mass * G * forceScale);
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.font = '9px monospace';
      ctx.fillText('mg', seedX + 3, seedY + params.mass * G * forceScale + 8);
      ctx.restore();

      // Нормальная реакция (перпендикуляр к траектории, жёлтый)
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);
      const nScale = pt.N * forceScale;
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(seedX, seedY);
      ctx.lineTo(seedX + nx * nScale, seedY - ny * nScale);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.font = '9px monospace';
      ctx.fillText('N', seedX + nx * nScale + 3, seedY - ny * nScale - 3);
      ctx.restore();

      // Сила трения (против движения, красный)
      const vxSign = pt.vx > 0 ? -1 : 1;
      ctx.save();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(seedX, seedY);
      ctx.lineTo(seedX + vxSign * Math.cos(angle) * pt.Ffr * forceScale,
                 seedY + vxSign * Math.sin(angle) * pt.Ffr * forceScale);
      ctx.stroke();
      ctx.fillStyle = '#f87171';
      ctx.font = '9px monospace';
      ctx.fillText('Fтр', seedX + vxSign * Math.cos(angle) * pt.Ffr * forceScale + 3,
                   seedY + vxSign * Math.sin(angle) * pt.Ffr * forceScale - 3);
      ctx.restore();

      // Само семя (эллипс)
      ctx.save();
      ctx.translate(seedX, seedY);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = speedColor(pt.v, 0, 3);
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      setCurrentPoint(pt);
      // Отклонение от агрегатной скорости
      setDeviation(Math.abs(pt.x * 1000 - params.vAggregate * pt.t * 1000));
    }

    // --- Оси и подписи ---
    ctx.save();
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    ctx.strokeRect(PAD_L, PAD_T, PLOT_W, PLOT_H);

    ctx.fillStyle = '#6b7280';
    ctx.font = '10px sans-serif';
    ctx.fillText('x, мм', PAD_L + PLOT_W / 2, CH - 5);
    ctx.save();
    ctx.translate(12, PAD_T + PLOT_H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('y, мм', 0, 0);
    ctx.restore();

    // Подписи осей
    const xLabels = [0, 25, 50, 75];
    xLabels.forEach(xMM => {
      const xPhys = xMM / 1000;
      if (xPhys <= traj.xEnd) {
        const [px] = physToPixel(xPhys, 0);
        ctx.fillText(`${xMM}`, px - 6, PAD_T + PLOT_H + 14);
        ctx.beginPath();
        ctx.moveTo(px, PAD_T + PLOT_H);
        ctx.lineTo(px, PAD_T + PLOT_H + 4);
        ctx.stroke();
      }
    });
    ctx.restore();

    // Легенда траектории
    ctx.save();
    ctx.fillStyle = TRAJECTORIES[params.trajectoryType].color;
    ctx.fillRect(PAD_L + 4, PAD_T + 4, 12, 3);
    ctx.fillStyle = '#d1d5db';
    ctx.font = '10px sans-serif';
    ctx.fillText(TRAJECTORIES[params.trajectoryType].label, PAD_L + 20, PAD_T + 10);
    ctx.restore();
  }, [params, points, traj, physToPixel]);

  // Анимационный цикл
  useEffect(() => {
    if (!params.isPlaying) {
      cancelAnimationFrame(animRef.current);
      return;
    }
    lastTimeRef.current = 0;

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const delta = (timestamp - lastTimeRef.current) / 1000; // секунды
      lastTimeRef.current = timestamp;

      progressRef.current += delta * params.simSpeed / simResult.duration / 4;
      if (progressRef.current >= 1) {
        progressRef.current = 0;
      }
      furrowOffsetRef.current += delta * params.vAggregate;

      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) drawFrame(ctx, progressRef.current, furrowOffsetRef.current);

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [params.isPlaying, params.simSpeed, params.vAggregate, simResult.duration, drawFrame]);

  // Рисуем статичный кадр при остановке
  useEffect(() => {
    if (!params.isPlaying) {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) drawFrame(ctx, progressRef.current, furrowOffsetRef.current);
    }
  }, [params.isPlaying, drawFrame]);

  // Первый рендер
  useEffect(() => {
    progressRef.current = 0;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawFrame(ctx, 0, 0);
  }, [drawFrame]);

  const cp = currentPoint;

  return (
    <div className="flex flex-col gap-2">
      {/* HUD */}
      <div className="flex gap-3 flex-wrap text-xs font-mono bg-slate-900 rounded px-3 py-2">
        <span>v = <span className="text-sky-300">{cp ? cp.v.toFixed(3) : '—'} м/с</span></span>
        <span>ρ = <span className="text-emerald-300">{cp ? (cp.rho > 100 ? '∞' : cp.rho.toFixed(3)) : '—'} м</span></span>
        <span>N = <span className="text-yellow-300">{cp ? (cp.N * 1000).toFixed(2) : '—'} мН</span></span>
        <span>Fтр = <span className="text-red-300">{cp ? (cp.Ffr * 1000).toFixed(2) : '—'} мН</span></span>
        <span>t = <span className="text-purple-300">{cp ? cp.t.toFixed(3) : '—'} с</span></span>
        <span>Откл. = <span className="text-orange-300">±{deviation.toFixed(1)} мм</span></span>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={CW * DPR}
        height={CH * DPR}
        style={{ width: '100%', height: 'auto', borderRadius: 8, border: '1px solid #1e3a5f', imageRendering: 'crisp-edges' }}
      />
    </div>
  );
}
