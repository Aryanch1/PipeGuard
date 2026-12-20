import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BouncingDots, Chip, Field, PrimaryButton, Rise, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { coachAnswer, coachMessage } from '@/lib/ai';
import { estimatePipe } from '@/lib/pipe';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { COACH_KINDS, DEMO_NOTE, LOCATION_LABEL, type CoachKind, type CoachResult } from '@/lib/types';

export default function CoachScreen() {
  const { input, recordHistory } = useApp();
  const [kind, setKind] = useState<CoachKind>('plan');
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);
  const [answer, setAnswer] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);
  const report = useMemo(() => estimatePipe(input), [input]);
  const home = input.homeName.trim() || LOCATION_LABEL[input.location] + ' pipes';

  const run = async () => {
    setBusy(true);
    try {
      const r = await coachMessage(kind, input, note);
      setResult(r);
      recordHistory('Coach draft for ' + home, 'coach', input);
    } finally { setBusy(false); }
  };
  const ask = async () => {
    if (!question.trim()) return;
    setBusy(true);
    try { setAnswer(await coachAnswer(question, input)); } finally { setBusy(false); }
  };

  return (
    <Screen eyebrow="PIPEGUARD · COACH" title="Plain words coach." sub={'For ' + home + ', risk ' + report.score + ' of 100. Simple steps, no jargon, no plumbing claims.'}>
      <Rise index={0}>
        <SheetCard>
          <View style={styles.chipRow}>
            {COACH_KINDS.map((k) => (
              <Chip key={k.id} label={k.label} selected={kind === k.id} onPress={() => setKind(k.id)} />
            ))}
          </View>
          <Field label="Anything to add? (optional)" placeholder="Rental, pipes in the garage wall…" value={note} onChangeText={setNote} />
          {busy ? <BouncingDots /> : <PrimaryButton label="Write it for me" tone="copper" onPress={() => void run()} />}
          <Text style={styles.demoNote}>{DEMO_NOTE}</Text>
        </SheetCard>
      </Rise>

      {result ? (
        <Rise index={1}>
          <SheetCard>
            <Badge label={result.source === 'live' ? 'LIVE COACH' : 'DEMO COACH'} tone={result.source} />
            <Text style={styles.message}>{result.message}</Text>
            {result.tips.map((tip) => <Text key={tip} style={styles.tip}>· {tip}</Text>)}
          </SheetCard>
        </Rise>
      ) : null}

      <SectionTitle>Ask a question</SectionTitle>
      <SheetCard>
        <Field label="Your question" placeholder="Should I drip the faucets tonight?" value={question} onChangeText={setQuestion} />
        {busy ? <BouncingDots /> : <PrimaryButton label="Ask" onPress={() => void ask()} />}
        {answer ? (
          <View style={styles.answerWrap}>
            <Badge label={answer.source === 'live' ? 'LIVE COACH' : 'DEMO COACH'} tone={answer.source} />
            <Text style={styles.message}>{answer.text}</Text>
          </View>
        ) : null}
      </SheetCard>
    </Screen>
  );
}
const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  demoNote: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
  message: { ...type.body, color: palette.ink, fontSize: 16, lineHeight: 24 },
  tip: { ...type.body, color: palette.inkSoft },
  answerWrap: { gap: 10 },
});
