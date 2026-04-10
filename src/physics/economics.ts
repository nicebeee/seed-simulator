import { EcoParams, EcoResult } from '../types';

/**
 * Экономические расчёты (формулы 5.1-5.3)
 */

export function computeEconomics(params: EcoParams): EcoResult {
  const { balanceCost, amortRate, productivity, annualLoad, repairRate, laborRate } = params;
  const amort  = (balanceCost * amortRate) / (productivity * annualLoad);
  const repair = (balanceCost * repairRate) / (productivity * annualLoad);
  const labor  = laborRate / productivity;
  const total  = amort + repair + labor;
  return { amort, repair, labor, total };
}

export const BASE_PARAMS: EcoParams = {
  balanceCost: 910000,
  amortRate: 0.11,
  productivity: 0.25,
  annualLoad: 320,
  repairRate: 0.06,
  laborRate: 178,
  fieldArea: 200,
  yieldBase: 500,
  yieldGain: 0.166,
  priceOnion: 15,
};

export const MOD_PARAMS: EcoParams = {
  balanceCost: 920574.1,
  amortRate: 0.11,
  productivity: 0.375,
  annualLoad: 320,
  repairRate: 0.06,
  laborRate: 178,
  fieldArea: 200,
  yieldBase: 500,
  yieldGain: 0.166,
  priceOnion: 15,
};
