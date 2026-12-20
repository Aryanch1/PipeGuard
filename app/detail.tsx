import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, GlassCard, Rise, Screen, SectionTitle, SheetCard, Thermometer } from '@/components/ui';
import { estimatePipe } from '@/lib/pipe';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER, DRIP_LABEL, HEATING_LABEL, INSULATION_LABEL, LOCATION_LABEL, OCCUPANCY_LABEL } from '@/lib/types';

export default function DetailScreen() {
  const router = useRouter();
  const { input } = useApp();
  const report = useMemo(() => estimatePipe(input), [input]);
  const home = input.homeName.trim() || LOCATION_LABEL[input.location] + ' pipes';
  const rows: [string, string][] = [
    ['Home', home],
    ['Overnight low', input.lowTempF + 'F'],
    ['Hours below freezing', String(input.hoursBelow)],
    ['Pipe location', LOCATION_LABEL[input.location]],
    ['Insulation', INSULATION_LABEL[input.insulation]],
    ['Heating', HEATING_LABEL[input.heating]],
    ['Occupancy', OCCUPANCY_LABEL[input.occupancy]],
    ['Faucet drip', DRIP_LABEL[input.drip]],
    ['Shutoff valve', input.shutoffKnown ? 'Known' : 'Not sure'],
    ['Risk score', report.score + ' of 100'],
    ['Window of concern', report.windowLabel],
    ['Overnight checks', report.checkLabel],
  ];

  return (
    <Screen eyebrow="PIPEGUARD · HOME DETAIL" title="Behind the score." sub="Every input and every risk factor, in plain sight. Estimates, not measurements.">
      <Rise index={0}>
        <GlassCard>
          <Thermometer lowTempF={input.lowTempF} score={report.score} band={report.band} height={200} />
          <View style={styles.centre}><BandPill band={report.band} /></View>
          <Text style={styles.headline}>{report.headline}</Text>
          <Text style={styles.body}>{report.summary}</Text>
        </GlassCard>
      </Rise>

      <SectionTitle>What added risk, what removed it</SectionTitle>
      <Rise index={1}>
        <SheetCard>
          {report.factors.map((f) => (
            <View key={f.label} style={styles.row}>
              <Text style={styles.rowLabel}>{f.label}</Text>
              <Text style={[styles.rowValue, f.points > 0 ? styles.pointsUp : styles.pointsDown]}>
                {f.points > 0 ? '+' + f.points : String(f.points)}
              </Text>
            </View>
          ))}
        </SheetCard>
      </Rise>

      <SectionTitle>The inputs</SectionTitle>
      <Rise index={2}>
        <SheetCard>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowValue}>{value}</Text>
            </View>
          ))}
        </SheetCard>
      </Rise>

      <SectionTitle>What would lower the risk most?</SectionTitle>
      <Rise index={3}>
        <SheetCard>
          {report.actions.slice(0, 3).map((a) => (
            <Text key={a.id} style={styles.body}>· {a.title}. {a.detail}</Text>
          ))}
        </SheetCard>
      </Rise>

      <GhostButton label="Back to action plan" onPress={() => router.replace('/plan')} />
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  centre: { alignItems: 'center' },
  headline: { ...type.title, color: palette.ink, textAlign: 'center' },
  body: { ...type.body, color: palette.body },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 14, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: palette.line },
  rowLabel: { ...type.caption, color: palette.inkSoft, textTransform: 'uppercase', flexShrink: 1 },
  rowValue: { ...type.bodyStrong, color: palette.ink, flexShrink: 1, textAlign: 'right' },
  pointsUp: { color: palette.error },
  pointsDown: { color: palette.ok },
  disclaimer: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
