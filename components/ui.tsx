import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { PipeMark } from '@/lib/icons';
import { palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import { BAND_LABEL, type RiskBand } from '@/lib/types';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/** Warm stacked sheet: a white sheet resting on a copper under-sheet. */
export function SheetCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={styles.sheetWrap}>
      <View style={styles.sheetUnder} />
      <View style={[styles.sheetCard, shadows.float, style]}>{children}</View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'navy' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'navy' | 'copper' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'copper' ? [palette.copper, palette.copperDeep] as const : [palette.navy, '#2A3D66'] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, tone === 'copper' ? shadows.glow : shadows.card]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress }: { label: string; icon?: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.12, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? styles.chipSelected : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? '#FFFFFF' : palette.navy} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
/** Stepper with circular buttons and a big quiet number. */
export function Stepper({ label, value, unit, step = 1, min = 0, max = 100, onChange }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.max(min, Math.min(max, value + d))); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.navy} />
        </Pressable>
        <Text style={styles.stepValue}>{value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.navy} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const BAND_STYLE: Record<RiskBand, { bg: string; fg: string; icon: string }> = {
  low: { bg: palette.okSoft, fg: palette.ok, icon: 'shield-checkmark' },
  guarded: { bg: palette.amberSoft, fg: palette.amberDeep, icon: 'thermometer' },
  high: { bg: palette.copperSoft, fg: palette.copperDeep, icon: 'snow' },
  severe: { bg: palette.errorSoft, fg: palette.error, icon: 'alert-circle' },
};
export function BandPill({ band }: { band: RiskBand }) {
  const s = BAND_STYLE[band];
  return (
    <View style={[styles.bandPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.bandText, { color: s.fg }]}>{BAND_LABEL[band]} risk</Text>
    </View>
  );
}
/** Staggered spring entrance for cards and rows. */
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Vertical thermometer column hero: a tall glass tube whose copper
 * column rises with the overnight low, a round bulb at the base, tick
 * labels for 50F, 32F freezing and 0F, and the risk score beside it.
 * Scale runs from -20F at the bulb to 60F at the top.
 */
export function Thermometer({ lowTempF, score, band, height = 260 }: { lowTempF: number; score: number; band: RiskBand; height?: number }) {
  const frac = Math.max(0.04, Math.min(1, (lowTempF + 20) / 80));
  const freezeFrac = (32 + 20) / 80;
  const columnColor = band === 'severe' ? palette.error : band === 'high' ? palette.copper
    : band === 'guarded' ? palette.amber : palette.ok;
  const sway = useSharedValue(0);
  useEffect(() => { sway.value = withRepeat(withTiming(1, { duration: 2800 }), -1, true); }, [sway]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: -sway.value * 3 }] }));
  const tick = (label: string, f: number) => (
    <View style={[styles.tickRow, { bottom: f * height - 8 }]}>
      <Text style={styles.tickLabel}>{label}</Text>
      <View style={styles.tickLine} />
    </View>
  );
  return (
    <View style={styles.thermoRow}>
      <View style={[styles.thermoStage, { height: height + 44 }]}>
        <View style={[styles.thermoTube, { height }]}>
          <View style={[styles.thermoColumn, { height: frac * height, backgroundColor: columnColor }]} />
          <View style={[styles.freezeLine, { bottom: freezeFrac * height }]} />
        </View>
        {tick('50F', (50 + 20) / 80)}
        {tick('32F freeze', freezeFrac)}
        {tick('0F', (0 + 20) / 80)}
        <Animated.View style={[styles.thermoBulb, animated, { backgroundColor: columnColor }]}>
          <Ionicons name="snow" size={22} color="#FFFFFF" />
        </Animated.View>
      </View>
      <View style={styles.thermoSide}>
        <Text style={styles.thermoLabel}>OVERNIGHT LOW</Text>
        <Text style={styles.thermoTemp}>{lowTempF}F</Text>
        <Text style={styles.thermoLabel}>FREEZE RISK SCORE</Text>
        <Text style={[styles.thermoScore, { color: columnColor }]}>{score}<Text style={styles.thermoOf}> of 100</Text></Text>
        <BandPill band={band} />
      </View>
    </View>
  );
}
/**
 * Custom refresh motif: an icicle hangs, stretches, and melts into a
 * falling droplet. On web the header button triggers it; native pull
 * uses the same control through RefreshControl tint.
 */
