import { estimatePipe } from './pipe';
import { BAND_LABEL, LOCATION_LABEL, type CoachKind, type CoachResult, type HomeInput } from './types';

/**
 * Labelled DEMO coach: honest rule based plain words built on device
 * from the same risk estimate the app shows. The live route is the
 * Python backend (api/coach.py) calling Gemini server side.
 */
export function demoCoach(kind: CoachKind, input: HomeInput, note: string): CoachResult {
  const report = estimatePipe(input);
  const home = input.homeName.trim() || 'home';
  let message: string;
  if (kind === 'message') {
    message = 'Hi, quick cold night note for ' + home + '. The low tonight is about ' + input.lowTempF
      + 'F and PipeGuard puts freeze risk at ' + BAND_LABEL[report.band].toLowerCase() + ' (' + report.score
      + ' of 100), worst ' + report.windowLabel.toLowerCase() + '. Please drip the faucets on cold walls, '
      + 'open the sink cabinets, and keep the heat steady. The main shutoff valve is the first move if anything bursts. Thank you.';
  } else if (kind === 'checklist') {
    message = 'Tonight checklist for ' + home + ' (' + LOCATION_LABEL[input.location].toLowerCase() + ' pipes): '
      + report.checklist.join(', ').toLowerCase()
      + '. Tick items off on the Plan screen as you do them, then recheck the thermometer.';
  } else {
    message = report.headline + ' ' + report.summary + ' First move: '
      + report.actions[0].title.toLowerCase() + ' (' + report.actions[0].when.toLowerCase() + '). '
      + report.checkLabel + '. Small actions before the coldest hour prevent the most expensive winter damage.';
  }
  const cleanNote = note.trim();
  if (cleanNote) message += '\n\n' + cleanNote;
  const tips = [
    'Moving water resists freezing. A slow drip is cheap insurance.',
    'Warm room air is free pipe protection. Open cabinets on cold walls.',
    'General guidance only, not a plumber. A burst pipe means shut off the water and call a professional.',
  ];
  return { message, tips, source: 'demo' };
}

export function demoAnswer(question: string, input: HomeInput): string {
  const q = question.toLowerCase();
  const report = estimatePipe(input);
  if (q.includes('burst') || q.includes('flood') || q.includes('leak')) {
    return 'Shut off the main water valve right away, open faucets to drain pressure, and call a licensed plumber. '
      + 'If water is near outlets or wiring, stay clear and call for help. Do not wait to see if it stops on its own.';
  }
  if (q.includes('drip') || q.includes('faucet') || q.includes('trickle')) {
    return 'Drip cold water slowly, about one drip per second, from faucets on exterior walls through the coldest hours ('
      + report.windowLabel.toLowerCase() + '). Keep the drain clear so the sink cannot overflow.';
  }
  if (q.includes('heat tape') || q.includes('tape') || q.includes('cable')) {
    return 'Only use heat tape listed for pipes, follow its instructions exactly, never overlap it, and skip any tape with a worn cord. '
      + 'Insulation, steady heat and a drip are the safer first moves for most homes.';
  }
  if (q.includes('away') || q.includes('travel') || q.includes('vacation') || q.includes('trip')) {
    return 'For longer trips in deep cold, shut off the main valve and drain the faucets. For one night away, keep heat at 55F or higher, '
      + 'drip cold wall faucets, disconnect hoses, and ask a neighbor to check in.';
  }
  if (q.includes('shutoff') || q.includes('valve') || q.includes('meter')) {
    return 'The main shutoff is usually where water enters the home: near the meter, on a basement wall, or in a utility closet. '
      + 'Find it before the cold night, test that it turns, and make sure everyone home knows where it is.';
  }
  if (q.includes('insulat') || q.includes('wrap') || q.includes('foam')) {
    return 'Foam pipe sleeves on exposed runs are the standard fix, elbows and valves included. Wrapped towels help for one night. '
      + 'Seal gaps where pipes pass through walls so cold air cannot reach them.';
  }
  if (q.includes('frozen') || q.includes('no water') || q.includes('thaw')) {
    return 'No water from one faucet can mean a frozen pipe. Shut off the main valve, open the faucet, and warm the pipe gently with room air '
      + 'or a hair dryer kept moving. Never use an open flame. If you cannot find or thaw it, call a plumber.';
  }
  return report.headline + ' Score ' + report.score + ' of 100, ' + BAND_LABEL[report.band].toLowerCase()
    + ' risk. Ask me about dripping faucets, heat tape, going away, the shutoff valve or a frozen pipe. '
    + 'General guidance only, not a plumber.';
}
