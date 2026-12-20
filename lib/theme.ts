import { useWindowDimensions } from 'react-native';
/**
 * PipeGuard design tokens.
 * Identity: "warm house, cold night". Deep ink navy #14213D with
 * copper #C96F2E and amber warmth on warm off-white #FBF3E8, frost
 * blue only as the cold signal. Display face Space Grotesk 700 via
 * @expo-google-fonts/space-grotesk. Deliberately unlike the previous
 * app (sky/lavender/mint aurora, serif display, top segmented tabs,
 * circular dial): PipeGuard uses a flat labeled bottom dock, a
 * vertical thermometer column hero, and a timeline checklist.
 */
export const palette = {
  navy: '#14213D', navyDeep: '#0C1628', navySoft: '#DCE3F0',
  copper: '#C96F2E', copperDeep: '#9A4E16', copperSoft: '#F7E3D2',
  amber: '#E9A13B', amberDeep: '#92600E', amberSoft: '#FBEED3',
  frost: '#7FB3D5', frostDeep: '#2E6E9E', frostSoft: '#E1EEF7',
  ground: '#FBF3E8', groundDeep: '#F3E4CF',
  surface: '#FFFFFF', surfaceSoft: '#FFF9F1',
  ink: '#14213D', inkSoft: '#46536E', inkLight: '#7A8499',
  body: '#2C3852', muted: '#D8CDBB', line: 'rgba(20, 33, 61, 0.16)',
  ok: '#1E7A4C', okSoft: '#DDF2E4', warn: '#B45309', warnSoft: '#FEF3C7',
  error: '#B42318', errorSoft: '#FDE3E0', success: '#1E7A4C', successSoft: '#DDF2E4',
  glass: 'rgba(255, 252, 247, 0.82)', glassStrong: 'rgba(255, 252, 247, 0.96)',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 30, sheet: 38, pill: 999, input: 16 } as const;
export const font = { display: 'SpaceGrotesk_700Bold', displayHeavy: 'SpaceGrotesk_700Bold', bold: 'SpaceGrotesk_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 40, letterSpacing: -0.3 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 55, letterSpacing: -0.5 },
  dialNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 68, letterSpacing: -1 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 29, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#14213D', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#C96F2E', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#14213D', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded, 1024 and 1440 desktop. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 640, pad: 24, columns: 3, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1000, pad: 30, columns: 4, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1120, pad: 36, columns: 4, twoPane: true, display: type.displayWide };
}
