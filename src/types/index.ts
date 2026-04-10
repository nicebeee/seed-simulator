export interface SimParams {
  v0: number;          // начальная скорость семени, м/с
  k: number;           // коэффициент трения
  material: 'polymer' | 'steel' | 'rubber';
  trajectoryType: 'circle' | 'parabola' | 'clothoid';
  vAggregate: number;  // скорость агрегата, м/с
  H: number;           // высота падения, мм
  mass: number;        // масса семени, кг
  epsilon: number;     // коэффициент восстановления
  vWinning: number;   // скорость витания, м/с
  simSpeed: number;    // 0.25, 1, 4
  isPlaying: boolean;
}

export interface SimPoint {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  v: number;
  N: number;
  rho: number;
  alpha: number;   // угол наклона касательной
  Ffr: number;     // сила трения
}

export interface SimResult {
  points: SimPoint[];
  duration: number;
  landX: number;   // x точки падения семени
}

export interface EcoParams {
  balanceCost: number;    // руб
  amortRate: number;      // 0..1
  productivity: number;   // га/ч
  annualLoad: number;     // ч
  repairRate: number;     // 0..1
  laborRate: number;      // руб/чел-ч
  fieldArea: number;      // га
  yieldBase: number;      // т/га
  yieldGain: number;      // 0..1
  priceOnion: number;     // руб/кг
}

export interface EcoResult {
  amort: number;          // руб/га
  repair: number;         // руб/га
  labor: number;          // руб/га
  total: number;          // руб/га
}

export interface RegressionResult {
  x1coded: number;
  x2coded: number;
  c: number;
  distance: number;       // расстояние между семенами, мм
  singleSeeding: number;  // единичный высев, %
  status: 'optimal' | 'good' | 'warning' | 'bad';
}