export function IcicleRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 1100 }), -1, false);
    else t.value = withSpring(0.3, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const icicle = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.55 + t.value * 0.45 }], opacity: 1 - t.value * 0.35 }));
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: t.value * 16 }, { scale: 0.5 + t.value * 0.6 }], opacity: t.value }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh freeze check" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={[styles.icicleWrap, icicle]}>
          <Svg width={16} height={20} viewBox="0 0 16 20">
            <Path d="M2 0 H14 L8 20 Z" fill={palette.frost} opacity={0.9} />
          </Svg>
        </Animated.View>
        <Animated.View style={[styles.droplet, drop]} />
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Check', icon: 'thermometer' },
  { href: '/plan', label: 'Plan', icon: 'list' },
  { href: '/coach', label: 'Coach', icon: 'chatbubbles' },
  { href: '/history', label: 'Homes', icon: 'home' },
];
/** Flat labeled bottom dock with a top rule. Not a floating pill. */
export function BottomDock() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((t) => {
        const active = pathname === t.href || (t.href === '/' && pathname === '/index');
        return (
          <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={styles.dockTab}>
            <View style={[styles.dockIcon, active ? styles.dockIconActive : null]}>
              <Ionicons name={t.icon as never} size={20} color={active ? '#FFFFFF' : palette.inkSoft} />
            </View>
            <Text style={[styles.dockText, active ? styles.dockTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** Warm house screen: off-white to amber wash, header, bottom dock. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive(); const router = useRouter();
  return (
    <LinearGradient colors={['#FBF3E8', '#F7E8D2', '#EFE6DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
        <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
          <View style={styles.headerRow}>
            <PipeMark size={46} fill={0.7} />
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{eyebrow}</Text>
              <Text style={[r.display, styles.headerTitle]}>{title}</Text>
            </View>
            {onRefresh ? <IcicleRefresh active={!!refreshing} onPress={onRefresh} /> : null}
            <Pressable accessibilityRole="button" accessibilityLabel="Settings"
              onPress={() => router.replace('/settings' as never)} style={styles.gearBtn}>
              <Ionicons name="settings-outline" size={21} color={palette.navy} />
            </Pressable>
          </View>
          {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.copper} colors={[palette.copper, palette.frostDeep]} /> : undefined}>
        <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
      </ScrollView>
      {hideTabs ? null : <BottomDock />}
    </LinearGradient>
  );
}
/** Shared shell for settings. */
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={['#FBF3E8', '#F7E8D2', '#EFE6DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      {children}
    </LinearGradient>
  );
}
/** Settings header, same warm house identity. Dock renders below. */
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>PIPEGUARD</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
    </View>
  );
}
/** Animated loading dots for buttons and coach waits. */
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.copperDeep, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 560 },
  body: { paddingTop: 14 },
  gearBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.glassStrong, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
  glassInner: { padding: 20, gap: 10 },
  sheetWrap: { position: 'relative' },
  sheetUnder: { position: 'absolute', left: 10, right: 10, bottom: -8, top: 14, borderRadius: radii.card, backgroundColor: palette.copperSoft, opacity: 0.8 },
  sheetCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1, borderColor: palette.line, padding: 20, gap: 10 },
  primaryButton: { minHeight: 56, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glassStrong, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.navy },
  chip: { minHeight: 46, borderRadius: radii.pill, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.navy, borderColor: palette.navy },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.navy },
  chipTextSelected: { color: '#FFFFFF' },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 140 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.copperSoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 22, color: palette.ink },
  stepUnit: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 13, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.amberSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.navyDeep },
  bandPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: radii.pill, paddingHorizontal: 14, paddingVertical: 8 },
  bandText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 14, letterSpacing: 0.4 },
  thermoRow: { flexDirection: 'row', alignItems: 'center', gap: 22, justifyContent: 'center', flexWrap: 'wrap' },
  thermoStage: { width: 118, alignItems: 'center', position: 'relative' },
  thermoTube: { width: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 2, borderColor: palette.line, overflow: 'hidden', justifyContent: 'flex-end' },
  thermoColumn: { width: '100%', borderRadius: 14 },
  freezeLine: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: palette.frostDeep },
  tickRow: { position: 'absolute', left: 0, flexDirection: 'row', alignItems: 'center', gap: 4 },
  tickLabel: { ...type.caption, color: palette.inkSoft, fontSize: 10 },
  tickLine: { width: 12, height: 1.5, backgroundColor: palette.muted },
  thermoBulb: { width: 58, height: 58, borderRadius: 29, marginTop: -14, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.85)', ...shadows.float },
  thermoSide: { gap: 6, minWidth: 170 },
  thermoLabel: { ...type.label, color: palette.copperDeep },
  thermoTemp: { ...type.dialNumber, color: palette.ink },
  thermoScore: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 40, lineHeight: 44 },
  thermoOf: { fontSize: 15, color: palette.inkSoft },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 46, height: 40, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.65)', borderWidth: 1, borderColor: palette.line, overflow: 'hidden', alignItems: 'center' },
  icicleWrap: { marginTop: 0 },
  droplet: { width: 9, height: 12, borderRadius: 6, backgroundColor: palette.frostDeep, marginTop: -4 },
  dock: { flexDirection: 'row', backgroundColor: palette.glassStrong, borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 8, paddingHorizontal: 10 },
  dockTab: { flex: 1, alignItems: 'center', gap: 3, minHeight: 52, justifyContent: 'center' },
  dockIcon: { width: 46, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dockIconActive: { backgroundColor: palette.navy },
  dockText: { fontSize: 12, fontWeight: '700', color: palette.inkSoft },
  dockTextActive: { color: palette.navy },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.copper },
});
