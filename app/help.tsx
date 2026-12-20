import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GhostButton, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

const QA: [string, string][] = [
  ['How is the risk score worked out?', 'The score adds up the overnight low, hours below freezing, where the pipes run, insulation, heating, whether anyone is home, and whether faucets drip. Every factor is shown on the home detail screen. It is a transparent estimate, not a measurement of your pipes.'],
  ['What do the bands mean?', 'Low means sleep fine. Guarded means take the simple steps before bed. High means drip faucets, open cabinets and keep heat steady. Severe means act before bed and know your shutoff valve, because tonight can burst pipes.'],
  ['When do pipes actually freeze?', 'Risk climbs when temperatures stay below about 20F for several hours, especially for pipes in exterior walls, crawlspaces and garages. Wind and long cold stretches make it worse. The coldest hours near dawn are usually the danger window.'],
  ['Does dripping faucets really help?', 'Yes. Moving water resists freezing, and an open faucet relieves pressure if ice forms, which is what splits pipes. A slow drip, about one drip per second from faucets on cold walls, is the standard advice. Keep drains clear.'],
  ['Is heat tape safe?', 'Only heat tape listed for pipes, installed exactly as its instructions say, never overlapped, never on a damaged cord. If tape looks worn, skip it. Insulation, steady heat and a drip protect most homes without it.'],
  ['What if I am going away?', 'For longer trips in deep cold, shut off the main valve and drain faucets. For one night away, keep heat at 55F or higher, drip cold wall faucets, disconnect hoses, and ask a neighbor to check in.'],
  ['A pipe burst. What now?', 'Shut off the main water valve right away, open faucets to drain pressure, and call a licensed plumber. If water is near outlets or wiring, stay clear and call for help. PipeGuard is general guidance only, not a plumber.'],
  ['Does the coach need internet?', 'No. The labelled DEMO coach runs on your device. When the Python backend is connected, the coach can answer live through it, with the Gemini key held server side only.'],
  ['Is my data saved?', 'Check selections start fresh every visit. Saved homes and history stay on this device, and under your own account only when accounts are configured. No passwords are ever stored by the app itself.'],
];
export default function HelpScreen() {
  const router = useRouter();
  return (
    <Screen eyebrow="PIPEGUARD · HELP" title="Plain answers." sub="How the score, the bands, dripping faucets and the coach work.">
      {QA.map(([q, a]) => (
        <SheetCard key={q}>
          <Text style={styles.q}>{q}</Text>
          <Text style={styles.body}>{a}</Text>
        </SheetCard>
      ))}
      <SectionTitle>Good to know</SectionTitle>
      <Text style={styles.body}>{DISCLAIMER}</Text>
      <GhostButton label="Back to freeze check" onPress={() => router.replace('/')} />
    </Screen>
  );
}
const styles = StyleSheet.create({
  q: { ...type.subtitle, color: palette.navyDeep },
  body: { ...type.body, color: palette.body },
});
