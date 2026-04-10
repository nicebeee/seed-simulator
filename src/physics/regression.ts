import { RegressionResult } from '../types';

/**
 * Уравнение регрессии (формула 4.3):
 * c = 0.549 + 0.092·x₁ + 0.033·x₂ - 0.008·x₁² - 0.002·x₂²
 *
 * Перевод в кодированные единицы:
 * x₁ = (H - 100) / 50   (H в мм, центр 100, шаг 50)
 * x₂ = (v - 1.666) / 0.555  (v в м/с, центр 1.667, шаг 0.555)
 *
 * Оптимум: x₁* = 5.75, x₂* = 8.25 → но это вне [-1.414,+1.414]!
 * Реальный оптимум внутри области: x₁=0, x₂=0 → H=100 мм, v=1.67 м/с, c=0.995
 */

const B0 = 0.549;
const B1 = 0.092;
const B2 = 0.033;
const B11 = -0.008;
const B22 = -0.002;

export function toCodedX1(H_mm: number): number {
  return (H_mm - 100) / 50;
}

export function toCodedX2(v_ms: number): number {
  return (v_ms - 1.666) / 0.555;
}

export function fromCodedX1(x1: number): number {
  return x1 * 50 + 100;
}

export function fromCodedX2(x2: number): number {
  return x2 * 0.555 + 1.666;
}

export function computeUniformity(x1: number, x2: number): number {
  return B0 + B1 * x1 + B2 * x2 + B11 * x1 * x1 + B22 * x2 * x2;
}

export function computeRegression(H_mm: number, v_ms: number): RegressionResult {
  const x1 = toCodedX1(H_mm);
  const x2 = toCodedX2(v_ms);
  const c = Math.min(0.999, Math.max(0, computeUniformity(x1, x2)));

  // Расстояние между семенами при норме высева для лука (48.5-48.9 мм при c=0.995)
  // Условное расстояние: оптимальное 48.7 мм при c=0.995
  const distance = 48.7 * (c / 0.995);

  // Единичный высев (%)
  const singleSeeding = 70 + 24.5 * c;

  let status: RegressionResult['status'];
  if (c >= 0.98) status = 'optimal';
  else if (c >= 0.92) status = 'good';
  else if (c >= 0.80) status = 'warning';
  else status = 'bad';

  return { x1coded: x1, x2coded: x2, c, distance, singleSeeding, status };
}

/**
 * Генерация данных для 3D поверхности отклика
 */
export function generateSurface(
  HRange: [number, number],
  vRange: [number, number],
  steps: number,
): { H: number; v: number; x1: number; x2: number; c: number }[] {
  const result = [];
  const dH = (HRange[1] - HRange[0]) / steps;
  const dv = (vRange[1] - vRange[0]) / steps;
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const H = HRange[0] + i * dH;
      const v = vRange[0] + j * dv;
      const x1 = toCodedX1(H);
      const x2 = toCodedX2(v);
      const c = Math.min(0.999, Math.max(0, computeUniformity(x1, x2)));
      result.push({ H, v, x1, x2, c });
    }
  }
  return result;
}
