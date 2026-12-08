import { z } from 'zod';

export const PreferencesV1Schema = z.object({
  version: z.literal(1),
  theme: z.enum(['light', 'dark']),
  lang: z.enum(['zh', 'en']),
  view: z.enum(['network', 'sequence']),
  sidebarOpen: z.boolean(),
  speed: z.union([z.literal(0.5), z.literal(1), z.literal(1.5), z.literal(2)]),
  shortcutsEnabled: z.boolean().default(true),
});

export type PreferencesV1 = z.infer<typeof PreferencesV1Schema>;

export const DEFAULT_PREFERENCES: PreferencesV1 = {
  version: 1,
  theme: 'light',
  lang: 'zh',
  view: 'network',
  sidebarOpen: true,
  speed: 1,
  shortcutsEnabled: true,
};
