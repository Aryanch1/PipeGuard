import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Chip, Field, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, SheetCard, Stepper, Thermometer } from '@/components/ui';
import { estimatePipe } from '@/lib/pipe';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, DRIPS, HEATINGS, INSULATIONS, LOCATION_LABEL, LOCATIONS, OCCUPANCIES } from '@/lib/types';

export default function CheckScreen() {
  const router = useRouter();
  const { input, setInput, saveHome, recordHistory, reuseNote, reuseTick } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const report = useMemo(() => estimatePipe(input), [input]);
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };
  const home = input.homeName.trim() || LOCATION_LABEL[input.location] + ' pipes';

  return (
    <Screen eyebrow="PIPEGUARD · FREEZE CHECK" title="Will your pipes freeze tonight?" sub="Enter the overnight low and where your pipes run. The thermometer scores the risk and builds tonight's plan."
      refreshing={refreshing} onRefresh={refresh}>
      {reuseNote && reuseTick > 0 ? (
        <View style={styles.reuseBanner}><Text style={styles.reuseText}>Loaded: {reuseNote}. The thermometer below now uses it.</Text></View>
      ) : null}

      <View style={r.twoPane ? styles.twoPane : styles.stack}>
        <View style={r.twoPane ? styles.pane : undefined}>
          <Rise index={0}>
            <GlassCard>
              <Thermometer lowTempF={input.lowTempF} score={report.score} band={report.band} height={r.twoPane ? 300 : 250} />
              <Text style={styles.headline}>{report.headline}</Text>
              <Text style={styles.heroSub}>{report.summary}</Text>
              <Text style={styles.window}>Window of concern: {report.windowLabel}</Text>
            </GlassCard>
          </Rise>

          <Rise index={1}>
            <SheetCard>
              <Field label="Home name (optional)" placeholder="Our house, rental on Elm, cabin…" value={input.homeName}
                onChangeText={(v) => setInput({ homeName: v })} autoCapitalize="words" />
              <View style={styles.stepperRow}>
                <Stepper label="OVERNIGHT LOW" value={input.lowTempF} unit="F" step={1} min={-30} max={70}
                  onChange={(v) => setInput({ lowTempF: v })} />
                <Stepper label="HOURS BELOW 32F" value={input.hoursBelow} unit="hrs" step={1} min={0} max={24}
                  onChange={(v) => setInput({ hoursBelow: v })} />
              </View>
              <Text style={styles.fieldLabel}>WHERE DO THE PIPES RUN?</Text>
              <View style={styles.chipRow}>
                {LOCATIONS.map((t) => (
                  <Chip key={t.id} label={t.label} icon={t.icon} selected={input.location === t.id}
                    onPress={() => setInput({ location: t.id })} />
                ))}
              </View>
            </SheetCard>
          </Rise>
        </View>

        <View style={r.twoPane ? styles.pane : undefined}>
          <Rise index={2}>
            <SheetCard>
              <Text style={styles.fieldLabel}>PIPE INSULATION</Text>
              <View style={styles.chipRow}>
                {INSULATIONS.map((v) => (
                  <Chip key={v.id} label={v.label} icon={v.icon} selected={input.insulation === v.id}
                    onPress={() => setInput({ insulation: v.id })} />
                ))}
              </View>
              <Text style={styles.fieldLabel}>HEATING TONIGHT</Text>
              <View style={styles.chipRow}>
                {HEATINGS.map((a) => (
                  <Chip key={a.id} label={a.label} icon={a.icon} selected={input.heating === a.id}
                    onPress={() => setInput({ heating: a.id })} />
                ))}
              </View>
              <Text style={styles.fieldLabel}>ANYONE HOME?</Text>
              <View style={styles.chipRow}>
                {OCCUPANCIES.map((f) => (
                  <Chip key={f.id} label={f.label} icon={f.icon} selected={input.occupancy === f.id}
                    onPress={() => setInput({ occupancy: f.id })} />
                ))}
              </View>
              <Text style={styles.fieldLabel}>FAUCET DRIP</Text>
              <View style={styles.chipRow}>
                {DRIPS.map((f) => (
                  <Chip key={f.id} label={f.label} icon={f.icon} selected={input.drip === f.id}
                    onPress={() => setInput({ drip: f.id })} />
                ))}
              </View>
              <Text style={styles.fieldLabel}>MAIN SHUTOFF VALVE</Text>
              <View style={styles.chipRow}>
                <Chip label="I know where it is" icon="checkmark-circle" selected={input.shutoffKnown}
                  onPress={() => setInput({ shutoffKnown: true })} />
                <Chip label="Not sure" icon="help-circle" selected={!input.shutoffKnown}
                  onPress={() => setInput({ shutoffKnown: false })} />
              </View>
            </SheetCard>
          </Rise>

          <Rise index={3}>
            <PrimaryButton label="See tonight's action plan" tone="copper" onPress={() => {
              recordHistory('Freeze check: ' + home + ', risk ' + report.score, 'check', input);
              router.replace('/plan');
            }} />
            <View style={styles.gap} />
            <GhostButton label="Save this home" onPress={() => {
              const saved = saveHome();
              recordHistory('Saved home ' + saved.homeName, 'home', input);
              setSavedNote('Saved ' + saved.homeName + '. Find it any time in Homes.');
            }} />
            {savedNote ? <Text style={styles.savedNote}>{savedNote}</Text> : null}
          </Rise>
        </View>
      </View>

      <SectionTitle>How the score works</SectionTitle>
      <Text style={styles.body}>
        Pipes freeze when still water sits in a cold space long enough. The score adds up the overnight low,
        hours below freezing, pipe location, insulation, heating, whether anyone is home, and whether faucets
        drip. Small actions before the coldest hour prevent the most expensive winter damage.
      </Text>
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  stack: { gap: 16 },
  twoPane: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  pane: { flex: 1, gap: 16, minWidth: 0 },
  reuseBanner: { backgroundColor: palette.okSoft, borderRadius: 18, padding: 14 },
  reuseText: { ...type.bodyStrong, color: palette.ok },
  headline: { ...type.title, color: palette.ink, textAlign: 'center' },
  heroSub: { ...type.body, color: palette.inkSoft, textAlign: 'center' },
  window: { ...type.bodyStrong, color: palette.copperDeep, textAlign: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginTop: 4 },
  stepperRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gap: { height: 12 },
  savedNote: { ...type.bodyStrong, color: palette.ok, marginTop: 10 },
  body: { ...type.body, color: palette.body },
  disclaimer: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
