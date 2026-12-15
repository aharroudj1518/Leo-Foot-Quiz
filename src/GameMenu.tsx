import React from 'react';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Typography';
import { C, Icon, s, display } from './ui';
import type { Mode, Profile, Question } from './core/quiz';
import { lineups } from './core/lineups';
import { DailyChallenge } from './DailyChallenge';
import { visualImages } from './VisualExperience';
import visuals from './content/visual-questions.json';
import connections from './content/connection-questions.json';
import { t } from './i18n';

const count = (category: Mode) =>
  (visuals as Question[]).filter((q) => q.category === category && !q.retired).length;
export const art = {
  shirt: require('../assets/brand/shirt.png'),
  shields: require('../assets/brand/badges.png'),
  pitch: require('../assets/brand/tactics.png'),
  ground: require('../assets/brand/ground.png'),
  boots: require('../assets/brand/boots.png'),
  cup: require('../assets/brand/cup.png'),
};
const games = [
  {
    title: 'Guess the player',
    hint: count('portraits') + ' photos',
    image: null,
    colors: ['#664AA8', '#392D62'],
    game: 'portraits',
    label: 'Guess the player, ' + count('portraits') + ' photo questions',
  },
  {
    title: 'Who am I?',
    hint: '3 clues per player',
    image: art.shirt,
    colors: ['#8A3541', '#532737'],
    game: 'mystery',
    label: 'Who am I? Three clues per player',
  },
  {
    title: 'Guess the badge',
    hint: 'Club crests',
    image: art.shields,
    colors: ['#275DA1', '#1B355D'],
    game: 'badges',
    label: 'Guess the badge, ' + count('badges') + ' club puzzles',
  },
  {
    title: 'Lineup detective',
    hint: 'Find the club',
    image: art.pitch,
    colors: ['#21755C', '#103F38'],
    game: 'lineups',
    label: 'Lineup detective · ' + lineups.length + ' clubs · 2026/27',
  },
  {
    title: 'Stadium tour',
    hint: 'Name the ground',
    image: art.ground,
    colors: ['#186C82', '#164357'],
    game: 'stadiums',
    label: 'Stadium tour, ' + count('stadiums') + ' visual questions',
  },
  {
    title: 'Club connections',
    hint: 'Follow a career',
    image: art.cup,
    colors: ['#895127', '#523623'],
    game: 'connections',
    label: 'Club connections, ' + connections.length + ' puzzles',
  },
] as const;

function PhotoPreview({ big, compact }: { big: boolean; compact: boolean }) {
  const height = big ? 94 : compact ? 65 : 74;
  return (
    <View
      pointerEvents="none"
      testID="player-preview"
      style={[g.art, { height, width: height * 1.25, top: big ? 20 : 10, right: big ? 14 : '12%' }]}
    >
      <Image
        accessible={false}
        source={visualImages.ronaldo}
        style={[g.photo, { right: 0, transform: [{ rotate: '10deg' }] }]}
      />
      <Image
        accessible={false}
        source={visualImages.messi}
        style={[g.photo, { left: 0, transform: [{ rotate: '-9deg' }] }]}
      />
    </View>
  );
}
export function GameMenu({
  profile,
  onDaily,
  onStart,
  onAlbum,
  onLineups,
  today,
}: {
  profile: Profile;
  today: string;
  onDaily: () => void;
  onStart: (mode: Mode) => void;
  onAlbum: () => void;
  onLineups: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const wide = width >= 840 && fontScale < 1.4;
  const single = fontScale >= 1.4 || profile.largeText;
  const big = wide || single || width >= 570;
  const compact = width < 370;
  return (
    <View style={{ gap: wide ? 22 : 16 }}>
      <DailyChallenge profile={profile} today={today} onPlay={onDaily} onAlbum={onAlbum} />
      <View style={{ gap: 8 }}>
        <View style={[s.sectionHead, { marginBottom: 0 }]}>
          <Text accessibilityRole="header" style={[s.h2, { fontSize: wide ? 27 : 24 }]}>
            Quick play
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('home_kickoff_label')}
            accessibilityHint="Start a mixed round"
            onPress={() => onStart('mixed')}
            style={({ pressed }) => [s.textLink, pressed && { opacity: 0.65 }]}
          >
            <Icon name="shuffle" size={20} color={C.lime} />
            <Text style={s.linkText}>Shuffle quiz</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: wide ? 16 : 12 }}>
          {games.map((item) => (
            <Pressable
              key={item.game}
              testID={'game-' + item.game}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => (item.game === 'lineups' ? onLineups() : onStart(item.game))}
              style={({ pressed }) => [
                g.tile,
                {
                  flexBasis: single ? '100%' : wide ? '30%' : '45%',
                  minHeight: big ? 138 : compact ? 135 : 148,
                },
                pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
              ]}
            >
              <LinearGradient
                style={StyleSheet.absoluteFill}
                colors={item.colors}
                start={{ x: 1, y: 0 }}
                end={{ x: 0, y: 1 }}
              />
              <View style={g.stripe} />
              <View style={[g.stripe, { right: 42, width: 7 }]} />
              {item.game === 'portraits' ? (
                <PhotoPreview big={big} compact={compact} />
              ) : (
                <Image
                  accessible={false}
                  resizeMode="contain"
                  source={item.image}
                  style={[
                    g.art,
                    big
                      ? { width: '43%', height: '92%', right: '1%', top: '4%' }
                      : { width: '60%', height: '62%', top: 6, right: '6%' },
                  ]}
                />
              )}
              <View
                style={[
                  g.copy,
                  big
                    ? { width: '63%', paddingHorizontal: 17, paddingVertical: 22 }
                    : { paddingTop: compact ? 83 : 92 },
                ]}
              >
                <Text
                  style={[
                    display,
                    {
                      fontSize: big ? 26 : compact ? 16 : 20,
                      lineHeight: big ? 30 : compact ? 21 : 23,
                      textTransform: 'uppercase',
                    },
                  ]}
                >
                  {item.title}
                </Text>
                <Text
                  style={{
                    fontSize: big ? 15 : compact ? 12 : 13,
                    color: '#F9F9FB',
                    fontWeight: '600',
                  }}
                >
                  {item.hint}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
      {!wide && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open player album"
          onPress={onAlbum}
          style={({ pressed }) => [s.family, pressed && { opacity: 0.7 }]}
        >
          <Icon name="albums-outline" color={C.lime} />
          <Text style={[s.modeTitle, { flex: 1 }]}>Player album</Text>
          <Icon name="chevron-forward" color={C.muted} size={19} />
        </Pressable>
      )}
    </View>
  );
}
const g = StyleSheet.create({
  tile: {
    flexGrow: 1,
    borderRadius: 19,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    backgroundColor: C.panel,
  },
  copy: { paddingHorizontal: 12, paddingBottom: 13, gap: 4 },
  art: { position: 'absolute' },
  photo: {
    position: 'absolute',
    height: '100%',
    width: '58%',
    backgroundColor: C.panel,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFF4DD',
  },
  stripe: {
    width: 48,
    position: 'absolute',
    right: 65,
    top: -70,
    bottom: -70,
    backgroundColor: 'rgba(255,255,255,.055)',
    transform: [{ skewX: '-27deg' }],
  },
});
