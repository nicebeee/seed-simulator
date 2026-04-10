export interface FormulaItem {
  id: string;
  title: string;
  latex: string;
  description: string;
  variables: { sym: string; desc: string; value?: string }[];
  refFormula: string;
}

export const FORMULAS: FormulaItem[] = [
  {
    id: 'motion',
    title: 'Уравнение движения (Лагранж)',
    latex: '\\ddot{x} = -\\dfrac{(g + \\dot{x}^2 y\'\'(x))\\cdot(k+y\'(x))}{1+(y\'(x))^2}',
    description: 'Основное уравнение движения частицы по криволинейному семяпроводу (формула 2.12)',
    variables: [
      { sym: 'x(t)', desc: 'горизонтальная координата семени, м' },
      { sym: 'y(x)', desc: 'форма семяпровода (траектория)' },
      { sym: 'g', desc: 'ускорение свободного падения', value: '9.81 м/с²' },
      { sym: 'k', desc: 'коэффициент трения' },
    ],
    refFormula: '2.12',
  },
  {
    id: 'curvature',
    title: 'Радиус кривизны',
    latex: '\\rho = \\dfrac{[1+(y\'(x))^2]^{3/2}}{y\'\'(x)}',
    description: 'Радиус кривизны траектории в текущей точке (формула 2.10)',
    variables: [
      { sym: "y'(x)", desc: 'первая производная формы траектории' },
      { sym: "y''(x)", desc: 'вторая производная формы траектории' },
    ],
    refFormula: '2.10',
  },
  {
    id: 'normal',
    title: 'Нормальная реакция',
    latex: 'N = mg\\sin\\alpha + \\dfrac{mv^2}{\\rho}',
    description: 'Нормальная реакция стенки семяпровода на семя',
    variables: [
      { sym: 'm', desc: 'масса семени, кг' },
      { sym: 'g', desc: 'ускорение свободного падения', value: '9.81 м/с²' },
      { sym: 'α', desc: 'угол наклона касательной к горизонту' },
      { sym: 'v', desc: 'скорость семени, м/с' },
      { sym: 'ρ', desc: 'радиус кривизны, м' },
    ],
    refFormula: '—',
  },
  {
    id: 'constSpeed',
    title: 'Условие постоянной скорости',
    latex: 'g\\sin\\alpha - \\dfrac{kv^2}{\\rho} - kg\\cos\\alpha = 0',
    description: 'Условие постоянной скорости движения семени (формула 2.17)',
    variables: [
      { sym: 'k', desc: 'коэффициент трения' },
      { sym: 'ρ', desc: 'радиус кривизны, м' },
    ],
    refFormula: '2.17',
  },
  {
    id: 'optimalODE',
    title: 'Оптимальная траектория (ОДУ)',
    latex: 'y\'\' = -\\dfrac{g}{v^2}\\cdot\\left(1+\\dfrac{y\'}{k}\\right)\\cdot(1+y\'^2)',
    description: 'ОДУ оптимальной траектории при постоянной скорости (формула 2.18)',
    variables: [
      { sym: 'v', desc: 'скорость движения семени = const, м/с' },
      { sym: 'k', desc: 'коэффициент трения' },
    ],
    refFormula: '2.18',
  },
  {
    id: 'clothoid',
    title: 'Аппроксимация оптимальной траектории',
    latex: 'y(x) = \\dfrac{0.00081}{x+0.0125} - 0.643x + 0.0379',
    description: 'Аппроксимация клотоиды при v=1.7 м/с, x₀=0, y₀=0.107 м (формула 2.20)',
    variables: [
      { sym: 'x', desc: 'горизонтальная координата, м ∈ [0, 0.0748]' },
      { sym: 'y', desc: 'вертикальная координата, м' },
    ],
    refFormula: '2.20',
  },
  {
    id: 'regression',
    title: 'Уравнение регрессии качества высева',
    latex: 'c = 0.549 + 0.092x_1 + 0.033x_2 - 0.008x_1^2 - 0.002x_2^2',
    description: 'Уравнение регрессии относительной равномерности высева (формула 4.3)',
    variables: [
      { sym: 'c', desc: 'равномерность высева, 0..1 (оптимум = 0.995)' },
      { sym: 'x₁', desc: 'высота падения семян в кодированных единицах' },
      { sym: 'x₂', desc: 'скорость высевающего органа в кодированных единицах' },
    ],
    refFormula: '4.3',
  },
  {
    id: 'amort',
    title: 'Амортизация',
    latex: 'A_r = \\dfrac{B_r \\cdot a}{W \\cdot Q}',
    description: 'Годовые отчисления на амортизацию (формула 5.1)',
    variables: [
      { sym: 'Bᵣ', desc: 'балансовая стоимость, руб' },
      { sym: 'a', desc: 'норма амортизации' },
      { sym: 'W', desc: 'производительность, га/ч' },
      { sym: 'Q', desc: 'годовая загрузка, ч' },
    ],
    refFormula: '5.1',
  },
  {
    id: 'friction_coef',
    title: 'Коэффициент трения',
    latex: 'f = \\dfrac{T}{N}',
    description: 'Коэффициент трения скольжения (формула 3.1)',
    variables: [
      { sym: 'T', desc: 'касательная сила, Н' },
      { sym: 'N', desc: 'нормальная реакция, Н' },
    ],
    refFormula: '3.1',
  },
  {
    id: 'restitution',
    title: 'Упругость (коэффициент восстановления)',
    latex: '\\varepsilon = \\dfrac{U}{V}',
    description: 'Коэффициент восстановления при ударе семени (формула 3.2)',
    variables: [
      { sym: 'V', desc: 'скорость до удара, м/с' },
      { sym: 'U', desc: 'скорость после удара, м/с' },
    ],
    refFormula: '3.2',
  },
];
