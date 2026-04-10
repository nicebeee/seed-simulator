import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { computeUniformity, toCodedX1, toCodedX2 } from '../physics/regression';

const H_RANGE: [number, number] = [50, 150];
const V_RANGE: [number, number] = [1.11, 2.22];
const STEPS = 30;

function cToColor(c: number): THREE.Color {
  // красный < 0.7 → жёлтый 0.85 → зелёный >= 0.92
  if (c >= 0.92) return new THREE.Color(0x22c55e);
  if (c >= 0.85) {
    const t = (c - 0.85) / 0.07;
    return new THREE.Color(
      Math.round((1 - t) * 234 + t * 34),
      Math.round((1 - t) * 179 + t * 197),
      Math.round(t * 94)
    );
  }
  const t = Math.min(1, (c - 0.5) / 0.35);
  return new THREE.Color(
    Math.round(220),
    Math.round(t * 120),
    0
  );
}

interface SurfaceProps {
  currentH: number;
  currentV: number;
}

function Surface({ currentH, currentV }: SurfaceProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const { geometry, vertices } = useMemo(() => {
    const verts: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const N = STEPS + 1;
    const dH = (H_RANGE[1] - H_RANGE[0]) / STEPS;
    const dV = (V_RANGE[1] - V_RANGE[0]) / STEPS;

    for (let i = 0; i <= STEPS; i++) {
      for (let j = 0; j <= STEPS; j++) {
        const H = H_RANGE[0] + i * dH;
        const v = V_RANGE[0] + j * dV;
        const x1 = toCodedX1(H);
        const x2 = toCodedX2(v);
        const c = Math.min(0.999, Math.max(0, computeUniformity(x1, x2)));

        // Координаты: x = H (нормированный), z = v (нормированный), y = c
        const xPos = (H - H_RANGE[0]) / (H_RANGE[1] - H_RANGE[0]) * 4 - 2;
        const zPos = (v - V_RANGE[0]) / (V_RANGE[1] - V_RANGE[0]) * 4 - 2;
        const yPos = (c - 0.5) * 4;

        verts.push(xPos, yPos, zPos);

        const col = cToColor(c);
        colors.push(col.r, col.g, col.b);
      }
    }

    for (let i = 0; i < STEPS; i++) {
      for (let j = 0; j < STEPS; j++) {
        const a = i * N + j;
        const b = a + 1;
        const c = a + N;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    return { geometry: geo, vertices: verts };
  }, []);

  // Позиция текущей точки
  const currentX1 = toCodedX1(currentH);
  const currentX2 = toCodedX2(currentV);
  const currentC = Math.min(0.999, Math.max(0, computeUniformity(currentX1, currentX2)));
  const curXPos = (currentH - H_RANGE[0]) / (H_RANGE[1] - H_RANGE[0]) * 4 - 2;
  const curZPos = (currentV - V_RANGE[0]) / (V_RANGE[1] - V_RANGE[0]) * 4 - 2;
  const curYPos = (currentC - 0.5) * 4 + 0.15;

  // Оптимальная точка (H=100, v=1.67, c=0.995)
  const optXPos = 0;
  const optZPos = (1.666 - V_RANGE[0]) / (V_RANGE[1] - V_RANGE[0]) * 4 - 2;
  const optYPos = (0.995 - 0.5) * 4 + 0.2;

  return (
    <>
      <mesh ref={meshRef} geometry={geometry}>
        <meshPhongMaterial vertexColors side={THREE.DoubleSide} shininess={30} />
      </mesh>

      {/* Сетка */}
      <mesh geometry={geometry}>
        <meshBasicMaterial vertexColors wireframe opacity={0.08} transparent />
      </mesh>

      {/* Текущая точка (красная) */}
      <mesh position={[curXPos, curYPos, curZPos]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
      </mesh>

      {/* Оптимальная точка (золотая звезда) */}
      <mesh position={[optXPos, optYPos, optZPos]}>
        <octahedronGeometry args={[0.12]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.8} />
      </mesh>

      {/* Подписи осей */}
      <Text position={[2.4, -1, 0]} fontSize={0.15} color="#60a5fa" anchorX="center">H, мм</Text>
      <Text position={[-2.4, -1, 0]} fontSize={0.1} color="#9ca3af" anchorX="center">50</Text>
      <Text position={[2.2, -1, 0]} fontSize={0.1} color="#9ca3af" anchorX="center">150</Text>
      <Text position={[0, -1, 2.4]} fontSize={0.15} color="#a78bfa" anchorX="center">v, м/с</Text>
      <Text position={[0, 2.5, 0]} fontSize={0.15} color="#4ade80" anchorX="center">c</Text>
    </>
  );
}

interface Props {
  currentH: number;
  currentV: number;
}

export default function ResponseSurface3D({ currentH, currentV }: Props) {
  const [showGradient, setShowGradient] = useState(false);

  const x1 = toCodedX1(currentH);
  const x2 = toCodedX2(currentV);
  const c = computeUniformity(x1, x2);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex gap-4 text-xs font-mono">
          <span>H = <span className="text-sky-300">{currentH} мм</span></span>
          <span>v = <span className="text-purple-300">{currentV.toFixed(3)} м/с</span></span>
          <span>x₁ = <span className="text-slate-300">{x1.toFixed(3)}</span></span>
          <span>x₂ = <span className="text-slate-300">{x2.toFixed(3)}</span></span>
          <span>c = <span className={c >= 0.98 ? 'text-green-400' : c >= 0.92 ? 'text-yellow-400' : 'text-red-400'}>
            {Math.min(0.999, Math.max(0, c)).toFixed(3)}
          </span></span>
        </div>
        <button
          onClick={() => setShowGradient(g => !g)}
          className="text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-300"
        >
          {showGradient ? 'Скрыть' : 'Показать'} градиент
        </button>
      </div>

      {/* 3D Canvas */}
      <div style={{ height: 380, borderRadius: 8, overflow: 'hidden', background: '#0d1117', border: '1px solid #1e3a5f' }}>
        <Canvas camera={{ position: [4, 3, 5], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={0.8} />
          <directionalLight position={[-5, 3, -5]} intensity={0.3} />
          <Surface currentH={currentH} currentV={currentV} />
          <OrbitControls enablePan enableZoom enableRotate />
          <gridHelper args={[5, 10, '#1e3a5f', '#1e3a5f']} position={[0, -1.5, 0]} />
        </Canvas>
      </div>

      {/* Легенда */}
      <div className="flex items-center gap-3 text-xs">
        <div className="flex items-center gap-1">
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ef4444' }} />
          <span className="text-slate-400">Текущие параметры</span>
        </div>
        <div className="flex items-center gap-1">
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#fbbf24' }} />
          <span className="text-slate-400">Оптимум (H=100, v=1.67, c=0.995)</span>
        </div>
        <div className="ml-auto flex gap-2 items-center">
          <div className="w-20 h-3 rounded" style={{ background: 'linear-gradient(to right, #dc2626, #facc15, #22c55e)' }} />
          <span className="text-slate-500">0.5 → 1.0</span>
        </div>
      </div>

      {/* 2D изолинии (упрощённые через SVG) */}
      <ContourPlot currentH={currentH} currentV={currentV} />
    </div>
  );
}

function ContourPlot({ currentH, currentV }: Props) {
  const W = 340, H_SVG = 200;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const innerW = W - padding.left - padding.right;
  const innerH = H_SVG - padding.top - padding.bottom;

  const toSVG = (H: number, v: number): [number, number] => [
    padding.left + (H - 50) / 100 * innerW,
    padding.top + (1 - (v - 1.11) / 1.11) * innerH,
  ];

  // Изолинии c = [0.7, 0.8, 0.9, 0.92, 0.95, 0.995]
  const levels = [0.7, 0.8, 0.9, 0.92, 0.95];
  const levelColors = ['#7f1d1d', '#dc2626', '#f97316', '#facc15', '#86efac'];

  const contourPaths = levels.map((level, li) => {
    const pts: string[] = [];
    const N = 40;
    for (let i = 0; i <= N; i++) {
      const H_val = 50 + i * 100 / N;
      // Найти v при которой c = level
      const x1 = toCodedX1(H_val);
      // c = B0 + B1*x1 + B2*x2 - B11*x1² - B22*x2²
      // 0.002*x2² - 0.033*x2 + (0.549 + 0.092*x1 - 0.008*x1² - level) = 0
      const A = 0.002, B = -0.033;
      const C = 0.549 + 0.092 * x1 - 0.008 * x1 * x1 - level;
      const disc = B * B - 4 * A * C;
      if (disc >= 0) {
        const x2 = (-B - Math.sqrt(disc)) / (2 * A);
        const v = x2 * 0.555 + 1.666;
        if (v >= 1.11 && v <= 2.22) {
          const [px, py] = toSVG(H_val, v);
          pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
        }
      }
    }
    return { path: pts.join(' '), color: levelColors[li], label: level.toFixed(2) };
  });

  const [curX, curY] = toSVG(currentH, currentV);
  const [optX, optY] = toSVG(100, 1.666);

  return (
    <div className="card p-3">
      <div className="text-xs text-slate-400 mb-1">Контурный график (изолинии равномерности)</div>
      <svg width={W} height={H_SVG} style={{ overflow: 'visible' }}>
        {/* Фон */}
        <rect x={padding.left} y={padding.top} width={innerW} height={innerH} fill="#0d1117" rx={4} />

        {/* Изолинии */}
        {contourPaths.map(({ path, color, label }) => path && (
          <g key={label}>
            <path d={path} stroke={color} strokeWidth={1.5} fill="none" strokeDasharray="4 2" />
            <text x={padding.left + innerW + 3} y={padding.top + 5} fill={color} fontSize={9}>{label}</text>
          </g>
        ))}

        {/* Текущая точка */}
        <circle cx={curX} cy={curY} r={5} fill="#ef4444" stroke="white" strokeWidth={1} />

        {/* Оптимум */}
        <polygon
          points={`${optX},${optY - 7} ${optX + 6},${optY + 5} ${optX - 6},${optY + 5}`}
          fill="#fbbf24" stroke="white" strokeWidth={1}
        />

        {/* Оси */}
        <line x1={padding.left} y1={padding.top + innerH} x2={padding.left + innerW} y2={padding.top + innerH} stroke="#374151" strokeWidth={1} />
        <line x1={padding.left} y1={padding.top} x2={padding.left} y2={padding.top + innerH} stroke="#374151" strokeWidth={1} />

        {/* Подписи */}
        <text x={padding.left} y={padding.top + innerH + 15} fill="#6b7280" fontSize={9}>50 мм</text>
        <text x={padding.left + innerW - 15} y={padding.top + innerH + 15} fill="#6b7280" fontSize={9}>150 мм</text>
        <text x={padding.left - 35} y={padding.top} fill="#6b7280" fontSize={9}>2.22 м/с</text>
        <text x={padding.left - 35} y={padding.top + innerH} fill="#6b7280" fontSize={9}>1.11 м/с</text>
        <text x={padding.left + innerW / 2 - 15} y={H_SVG - 2} fill="#6b7280" fontSize={9}>H, высота падения</text>
      </svg>
    </div>
  );
}
