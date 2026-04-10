export const SEED_PROPERTIES = {
  name: 'Лук "Москва"',
  length: { mean: 3.02, min: 2.98, max: 3.31, unit: 'мм' },
  width:  { mean: 2.255, min: 2.20, max: 2.56, unit: 'мм' },
  thickness: { mean: 2.03, min: 1.98, max: 2.29, unit: 'мм' },
  equivalentSize: 2.41,          // мм
  mass1000: { mean: 3.883, min: 3.487, max: 4.080, unit: 'г' },
  bulkDensity: { mean: 514.7, min: 512.5, max: 516.9, unit: 'г/л' },
  massVariation: 5.4,             // %
  vWinning: { mean: 4.5, min: 4.0, max: 5.5, unit: 'м/с' },
  frictionCoeffs: {
    steelPainted:   { mean: 0.47, min: 0.45, max: 0.49 },
    steelUnpainted: { mean: 0.55, min: 0.54, max: 0.56 },
    rubber:         { mean: 0.62, min: 0.61, max: 0.63 },
    polymer:        { mean: 0.365, min: 0.35, max: 0.38 },
  },
  restitutionCoeff: { min: 0.3, max: 0.7 },
};

export const MATERIAL_PRESETS = {
  polymer: { k: 0.365, label: 'Полимер', color: '#60a5fa' },
  steel:   { k: 0.50,  label: 'Сталь',   color: '#94a3b8' },
  rubber:  { k: 0.62,  label: 'Резина',  color: '#f97316' },
};

// Масса одного семени в кг (среднее)
export const DEFAULT_SEED_MASS = 3.883e-6; // кг (3.883 мг)

export const G = 9.81; // м/с²
