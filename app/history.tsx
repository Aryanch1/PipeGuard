import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, Rise, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { estimatePipe } from '@/lib/pipe';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { DRIP_LABEL, LOCATION_LABEL, dateLabel, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const router = useRouter();
  const { savedHomes, history, loadHome, deleteHome, reuseHistory, clearHistory } = useApp();
  const [note, setNote] = useState<string | null>(null);

  return (
    <Screen eyebrow="PIPEGUARD · HOMES" title="Saved homes." sub="Your homes and rentals, ready in one tap. History keeps every freeze check you made.">
      {note ? <View style={styles.banner}><Text style={styles.bannerText}>{note}</Text></View> : null}

      <SectionTitle>Saved</SectionTitle>
      {savedHomes.length === 0 ? (
        <SheetCard>
          <Text style={styles.body}>No saved homes yet. Run a freeze check and tap Save this home, and it will wait for you here.</Text>
          <GhostButton label="Run a freeze check" onPress={() => router.replace('/')} />
        </SheetCard>
      ) : savedHomes.map((home, i) => {
        const report = estimatePipe(home);
        return (
          <Rise key={home.id} index={i}>
            <SheetCard>
              <View style={styles.rowHead}>
                <Text style={styles.homeName}>{home.homeName}</Text>
                <Text style={styles.score}>Risk {report.score}</Text>
              </View>
              <BandPill band={report.band} />
              <Text style={styles.body}>
                {LOCATION_LABEL[home.location]} pipes · low {home.lowTempF}F · {home.hoursBelow} hrs below freezing · {DRIP_LABEL[home.drip]} · saved {dateLabel(home.savedAt)}
              </Text>
              <View style={styles.rowActions}>
                <Pressable accessibilityRole="button" style={styles.useBtn}
                  onPress={() => { loadHome(home, 'Home ' + home.homeName); router.replace('/'); }}>
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.useText}>Use this home</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={'Delete home ' + home.homeName}
                  style={styles.deleteBtn}
                  onPress={() => { deleteHome(home.id); setNote('Deleted the home ' + home.homeName + '.'); }}>
                  <Ionicons name="trash-outline" size={18} color={palette.error} />
                </Pressable>
              </View>
            </SheetCard>
          </Rise>
        );
      })}

      <SectionTitle>History</SectionTitle>
      {history.length === 0 ? (
        <SheetCard><Text style={styles.body}>Nothing here yet. Freeze checks, saved homes and coach drafts will appear here for one tap reuse.</Text></SheetCard>
      ) : (
        <SheetCard>
          {history.map((h) => (
            <Pressable key={h.id} accessibilityRole="button" style={styles.histRow}
              onPress={() => {
                if (reuseHistory(h)) router.replace('/');
                else setNote('That entry has no home to reload.');
              }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.histTitle}>{h.title}</Text>
                <Text style={styles.histMeta}>{dateLabel(h.at)} · {timeLabel(h.at)}</Text>
              </View>
              <Text style={styles.reuse}>Use again</Text>
            </Pressable>
          ))}
          <GhostButton label="Clear history" onPress={() => { clearHistory(); setNote('History cleared.'); }} />
        </SheetCard>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  banner: { backgroundColor: palette.okSoft, borderRadius: 18, padding: 14 },
  bannerText: { ...type.bodyStrong, color: palette.ok },
  body: { ...type.body, color: palette.body },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  homeName: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 20, color: palette.ink, flexShrink: 1 },
  score: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 16, color: palette.copperDeep },
  rowActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  useBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: palette.navy, borderRadius: 999, paddingHorizontal: 18, minHeight: 46 },
  useText: { fontWeight: '700', color: '#FFFFFF', fontSize: 14 },
  deleteBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: palette.errorSoft, alignItems: 'center', justifyContent: 'center' },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 52, paddingVertical: 6 },
  histTitle: { ...type.bodyStrong, color: palette.ink },
  histMeta: { ...type.caption, color: palette.inkLight, marginTop: 2 },
  reuse: { ...type.bodyStrong, color: palette.navy },
});
