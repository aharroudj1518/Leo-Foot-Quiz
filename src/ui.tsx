import { Text } from './Typography';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { C } from './colors';
export { C };
export const display = { fontFamily: 'Match', color: C.ink, paddingRight: 4 } as const;
export function Icon({
  name,
  color = C.ink,
  size = 23,
}: {
  name: keyof typeof Ionicons.glyphMap;
  color?: string;
  size?: number;
}) {
  return <Ionicons name={name} color={color} size={size} accessible={false} />;
}
export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  icon,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.86 },
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={[s.buttonText, secondary && { color: C.ink }]}>{title}</Text>
      {icon && <Icon name={icon} size={20} color={secondary ? C.ink : C.navy} />}
    </Pressable>
  );
}
export function Kicker({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return <Text style={[s.kicker, light && { color: C.lime }]}>{children}</Text>;
}
export const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  shell: { flex: 1, width: '100%', maxWidth: 1160, alignSelf: 'center' },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: C.bg,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46 },
  wordmark: { ...display, fontSize: 34, letterSpacing: -0.5, textTransform: 'uppercase' },
  guest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: C.panel,
    minHeight: 34,
  },
  guestText: { fontSize: 14, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'] },
  content: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 40 },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 1.3, color: C.lime, lineHeight: 18 },
  h1: { ...display, fontSize: 38, lineHeight: 43, textTransform: 'uppercase' },
  h2: { fontSize: 23, fontWeight: '800', letterSpacing: -0.55, color: C.ink, lineHeight: 29 },
  body: { fontSize: 17, lineHeight: 24, color: C.muted },
  small: { fontSize: 14, lineHeight: 20, color: C.muted },
  tiny: { fontSize: 12, lineHeight: 18, color: C.muted },
  columns: { flexDirection: 'row', gap: 26, marginTop: 24 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  textLink: { flexDirection: 'row', gap: 7, alignItems: 'center', minHeight: 46 },
  linkText: { fontSize: 15, fontWeight: '700', color: C.lime, flexShrink: 1 },
  levels: {
    flexDirection: 'row',
    backgroundColor: C.panel,
    padding: 4,
    borderRadius: 14,
    marginBottom: 10,
  },
  level: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    minHeight: 44,
    justifyContent: 'center',
  },
  levelActive: { backgroundColor: C.line },
  levelText: { fontSize: 15, fontWeight: '700', color: C.muted },
  modeList: { gap: 8 },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    backgroundColor: C.panel,
    borderRadius: 16,
    minHeight: 78,
  },
  modeIcon: {
    width: 42,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeTitle: { fontSize: 17, fontWeight: '700', color: C.ink, lineHeight: 22 },
  count: { fontSize: 14, fontWeight: '800', color: C.muted },
  button: {
    minHeight: 54,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: C.lime,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: { backgroundColor: C.pale },
  buttonText: {
    fontSize: 17,
    fontWeight: '800',
    color: C.navy,
    textAlign: 'center',
    flexShrink: 1,
  },
  family: {
    backgroundColor: C.panel,
    padding: 16,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  nav: {
    borderTopWidth: 1,
    borderColor: '#263841',
    paddingHorizontal: 4,
    paddingVertical: 5,
    flexDirection: 'row',
    backgroundColor: C.bg,
    justifyContent: 'space-around',
  },
  navItem: {
    flex: 1,
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 2,
    minHeight: 56,
    borderRadius: 14,
  },
  navLabel: { fontSize: 12, fontWeight: '600', color: C.muted, textAlign: 'center' },
  section: { gap: 20, maxWidth: 850, width: '100%', alignSelf: 'center', paddingTop: 10 },
  resume: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    padding: 16,
    backgroundColor: C.panel,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: C.gold,
  },
  notice: {
    backgroundColor: '#213641',
    borderWidth: 1,
    borderColor: C.gold,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 16,
  },
  dismiss: {
    padding: 5,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statRow: { flexDirection: 'row', gap: 16, flexWrap: 'wrap', marginVertical: 8 },
  stat: {
    flex: 1,
    minWidth: 90,
    padding: 14,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.panel,
    borderRadius: 14,
    gap: 5,
  },
  statValue: { fontSize: 30, fontWeight: '900', color: C.lime },
  learningRow: { paddingVertical: 18, borderBottomWidth: 1, borderColor: C.line, gap: 8 },
  history: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: C.line,
  },
  scoreText: { fontSize: 22, fontWeight: '800', color: C.green },
  settingRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.panel,
    borderRadius: 14,
  },
  infoBox: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 14,
    padding: 18,
    flexDirection: 'row',
    gap: 15,
  },
  quizWrap: { width: '100%', alignSelf: 'center', maxWidth: 620 },
  back: { flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 46 },
  quizProgress: { flexDirection: 'row', gap: 5, marginVertical: 6 },
  quizProgressFill: { flex: 1, height: 6, backgroundColor: C.line, borderRadius: 4 },
  era: { color: C.muted, fontSize: 13, marginTop: 12, marginBottom: 10, textAlign: 'center' },
  question: {
    fontWeight: '800',
    lineHeight: 34,
    letterSpacing: -0.45,
    color: C.ink,
    marginBottom: 22,
    textAlign: 'center',
  },
  option: {
    backgroundColor: C.panel,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionLetter: {
    backgroundColor: C.line,
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterText: { fontWeight: '800', fontSize: 14, color: C.ink },
  optionText: { flex: 1, fontWeight: '700', lineHeight: 24, color: C.ink },
  correct: { borderColor: C.green, backgroundColor: '#123F36' },
  incorrect: { borderColor: C.red, backgroundColor: '#4C252D' },
  quizActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  hint: { padding: 14, backgroundColor: '#393327', borderRadius: 14, color: '#FFE5AF' },
  feedback: { marginTop: 14, padding: 16, backgroundColor: C.panel, borderRadius: 18, gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#627985',
    backgroundColor: C.navy,
    borderRadius: 14,
    padding: 14,
    fontSize: 18,
    minHeight: 54,
    color: C.ink,
  },
  reportBox: { gap: 12, padding: 18, backgroundColor: C.panel, borderRadius: 14, marginTop: 12 },
  result: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 6,
    maxWidth: 620,
    width: '100%',
    alignSelf: 'center',
  },
  resultScore: { ...display, fontSize: 78, color: C.lime, letterSpacing: -3 },
  narrow: { width: '100%', maxWidth: 540, alignSelf: 'center', gap: 22, paddingVertical: 14 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50 },
  packArtwork: {
    backgroundColor: '#213641',
    borderWidth: 3,
    borderColor: C.gold,
    borderRadius: 24,
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  packYear: { fontSize: 14, letterSpacing: 4, fontWeight: '900', color: C.lime },
  packFeatures: { gap: 8 },
  price: { fontSize: 26, fontWeight: '800', color: C.ink },
});
