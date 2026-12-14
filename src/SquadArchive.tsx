import { Text, TextInput } from './Typography';
import { clubCrests } from './clubCrests';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View, ScrollView } from 'react-native';
import {
  competitions,
  competitionChapters,
  competitionCount,
  type CompetitionId,
} from './competitions';
import chapters from './content/squad-chapters.json';
import { normalize } from './core/quiz';
import { C, Icon, s } from './ui';
import { LinearGradient } from 'expo-linear-gradient';
const competitionScenes = {
  'champions-league': require('../assets/stadiums/san-siro.jpg'),
  'premier-league': require('../assets/visual/wembley.png'),
  'la-liga': require('../assets/stadiums/bernabeu.jpg'),
  'serie-a': require('../assets/stadiums/san-siro.jpg'),
  bundesliga: require('../assets/visual/allianz.jpg'),
};
export function CompetitionHome({ onOpen }: { onOpen: (id: CompetitionId) => void }) {
  return (
    <View style={{ gap: 12, marginTop: 28 }}>
      <View style={[s.sectionHead, { marginBottom: 0 }]}>
        <Text accessibilityRole="header" style={s.h2}>
          Club quizzes
        </Text>
        <Text style={s.small}>2026/27</Text>
      </View>
      <View style={{ gap: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
        {competitions.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={'Explore ' + c.name + ' 2026/27'}
            onPress={() => onOpen(c.id)}
            style={({ pressed }) => [a.leagueCard, { backgroundColor: pressed ? C.pale : C.panel }]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View
                style={{
                  width: 36,
                  height: 36,
                  backgroundColor: c.accent,
                  borderRadius: 11,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {c.id === 'champions-league' ? (
                  <Icon name="trophy" color={c.color} size={21} />
                ) : (
                  <Text style={{ fontSize: 13, fontWeight: '800', color: c.color }}>{c.short}</Text>
                )}
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={s.modeTitle}>{c.name}</Text>
                <Text style={s.small}>{competitionChapters(c.id).length} clubs</Text>
              </View>
              <Icon name="chevron-forward" size={17} color={C.muted} />
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export function SquadArchive({
  solved,
  onStart,
  onBack,
  initialCompetition = 'champions-league',
}: {
  solved: string[];
  onStart: (code: string) => void;
  onBack: () => void;
  initialCompetition?: CompetitionId;
}) {
  const [unfinished, setUnfinished] = useState(false);
  const [search, setSearch] = useState(''),
    [selected, setSelected] = useState<CompetitionId>(initialCompetition);
  const won = new Set(solved);
  const competition = competitions.find((c) => c.id === selected)!;
  const chapters = competitionChapters(selected);
  const matches = chapters
    .filter(
      (c) =>
        (!unfinished || c.questionIds.some((id) => !won.has(id))) &&
        normalize(c.name).includes(normalize(search.trim())),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  const total = competitionCount(selected),
    done = chapters.flatMap((c) => c.questionIds).filter((id) => won.has(id)).length;
  return (
    <View style={{ gap: 12 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to play"
        onPress={onBack}
        style={{
          minHeight: 44,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          alignSelf: 'flex-start',
        }}
      >
        <Icon name="arrow-back" size={18} />
        <Text style={s.small}>Back to play</Text>
      </Pressable>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={a.tabs}
        style={{ flexGrow: 0 }}
      >
        {competitions.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={`Select ${c.name}`}
            accessibilityState={{ selected: selected === c.id }}
            aria-pressed={selected === c.id}
            onPress={() => {
              setSelected(c.id);
              setSearch('');
              setUnfinished(false);
            }}
            style={[a.tab, { backgroundColor: selected === c.id ? '#355247' : C.panel }]}
          >
            <Text style={{ fontWeight: '700', color: selected === c.id ? 'white' : C.ink }}>
              {c.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={a.competitionScene}>
        <Image
          source={competitionScenes[selected]}
          accessible={false}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['rgba(12,25,25,.12)', 'rgba(12,25,25,.92)']}
          style={StyleSheet.absoluteFill}
        />
        <Text style={a.sceneSeason}>SEASON 2026/27</Text>
        <View style={{ gap: 8 }}>
          <Text accessibilityRole="header" style={a.sceneTitle}>
            {competition.name}
          </Text>
          <Text style={a.sceneBody}>
            {chapters.length} clubs · {total} questions
          </Text>
          <Text style={a.sceneBody}>{competition.subtitle}. Choose your club.</Text>
        </View>
      </View>
      <View style={a.progress}>
        <View style={a.top}>
          <Text style={s.modeTitle}>Your season</Text>
          <Text style={s.small}>
            {done}/{total} solved
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`${competition.name} progress`}
          accessibilityValue={{ min: 0, max: total, now: done }}
          style={a.track}
        >
          <View
            style={{
              height: 10,
              width: `${total ? (done / total) * 100 : 0}%`,
              backgroundColor: C.lime,
            }}
          />
        </View>
      </View>
      <View style={a.filters}>
        {[false, true].map((value) => (
          <Pressable
            key={String(value)}
            accessibilityRole="button"
            accessibilityState={{ selected: unfinished === value }}
            aria-pressed={unfinished === value}
            onPress={() => setUnfinished(value)}
            style={[a.filter, unfinished === value && a.filterSelected]}
          >
            <Text
              style={[
                s.small,
                { fontWeight: '700', color: unfinished === value ? '#FFF8E7' : C.ink },
              ]}
            >
              {value ? 'Still to solve' : 'All clubs'}
            </Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        accessibilityLabel="Find a club"
        placeholder="Find your club"
        value={search}
        onChangeText={setSearch}
        style={[s.input, { fontSize: 16, padding: 12, minHeight: 48 }]}
      />
      {matches.length === 0 && (
        <Text style={s.body}>
          {unfinished && !search.trim()
            ? 'Every club completed. Switch to All clubs for another round.'
            : 'No matching club. Try another name or switch to All clubs.'}
        </Text>
      )}
      {matches.map((c) => {
        const done = c.questionIds.filter((id) => won.has(id)).length;
        return (
          <Pressable
            key={c.code}
            accessibilityRole="button"
            accessibilityLabel={`${c.name} club, ${done} of ${c.questionIds.length} solved`}
            onPress={() => onStart(c.code)}
            style={({ pressed }) => [
              a.club,
              {
                backgroundColor: pressed ? competition.accent : C.panel,
                transform: [{ scale: pressed ? 0.985 : 1 }],
              },
            ]}
          >
            <View style={[a.monogram, { backgroundColor: '#FFFFFF' }]}>
              <Image
                source={clubCrests[c.name]}
                resizeMode="contain"
                style={{ width: 38, height: 42 }}
                accessible={false}
              />
            </View>
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={s.modeTitle}>{c.name}</Text>
              <Text style={s.tiny}>
                {done === c.questionIds.length
                  ? 'Completed'
                  : `${c.questionIds.length - done} left to solve`}{' '}
                · {c.kind}
              </Text>
              <View style={a.clubTrack}>
                <View
                  style={{
                    height: 8,
                    width: `${(done / c.questionIds.length) * 100}%`,
                    backgroundColor: C.lime,
                  }}
                />
              </View>
            </View>
            <Icon
              name={done === c.questionIds.length ? 'trophy' : 'arrow-forward'}
              color={competition.color}
            />
          </Pressable>
        );
      })}
      <Text style={s.tiny}>
        Club stories, landmarks and honours, with selected 2026/27 player clues. Discover the fact
        and its source after every answer.
      </Text>
    </View>
  );
}
export { SquadClue } from './ShirtClue';
const a = StyleSheet.create({
  competitionScene: {
    minHeight: 175,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.line,
    overflow: 'hidden',
    padding: 18,
    justifyContent: 'space-between',
    gap: 24,
    backgroundColor: C.panel,
  },
  sceneSeason: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF8E7',
    color: '#173C3B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 4,
  },
  sceneTitle: {
    fontSize: 30,
    lineHeight: 35,
    fontWeight: '900',
    letterSpacing: -0.6,
    color: C.white,
  },
  sceneBody: { fontSize: 13, lineHeight: 19, color: '#F5F0E3' },
  filters: { flexDirection: 'row', gap: 8 },
  filter: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    backgroundColor: '#1B2B36',
  },
  filterSelected: { backgroundColor: '#274C42', borderWidth: 1, borderColor: '#74E8BA' },
  clubTrack: {
    height: 10,
    backgroundColor: C.navy,
    borderWidth: 1,
    borderColor: '#344956',
    borderRadius: 7,
    overflow: 'hidden',
    marginTop: 6,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 14,
  },
  leagueCard: {
    flexBasis: 200,
    flexGrow: 1,
    minHeight: 77,
    padding: 13,
    borderRadius: 16,
    justifyContent: 'center',
  },
  tabs: { flexDirection: 'row', gap: 8, paddingRight: 18 },
  tab: {
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 10,
    justifyContent: 'center',
  },
  progress: { gap: 10 },
  track: {
    height: 14,
    backgroundColor: C.navy,
    borderWidth: 1,
    borderColor: '#344956',
    borderRadius: 9,
    overflow: 'hidden',
  },
  club: {
    padding: 16,
    borderRadius: 17,
    borderWidth: 1,

    borderColor: '#344956',
    borderBottomColor: C.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  monogram: {
    width: 64,
    height: 70,
    borderWidth: 1,
    borderColor: C.line,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export function ClubStoryHeader({ code }: { code: string }) {
  const club = chapters.find((c) => c.code === code);
  if (!club) return null;
  return (
    <View
      testID="club-story-header"
      style={{
        alignItems: 'center',
        gap: 10,
        padding: 11,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: C.line,
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        backgroundColor: C.navy,
        overflow: 'hidden',
      }}
    >
      <Image
        source={require('../assets/visual/wembley.png')}
        accessible={false}
        resizeMode="cover"
        style={[StyleSheet.absoluteFill, { opacity: 0.2, width: '100%', height: '100%' }]}
      />
      <Text style={{ fontSize: 10, letterSpacing: 1.5, fontWeight: '900', color: C.lime }}>
        CLUB CHALLENGE
      </Text>
      <Image
        source={clubCrests[club.name]}
        resizeMode="contain"
        style={{ width: 68, height: 70 }}
        accessibilityLabel={club.name + ' crest'}
      />
      <Text
        style={{
          fontSize: 19,
          lineHeight: 25,
          fontWeight: '900',
          color: C.white,
          textAlign: 'center',
        }}
      >
        {club.name}
      </Text>
    </View>
  );
}
