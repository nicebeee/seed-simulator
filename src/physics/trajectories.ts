// Три формы траектории семяпровода

export type TrajectoryFn = (x: number) => number;
export type DerivFn = (x: number) => number;

export interface TrajectoryDef {
  y: TrajectoryFn;
  dy: DerivFn;
  d2y: DerivFn;
  xStart: number;
  xEnd: number;
  yStart: number;
  label: string;
  color: string;
}

// Числовые производные (используются для дуги окружности и параболы)
function numDy(f: TrajectoryFn, x: number, h = 1e-6): number {
  return (f(x + h) - f(x - h)) / (2 * h);
}
function numD2y(f: TrajectoryFn, x: number, h = 1e-6): number {
  return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
}

// --- 1. Дуга окружности ---
// y = R - sqrt(R² - x²), R = 0.1 м
// Начало: x=0, y=0; конец: x~0.075, y~...
const R_circle = 0.10;
function circleY(x: number): number {
  const inner = R_circle * R_circle - x * x;
  if (inner < 0) return 0;
  return R_circle - Math.sqrt(inner);
}
function circleDy(x: number): number {
  const inner = R_circle * R_circle - x * x;
  if (inner <= 0) return 1e6;
  return x / Math.sqrt(inner);
}
function circleD2y(x: number): number {
  const inner = R_circle * R_circle - x * x;
  if (inner <= 0) return 1e6;
  return R_circle * R_circle / Math.pow(inner, 1.5);
}

// --- 2. Парабола ---
// y(x) = a*(x - b)²  с параметрами, дающими разумную форму
// При a=18, b=0: y(0)=0, y(0.075)=0.1013
const A_par = 18.0;
function parabolaY(x: number): number {
  return A_par * x * x;
}
function parabolaDy(x: number): number {
  return 2 * A_par * x;
}
function parabolaD2y(_x: number): number {
  return 2 * A_par;
}

// --- 3. Клотоида (оптимальная траектория, формула 2.20) ---
// y(x) = 0.00081/(x + 0.0125) - 0.643*x + 0.0379
// При x=0: y = 0.00081/0.0125 + 0.0379 = 0.0648 + 0.0379 = 0.1027 ≈ 0.107 м
// При y=0: решаем уравнение → x ≈ 0.0748 м
function clothoidY(x: number): number {
  return 0.00081 / (x + 0.0125) - 0.643 * x + 0.0379;
}
function clothoidDy(x: number): number {
  return -0.00081 / Math.pow(x + 0.0125, 2) - 0.643;
}
function clothoidD2y(x: number): number {
  return 2 * 0.00081 / Math.pow(x + 0.0125, 3);
}

// Находим xEnd для клотоиды (где y=0)
function findClothoidXEnd(): number {
  let x = 0.001;
  while (x < 0.2) {
    if (clothoidY(x) <= 0) return x;
    x += 0.0001;
  }
  return 0.0748;
}

const CLOTHOID_X_END = findClothoidXEnd();
const CLOTHOID_Y_START = clothoidY(0);

// Для окружности и параболы нормируем так, чтобы yStart = CLOTHOID_Y_START
// и xEnd примерно совпадал с CLOTHOID_X_END

// Окружность: yStart = circleY(0) = 0, не совпадает.
// Перенесём: y_circle(x) = CLOTHOID_Y_START - circleY_shifted(x)
// Используем семяпровод как падение: семя начинает сверху
// Для простоты: берём вертикальную шкалу от yStart до 0

// Нормируем: все траектории задаём относительно одного начала (0, yStart)
// и конца (xEnd, 0)

// Масштабированная дуга окружности
const CIRCLE_XEND = CLOTHOID_X_END;
function scaledCircleY(x: number): number {
  // Используем R такое, что arc от 0 до CIRCLE_XEND
  const R = (CLOTHOID_Y_START * CLOTHOID_Y_START + CIRCLE_XEND * CIRCLE_XEND) / (2 * CLOTHOID_Y_START);
  const inner = R * R - (x - 0) * (x - 0);
  if (inner < 0) return 0;
  return Math.sqrt(inner) - (R - CLOTHOID_Y_START);
}
function scaledCircleDy(x: number): number {
  return numDy(scaledCircleY, x);
}
function scaledCircleD2y(x: number): number {
  return numD2y(scaledCircleY, x);
}

// Масштабированная парабола
function scaledParabolaY(x: number): number {
  // y = CLOTHOID_Y_START - CLOTHOID_Y_START/(CIRCLE_XEND²) * x²
  return CLOTHOID_Y_START * (1 - (x / CIRCLE_XEND) * (x / CIRCLE_XEND));
}
function scaledParabolaDy(x: number): number {
  return -2 * CLOTHOID_Y_START * x / (CIRCLE_XEND * CIRCLE_XEND);
}
function scaledParabolaD2y(_x: number): number {
  return -2 * CLOTHOID_Y_START / (CIRCLE_XEND * CIRCLE_XEND);
}

export const TRAJECTORIES: Record<string, TrajectoryDef> = {
  circle: {
    y: scaledCircleY,
    dy: scaledCircleDy,
    d2y: scaledCircleD2y,
    xStart: 0,
    xEnd: CLOTHOID_X_END,
    yStart: CLOTHOID_Y_START,
    label: 'Дуга окружности',
    color: '#60a5fa',
  },
  parabola: {
    y: scaledParabolaY,
    dy: scaledParabolaDy,
    d2y: scaledParabolaD2y,
    xStart: 0,
    xEnd: CLOTHOID_X_END,
    yStart: CLOTHOID_Y_START,
    label: 'Парабола',
    color: '#f59e0b',
  },
  clothoid: {
    y: clothoidY,
    dy: clothoidDy,
    d2y: clothoidD2y,
    xStart: 0,
    xEnd: CLOTHOID_X_END,
    yStart: CLOTHOID_Y_START,
    label: 'Клотоида (оптимальная)',
    color: '#4ade80',
  },
};
