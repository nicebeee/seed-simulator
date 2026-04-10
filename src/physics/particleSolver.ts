import { SimPoint, SimResult } from '../types';
import { TrajectoryDef } from './trajectories';
import { G } from '../constants/seedData';

/**
 * Решение ОДУ методом Рунге-Кутта 4-го порядка (формула 2.12)
 * Состояние: [x, vx] где vx = dx/dt
 *
 * ẍ = -[(g + ẋ²·y''(x))·(k + y'(x))] / [1 + (y'(x))²]
 */
function rhs(x: number, vx: number, traj: TrajectoryDef, k: number): number {
  const yp = traj.dy(x);
  const ypp = traj.d2y(x);
  const denom = 1 + yp * yp;
  if (Math.abs(denom) < 1e-10) return 0;
  return -((G + vx * vx * ypp) * (k + yp)) / denom;
}

export function computeRadius(x: number, traj: TrajectoryDef): number {
  const yp = traj.dy(x);
  const ypp = traj.d2y(x);
  if (Math.abs(ypp) < 1e-10) return 1e6;
  return Math.pow(1 + yp * yp, 1.5) / Math.abs(ypp);
}

export function runSimulation(
  traj: TrajectoryDef,
  k: number,
  v0: number,
  mass: number,
): SimResult {
  const dt = 0.0005;
  const MAX_T = 5.0;

  // Начальная скорость: v0 направлена по касательной вниз
  // vx = v0 / sqrt(1 + dy(0)²), но dy(0) для клотоиды < 0
  const yp0 = traj.dy(traj.xStart);
  const tanAngle = Math.abs(yp0);
  let vx = v0 / Math.sqrt(1 + tanAngle * tanAngle);

  // Если dy < 0 (траектория идёт вниз при увеличении x) → vx > 0 нормально
  // Если dy > 0 (парабола вверх) → корректируем знак
  if (yp0 < 0) {
    // клотоида: x растёт, y убывает → vy = dy * vx < 0 ✓
    vx = Math.abs(vx);
  }

  let x = traj.xStart;
  let t = 0;
  const points: SimPoint[] = [];

  // Добавляем начальную точку
  const addPoint = (x: number, vx: number, t: number) => {
    const yp = traj.dy(x);
    const vy = yp * vx;
    const v = Math.sqrt(vx * vx + vy * vy);
    const rho = computeRadius(x, traj);
    const alpha = Math.atan(Math.abs(yp));
    const N = mass * (G * Math.sin(alpha) + v * v / rho);
    const Ffr = k * Math.abs(N);
    points.push({
      t, x, y: traj.y(x),
      vx, vy, v, N, rho, alpha, Ffr,
    });
  };

  addPoint(x, vx, t);

  let steps = 0;
  while (x < traj.xEnd && t < MAX_T && steps < 500000) {
    const k1v = rhs(x, vx, traj, k);
    const k2v = rhs(x + vx * dt / 2, vx + k1v * dt / 2, traj, k);
    const k3v = rhs(x + vx * dt / 2, vx + k2v * dt / 2, traj, k);
    const k4v = rhs(x + vx * dt, vx + k3v * dt, traj, k);

    vx += (k1v + 2 * k2v + 2 * k3v + k4v) * dt / 6;
    x += vx * dt;
    t += dt;
    steps++;

    if (steps % 10 === 0) {
      addPoint(Math.min(x, traj.xEnd), Math.max(vx, 0), t);
    }
  }

  // Финальная точка
  if (x >= traj.xEnd) {
    addPoint(traj.xEnd, vx, t);
  }

  return {
    points,
    duration: t,
    landX: x,
  };
}
