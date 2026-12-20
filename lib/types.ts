import Constants from 'expo-constants';

export type PipeLocation = 'exterior' | 'crawlspace' | 'garage' | 'interior';
export const LOCATIONS: { id: PipeLocation; label: string; icon: string }[] = [
  { id: 'exterior', label: 'Exterior wall', icon: 'home' },
  { id: 'crawlspace', label: 'Crawlspace', icon: 'layers' },
  { id: 'garage', label: 'Garage', icon: 'car' },
  { id: 'interior', label: 'Interior wall', icon: 'shield-checkmark' },
];
export const LOCATION_LABEL: Record<PipeLocation, string> = {
  exterior: 'Exterior wall', crawlspace: 'Crawlspace', garage: 'Garage', interior: 'Interior wall',
};
export type Insulation = 'none' | 'some' | 'good';
export const INSULATIONS: { id: Insulation; label: string; icon: string }[] = [
  { id: 'none', label: 'No insulation', icon: 'alert-circle' },
  { id: 'some', label: 'Some insulation', icon: 'remove-circle' },
  { id: 'good', label: 'Well insulated', icon: 'checkmark-circle' },
];
export const INSULATION_LABEL: Record<Insulation, string> = {
  none: 'No insulation', some: 'Some insulation', good: 'Well insulated',
};
export type Heating = 'steady' | 'low' | 'off';
export const HEATINGS: { id: Heating; label: string; icon: string }[] = [
  { id: 'steady', label: 'Heat steady 65F+', icon: 'flame' },
  { id: 'low', label: 'Heat low, under 60F', icon: 'thermometer' },
  { id: 'off', label: 'Heat off', icon: 'snow' },
];
export const HEATING_LABEL: Record<Heating, string> = {
  steady: 'Heat steady (65F or more)', low: 'Heat low (under 60F)', off: 'Heat off',
};
export type Occupancy = 'home' | 'away';
export const OCCUPANCIES: { id: Occupancy; label: string; icon: string }[] = [
  { id: 'home', label: 'Home tonight', icon: 'person' },
  { id: 'away', label: 'Away tonight', icon: 'airplane' },
];
export const OCCUPANCY_LABEL: Record<Occupancy, string> = { home: 'Home tonight', away: 'Away tonight' };
export type Drip = 'none' | 'slow' | 'steady';
export const DRIPS: { id: Drip; label: string; icon: string }[] = [
  { id: 'none', label: 'Faucets closed', icon: 'lock-closed' },
  { id: 'slow', label: 'Slow drip set', icon: 'water' },
  { id: 'steady', label: 'Steady trickle set', icon: 'water-outline' },
];
export const DRIP_LABEL: Record<Drip, string> = {
  none: 'Faucets closed', slow: 'Slow drip set', steady: 'Steady trickle set',
};
export interface HomeInput {
  homeName: string;
  /** Forecast overnight low, degrees Fahrenheit. */
  lowTempF: number;
  /** Hours expected below freezing (32F). */
  hoursBelow: number;
  location: PipeLocation;
  insulation: Insulation;
  heating: Heating;
  occupancy: Occupancy;
  drip: Drip;
  /** Whether the user knows where the main shutoff valve is. */
  shutoffKnown: boolean;
}
export interface SavedHome extends HomeInput { id: string; savedAt: number; }
export type RiskBand = 'low' | 'guarded' | 'high' | 'severe';
export const BAND_LABEL: Record<RiskBand, string> = {
  low: 'Low', guarded: 'Guarded', high: 'High', severe: 'Severe',
};
export type HistoryKind = 'check' | 'home' | 'coach';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  /** JSON snapshot of the HomeInput, for one tap reuse. */
  detail: string | null;
}
export type CoachKind = 'plan' | 'message' | 'checklist';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'plan', label: 'Plain words plan' },
  { id: 'message', label: 'Note for family or landlord' },
  { id: 'checklist', label: 'Tonight checklist' },
];
export const DISCLAIMER = 'PipeGuard gives general guidance only. It is not a plumber and not a substitute for professional advice, and its risk score is an estimate from what you enter, not a measurement of your pipes. If a pipe bursts, shut off the main water valve right away and call a licensed plumber. If water is near electrical outlets or wiring, stay clear and call for help.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the Python backend is connected with its server side key. The thermometer, risk score, action plan, checklists and saved homes work fully on device either way.';
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
