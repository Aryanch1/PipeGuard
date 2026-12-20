import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, SheetCard, Thermometer } from '@/components/ui';
import { estimatePipe } from '@/lib/pipe';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER, LOCATION_LABEL } from '@/lib/types';

export default function PlanScreen() {
  const router = useRouter();
  const { input, checked, toggleChecked, recordHistory } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const report = useMemo(() => estimatePipe(input), [input]);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const home = input.homeName.trim() || LOCATION_LABEL[input.location] + ' pipes';
  const done = report.checklist.filter((i) => checked.includes(i)).length;

  return (
    <Screen eyebrow="PIPEGUARD · ACTION PLAN" title="Tonight, step by step." sub={'For ' + home + ': risk ' + report.score + ' of 100. Small moves, in order, before the coldest hour.'}
      refreshing={refreshing} onRefresh={refresh}>
      <Rise index={0}>
        <GlassCard>
          <Thermometer lowTempF={input.lowTempF} score={report.score} band={report.band} height={170} />
          <Text style={styles.headline}>{report.headline}</Text>
          <Text style={styles.body}>{report.summary}</Text>
          <Text style={styles.body}>Window of concern: {report.windowLabel}. {report.checkLabel}.</Text>
        </GlassCard>
      </Rise>

      <SectionTitle>Do these, in order</SectionTitle>
      <View style={styles.timeline}>
        {report.actions.map((action, i) => (
          <Rise key={action.id} index={i + 1}>
            <View style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={styles.actionNum}><Text style={styles.actionNumText}>{i + 1}</Text></View>
                {i < report.actions.length - 1 ? <View style={styles.railLine} /> : null}
              </View>
              <View style={styles.timelineCard}>
                <SheetCard>
                  <View style={styles.actionHead}>
                    <Text style={styles.actionTitle}>{action.title}</Text>
                    <Text style={styles.actionWhen}>{action.when}</Text>
                  </View>
                  <Text style={styles.body}>{action.detail}</Text>
                </SheetCard>
              </View>
            </View>
          </Rise>
        ))}
      </View>

      <SectionTitle>Home checklist</SectionTitle>
      <Rise index={2}>
        <SheetCard>
          <View style={styles.packHead}>
            <Text style={type.subtitle}>{LOCATION_LABEL[input.location]} checklist</Text>
            <Text style={styles.packCount}>{done}/{report.checklist.length}</Text>
          </View>
          {report.checklist.map((item) => {
            const isDone = checked.includes(item);
            return (
              <Pressable key={item} accessibilityRole="checkbox" accessibilityState={{ checked: isDone }}
                onPress={() => toggleChecked(item)} style={styles.checkRow}>
                <View style={[styles.checkBox, isDone ? styles.checkBoxDone : null]}>
                  {isDone ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
                </View>
                <Text style={[styles.checkText, isDone ? styles.checkTextDone : null]}>{item}</Text>
              </Pressable>
            );
          })}
          {done === report.checklist.length ? <Text style={styles.doneNote}>All done. Your pipes are defended for tonight. Recheck if the forecast drops.</Text> : null}
        </SheetCard>
      </Rise>

      <SectionTitle>Next</SectionTitle>
      <PrimaryButton label="Ask the coach" tone="copper" onPress={() => {
        recordHistory('Action plan for ' + home + ', risk ' + report.score, 'check', input);
        router.replace('/coach');
      }} />
      <View style={styles.gap} />
      <GhostButton label="See the numbers behind the score" onPress={() => router.push('/detail')} />
      <View style={styles.gap} />
      <GhostButton label="Back to freeze check" onPress={() => router.replace('/')} />
      <View style={styles.bandRow}><BandPill band={report.band} /></View>
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  headline: { ...type.title, color: palette.ink, textAlign: 'center' },
  body: { ...type.body, color: palette.body },
  timeline: { gap: 14 },
  timelineRow: { flexDirection: 'row', gap: 12, alignItems: 'stretch' },
  timelineRail: { alignItems: 'center', width: 36 },
  railLine: { flex: 1, width: 3, borderRadius: 2, backgroundColor: palette.copperSoft, marginTop: 6 },
  timelineCard: { flex: 1, minWidth: 0 },
  actionHead: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  actionNum: { width: 36, height: 36, borderRadius: 18, backgroundColor: palette.navy, alignItems: 'center', justifyContent: 'center' },
  actionNumText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 16, color: '#FFFFFF' },
  actionTitle: { ...type.subtitle, color: palette.ink, flex: 1 },
  actionWhen: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 13, color: palette.copperDeep },
  packHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  packCount: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 16, color: palette.navy },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  checkBox: { width: 28, height: 28, borderRadius: 9, borderWidth: 2, borderColor: palette.navy, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surface },
  checkBoxDone: { backgroundColor: palette.ok, borderColor: palette.ok },
  checkText: { ...type.body, color: palette.ink, flex: 1 },
  checkTextDone: { color: palette.inkLight, textDecorationLine: 'line-through' },
  doneNote: { ...type.bodyStrong, color: palette.ok },
  gap: { height: 12 },
  bandRow: { alignItems: 'center', marginTop: 14 },
  disclaimer: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
