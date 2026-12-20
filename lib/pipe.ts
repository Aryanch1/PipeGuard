import type { HomeInput, PipeLocation, RiskBand } from './types';

/**
 * PipeGuard freeze risk engine: a transparent, on-device estimate.
 *
 * Model: risk points add up from how cold the night gets, how long it
 * stays below freezing, where the pipes run, how well they are
 * insulated, how the home is heated, whether anyone is home, and
 * whether faucets drip. Pipes in exterior walls, crawlspaces and
 * garages freeze first; moving water and steady heat protect them.
 * The score is 0 (low risk) to 100 (severe risk).
 *
 * This is general guidance, not a measurement and not plumbing advice.
 */

export const CHECKLISTS: Record<PipeLocation, string[]> = {
  exterior: ['Drip faucets on exterior walls', 'Open sink cabinet doors', 'Seal gaps where pipes enter the wall', 'Disconnect garden hoses', 'Know the main shutoff location'],
  crawlspace: ['Close crawlspace vents for the cold snap', 'Insulate exposed pipes', 'Check heat tape is listed and undamaged', 'Seal foundation gaps and drafts', 'Know the main shutoff location'],
  garage: ['Keep garage door closed overnight', 'Insulate pipes near the door', 'Move stored items off pipe runs', 'Seal door gaps against wind', 'Know the main shutoff location'],
  interior: ['Keep heat steady overnight', 'Open cabinets on cold walls', 'Drip the farthest faucet if it turns severe', 'Disconnect garden hoses', 'Know the main shutoff location'],
};

