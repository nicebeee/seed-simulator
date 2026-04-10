import { useState, useCallback, useMemo } from 'react';
import { SimParams, SimResult } from '../types';
import { TRAJECTORIES } from '../physics/trajectories';
import { runSimulation } from '../physics/particleSolver';
import { DEFAULT_SEED_MASS, MATERIAL_PRESETS } from '../constants/seedData';

export const DEFAULT_PARAMS: SimParams = {
  v0: 1.7,
  k: 0.365,
  material: 'polymer',
  trajectoryType: 'clothoid',
  vAggregate: 1.666,
  H: 100,
  mass: DEFAULT_SEED_MASS,
  epsilon: 0.65,
  vWinning: 4.5,
  simSpeed: 1,
  isPlaying: false,
};

export function useSimulation() {
  const [params, setParams] = useState<SimParams>(DEFAULT_PARAMS);

  const updateParam = useCallback(<K extends keyof SimParams>(key: K, value: SimParams[K]) => {
    setParams(prev => {
      const next = { ...prev, [key]: value };
      // При смене материала обновляем k
      if (key === 'material') {
        next.k = MATERIAL_PRESETS[value as SimParams['material']].k;
      }
      return next;
    });
  }, []);

  const simResult: SimResult = useMemo(() => {
    const traj = TRAJECTORIES[params.trajectoryType];
    return runSimulation(traj, params.k, params.v0, params.mass);
  }, [params.trajectoryType, params.k, params.v0, params.mass]);

  return { params, updateParam, simResult };
}
