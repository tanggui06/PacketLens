import { create } from 'zustand';
import { DEFAULT_PROGRESS, type ProgressV1 } from '../../domain/schemas';

export const useProgressStore = create<ProgressV1>(() => ({
  ...DEFAULT_PROGRESS,
  protocols: {},
}));