export interface PipeAction { id: string; title: string; detail: string; when: string; }
export interface PipeReport {
  /** Freeze risk score, 0 (low) to 100 (severe). */
  score: number;
  band: RiskBand;
  headline: string;
  summary: string;
  /** Plain words for the hours that matter most. */
  windowLabel: string;
  /** How often to check faucets overnight, in plain words. */
  checkLabel: string;
  actions: PipeAction[];
  checklist: string[];
  factors: { label: string; points: number }[];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Base risk from the overnight low alone, piecewise by temperature. */
export function baseRiskForTemp(lowTempF: number): number {
  const points: [number, number][] = [
    [50, 0], [40, 3], [32, 14], [25, 30], [15, 50], [0, 70], [-15, 86], [-30, 95],
  ];
  if (lowTempF >= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    if (lowTempF >= x2) return y1 + ((y2 - y1) * (x1 - lowTempF)) / (x1 - x2);
  }
  return 97;
}

export function bandForScore(score: number): RiskBand {
  if (score >= 70) return 'severe';
  if (score >= 45) return 'high';
  if (score >= 22) return 'guarded';
  return 'low';
}

export function estimatePipe(input: HomeInput): PipeReport {
  const lowTempF = clamp(Math.round(input.lowTempF), -40, 80);
  const hoursBelow = clamp(Math.round(input.hoursBelow), 0, 24);
  const belowFreezing = lowTempF < 32;
  const factors: { label: string; points: number }[] = [];
  const add = (label: string, points: number) => { factors.push({ label, points: Math.round(points) }); return points; };

  let score = add('Overnight low of ' + lowTempF + 'F', baseRiskForTemp(lowTempF));
  score += add(hoursBelow + ' hours below freezing', belowFreezing ? Math.min(16, hoursBelow * 1.6) : 0);
  const locationPoints = { exterior: 13, crawlspace: 15, garage: 11, interior: -9 }[input.location];
  score += add('Pipe location', belowFreezing ? locationPoints : Math.min(0, locationPoints));
  const insulationPoints = { none: 11, some: 4, good: -6 }[input.insulation];
  score += add('Insulation', belowFreezing ? insulationPoints : Math.min(0, insulationPoints));
  const heatingPoints = { steady: -10, low: 6, off: 18 }[input.heating];
  score += add('Heating', belowFreezing ? heatingPoints : Math.min(0, heatingPoints));
  score += add(input.occupancy === 'away' ? 'Away tonight' : 'Home tonight', input.occupancy === 'away' && belowFreezing ? 11 : 0);
  const dripPoints = { none: 6, slow: -7, steady: -12 }[input.drip];
  score += add('Faucet drip', belowFreezing ? dripPoints : Math.min(0, dripPoints));
  score += add(input.shutoffKnown ? 'Shutoff valve known' : 'Shutoff valve unknown', input.shutoffKnown ? -2 : 3);
  score = Math.round(clamp(score, 1, 99));
  const band = bandForScore(score);

  const windowLabel = !belowFreezing
    ? 'No freeze window expected tonight'
    : band === 'severe' ? 'All night, worst from about 2 AM to 7 AM'
    : band === 'high' ? 'From about midnight to 7 AM, worst near dawn'
    : band === 'guarded' ? 'The coldest stretch, roughly 3 AM to 7 AM'
    : 'Only the coldest hour near dawn, if at all';
  const checkLabel = band === 'severe' ? 'Check faucets before bed and again if you wake'
    : band === 'high' ? 'Check faucets before bed and first thing in the morning'
    : band === 'guarded' ? 'One check before bed is enough for most homes'
    : 'No overnight checks needed for most homes';

  const actions: PipeAction[] = [];
  if (belowFreezing && input.drip === 'none') {
    actions.push({ id: 'drip', title: 'Drip the faucets on cold walls', when: 'Before bed', detail: 'Let cold water drip slowly, about one drip per second, from faucets served by pipes on exterior walls. Moving water resists freezing, and an open faucet relieves pressure if ice forms.' });
  } else if (belowFreezing) {
    actions.push({ id: 'drip-keep', title: 'Keep the drip running all night', when: 'All night', detail: 'Your drip is already set. Keep it running through the coldest hours and make sure the drain stays clear so the sink cannot overflow.' });
  }
  if (input.location === 'exterior' || input.location === 'interior') {
    actions.push({ id: 'cabinets', title: 'Open sink cabinet doors', when: 'Before bed', detail: 'Warm room air reaching the pipes under sinks on cold walls is free protection. Move cleaning chemicals up high if children or pets are around.' });
  }
  if (input.heating !== 'steady') {
    actions.push({ id: 'heat', title: 'Keep heat at 55F or higher', when: 'All night', detail: 'A steady indoor temperature protects pipes in walls and floors. Never use an oven, grill or unvented heater to warm the home, and keep space heaters away from anything that can burn.' });
  }
  if (input.insulation !== 'good' && belowFreezing) {
    actions.push({ id: 'insulate', title: 'Wrap exposed pipes', when: 'Before the coldest hour', detail: 'Foam pipe sleeves or wrapped towels on exposed runs slow heat loss. Cover elbows and valves too, and seal gaps where pipes pass through walls.' });
  }
  if (input.location === 'crawlspace' || input.location === 'garage') {
    actions.push({ id: 'heattape', title: 'Heat tape, only if listed and sound', when: 'Before bed', detail: 'Use only heat tape listed for pipes, follow its instructions exactly, and never overlap it or use it on a damaged cord. If it looks worn, skip it and rely on drip, insulation and heat instead.' });
  }
  if (!input.shutoffKnown) {
    actions.push({ id: 'shutoff', title: 'Find the main shutoff valve now', when: 'Right now', detail: 'It is usually where water enters the home, near the meter, a basement wall or a utility closet. Knowing it tonight turns a burst pipe from a flood into a mop up.' });
  } else {
    actions.push({ id: 'shutoff-know', title: 'Keep the shutoff path clear', when: 'Before bed', detail: 'You know your main shutoff. Make sure everyone home tonight knows it too, and that nothing blocks access to it.' });
  }
  if (input.occupancy === 'away') {
    actions.push({ id: 'away', title: 'Away mode: drain or defend', when: 'Before you leave', detail: 'For longer trips in deep cold, shutting off the main valve and draining faucets is the strongest protection. For one night away, keep heat at 55F or higher, drip cold wall faucets, and ask a neighbor to check in.' });
  }
  actions.push({ id: 'hoses', title: 'Disconnect garden hoses', when: 'Before bed', detail: 'A connected hose traps water in the outdoor faucet, which can freeze and split inside the wall. Disconnect, drain the hose, and cover the faucet if you have a cover.' });
  if (band === 'severe' || band === 'high') {
    actions.push({ id: 'burst', title: 'If water stops or a pipe bursts', when: 'If it happens', detail: 'No water from a faucet can mean a frozen pipe. Shut off the main valve, open the faucet, and warm the pipe gently with room air or a hair dryer, never an open flame. If a pipe bursts, shut off the water and call a licensed plumber.' });
  }

  const headline = band === 'severe' ? 'Tonight can burst pipes. Act before bed.'
    : band === 'high' ? 'Real freeze risk tonight.'
    : band === 'guarded' ? 'Cold enough to take simple steps.'
    : 'Your pipes should sleep fine tonight.';
  const summary = 'Risk score ' + score + ' of 100 (' + band + ') for a low of ' + lowTempF + 'F with about '
    + hoursBelow + ' hours below freezing. Window of concern: ' + windowLabel.toLowerCase()
    + '. Estimate only, not a measurement.';

  return { score, band, headline, summary, windowLabel, checkLabel, actions, checklist: CHECKLISTS[input.location], factors };
}
