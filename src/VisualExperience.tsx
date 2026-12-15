import { Text } from './Typography';
import { clubCrests } from './clubCrests';
import cormorantLicense from './content/cormorant-license.json';
import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { C, Icon, s } from './ui';
import type { Question } from './core/quiz';
import barlowLicense from './content/barlow-license.json';
import baseCredits from '../assets/visual/credits.json';
import playerCredits from '../assets/players/manifest.json';
import { playerImages } from './playerImages';
import stadiumCredits from '../assets/stadiums/manifest.json';
import { stadiumImages } from './stadiumImages';
const credits = [...baseCredits, ...playerCredits, ...stadiumCredits.filter((p) => p.visualReview)];
export const visualImages: Record<string, ImageSourcePropType> = {
  ...playerImages,
  ...stadiumImages,
  messi: require('../assets/visual/messi.jpg'),
  ronaldo: require('../assets/visual/ronaldo.jpg'),
  mbappe: require('../assets/visual/mbappe.jpg'),
  salah: require('../assets/visual/salah.jpg'),
  haaland: require('../assets/visual/haaland.jpg'),
  wembley: require('../assets/visual/wembley.png'),
  allianz: require('../assets/visual/allianz.jpg'),
  maracana: require('../assets/visual/maracana.jpg'),
};
export function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (active) setReduced(v);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  return reduced;
}
export function Reveal({ children, identity }: { children: React.ReactNode; identity: string }) {
  const [motion] = useState(() => new Animated.Value(1)),
    reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      motion.setValue(1);
      return;
    }
    motion.setValue(0);
    const animation = Animated.spring(motion, {
      toValue: 1,
      damping: 18,
      stiffness: 130,
      mass: 1,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [identity, reduced, motion]);
  return (
    <Animated.View
      style={{
        opacity: motion,
        transform: [
          { translateY: motion.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
          { scale: motion.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

const badgeNames: Record<string, string> = {
  arsenal: 'Arsenal',
  madrid: 'Real Madrid',
  city: 'Manchester City',
  milan: 'AC Milan',
  juventus: 'Juventus',
  barcelona: 'FC Barcelona',
};
export function ClubBadge({ id, size = 130 }: { id: string; size?: number }) {
  const source = clubCrests[badgeNames[id] ?? id];
  return (
    <View
      accessible={false}
      style={{ width: size, height: size * 1.15, alignItems: 'center', justifyContent: 'center' }}
    >
      {source ? (
        <Image source={source} resizeMode="contain" style={{ width: size * 0.88, height: size }} />
      ) : (
        <Text>Club crest unavailable</Text>
      )}
    </View>
  );
}
export function VisualQuestion({
  question,
  answered,
  correct,
}: {
  question: Question;
  answered: boolean;
  correct: boolean;
}) {
  const [failedId, setFailedId] = useState(''),
    [clueId, setClueId] = useState('');
  const visual = question.visual!;
  // Retired portraits keep their question for old saves, but their photo no longer ships.
  const noPhoto = visual.kind !== 'badge' && !visualImages[visual.key];
  const failed = noPhoto || failedId === question.id,
    textClue = clueId === question.id; // keyed by question, so a new question starts clean
  const credit = credits.find((c) => c.id === visual.key);
  return (
    <Reveal identity={question.id}>
      <View style={v.visualWrap}>
        <View
          testID="visual-question"
          style={[
            v.visualFrame,
            visual.kind === 'portrait' && { height: 202 },
            visual.kind === 'badge' && { backgroundColor: C.panel, height: 184 },
            (failed || textClue) && { height: 'auto', minHeight: 185 },
          ]}
        >
          {failed || textClue ? (
            <View style={v.textClue}>
              <Icon name="bulb-outline" size={30} />
              <Text style={v.clueText}>{visual.description}</Text>
              <Text style={v.small}>{question.hint}</Text>
            </View>
          ) : visual.kind === 'badge' ? (
            <View
              accessible
              accessibilityLabel={visual.description}
              style={{
                width: 146,
                height: 146,
                backgroundColor: '#EFF4F5',
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: answered ? 18 : 75,
              }}
            >
              <View
                style={
                  !answered && {
                    transform: [
                      {
                        translateY:
                          visual.key === 'barcelona'
                            ? -92
                            : visual.key === 'arsenal'
                              ? -63
                              : visual.key === 'crest-ucl27-50137'
                                ? 70
                                : 0,
                      },
                    ],
                  }
                }
              >
                <ClubBadge
                  id={visual.key.startsWith('crest-') ? question.answer : visual.key}
                  size={answered ? 124 : visual.key === 'juventus' ? 211 : 346}
                />
              </View>
            </View>
          ) : (
            <Image
              source={visualImages[visual.key]}
              resizeMode={visual.kind === 'portrait' ? 'contain' : 'cover'}
              style={[
                StyleSheet.absoluteFill,
                { width: '100%', height: '100%' },
                visual.key === 'allianz' &&
                  !answered && {
                    width: '200%',
                    height: '200%',
                    right: undefined,
                    bottom: undefined,
                  },
              ]}
              accessibilityLabel={visual.description}
              onError={() => setFailedId(question.id)}
            />
          )}
          {answered && (
            <View style={[v.answerStamp, { backgroundColor: correct ? '#166F66' : '#364952' }]}>
              <Icon name={correct ? 'checkmark' : 'book-outline'} color="white" size={18} />
              <Text style={v.stampText}>{correct ? 'NAILED IT' : 'ONE TO REMEMBER'}</Text>
            </View>
          )}
        </View>
        {!noPhoto && (
          <View style={v.headingRow}>
            <Text style={[v.small, { flex: 1, fontSize: 11 }]}>
              {credit
                ? `Photo: ${credit.creator} · ${credit.license}`
                : visual.kind === 'badge'
                  ? 'Club crest · rights belong to the club'
                  : 'Original stadium illustration'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={textClue ? 'Show visual clue' : 'Use text clue'}
              onPress={() => setClueId(textClue ? '' : question.id)}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={v.textToggle}>{textClue ? 'Show image' : 'Text clue'}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Reveal>
  );
}

export function GoalCelebration({ perfect, title }: { perfect: boolean; title: string }) {
  const reduced = useReducedMotion(),
    [motion] = useState(() => new Animated.Value(0));
  useEffect(() => {
    motion.setValue(0);
    if (reduced || !perfect) return;
    const a = Animated.timing(motion, { toValue: 1, duration: 1300, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [reduced, motion, perfect]);
  return (
    <View style={v.celebration} accessible={false}>
      {perfect &&
        !reduced &&
        Array.from({ length: 16 }, (_, i) => (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: `${5 + i * 6}%`,
              top: 0,
              width: 7,
              height: 14,
              borderRadius: 2,
              backgroundColor: ['#FFDB45', '#54A897', '#AE267D'][i % 3],
              opacity: motion.interpolate({
                inputRange: [0, 0.1, 0.75, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                {
                  translateY: motion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 120 + (i % 4) * 18],
                  }),
                },
                {
                  rotate: motion.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', `${i % 2 ? 240 : -240}deg`],
                  }),
                },
              ],
            }}
          />
        ))}
      <Image
        accessible={false}
        source={perfect ? require('../assets/brand/cup.png') : require('../assets/brand/boots.png')}
        style={{ height: 106, width: 106 }}
        resizeMode="contain"
      />
      <Text accessibilityRole="header" style={v.resultWord}>
        {title}
      </Text>
    </View>
  );
}

export function ArtworkCredits({ onOpen }: { onOpen: (url: string) => void }) {
  const [showFontLicense, setShowFontLicense] = useState(false);
  return (
    <View style={{ gap: 18 }}>
      <Text style={v.heading}>Artwork credits</Text>
      <Text style={v.sectionTitle}>Bundled font archive</Text>
      <Text style={v.small}>
        Barlow and Barlow Condensed © 2017 The Barlow Project Authors. Archived Cormorant assets are
        copyright 2015 the Cormorant Project Authors, licensed under the SIL Open Font License,
        Version 1.1.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: showFontLicense }}
        onPress={() => setShowFontLicense((value) => !value)}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={v.textToggle}>
          {showFontLicense ? 'Hide font licence' : 'Read font licence'}
        </Text>
      </Pressable>
      {showFontLicense && (
        <Text selectable style={v.small}>
          {barlowLicense.text}
          {'\n'}
          {cormorantLicense.text}
        </Text>
      )}
      <Text style={v.small}>
        Nationality flags: Twemoji by Twitter, Inc. and other contributors. Unmodified artwork, CC
        BY 4.0.
      </Text>
      <Pressable
        accessibilityRole="link"
        onPress={() => onOpen('https://github.com/jdecked/twemoji')}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={v.textToggle}>Flag artwork source</Text>
      </Pressable>
      <Pressable
        accessibilityRole="link"
        onPress={() => onOpen('https://creativecommons.org/licenses/by/4.0/')}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={v.textToggle}>Flag artwork licence</Text>
      </Pressable>
      <Text style={v.small}>
        Photographs remain under the licences below. Images are displayed with layout cropping; the
        downloaded player files are unchanged. No player, photographer or club endorsement is
        implied.
      </Text>
      {credits.map((c) => (
        <View
          key={c.id}
          style={{ gap: 6, borderBottomWidth: 1, borderColor: C.line, paddingBottom: 12 }}
        >
          <Text style={v.sectionTitle}>{c.file}</Text>
          <Text style={v.small}>
            {c.creator} · {c.license}
          </Text>
          <View style={{ flexDirection: 'row', gap: 20 }}>
            <Pressable
              accessibilityRole="link"
              onPress={() => onOpen(c.source)}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={v.textToggle}>Source & original</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              onPress={() => onOpen(c.licenseUrl)}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={v.textToggle}>Licence</Text>
            </Pressable>
          </View>
        </View>
      ))}
      <Text style={v.small}>
        The Daily Five cover and game illustrations were created for Leoqo with AI. Club crests are
        authentic club marks. Rights remain with their respective clubs. Shirts illustrate
        traditional club colours.
      </Text>
      <Pressable
        accessibilityRole="link"
        onPress={() => onOpen('https://github.com/luukhopman/football-logos')}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={v.textToggle}>Club crest sources</Text>
      </Pressable>
      <Pressable
        accessibilityRole="link"
        onPress={() => onOpen('https://www.uefa.com/uefachampionsleague/clubs/')}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={v.textToggle}>UEFA club crests</Text>
      </Pressable>
    </View>
  );
}

const v = StyleSheet.create({
  heading: s.h1,
  sectionTitle: s.modeTitle,
  small: s.small,
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    justifyContent: 'space-between',
  },
  visualWrap: { marginBottom: 4 },
  visualFrame: {
    height: 210,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#344956',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.navy,
  },
  answerStamp: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 9,
    borderRadius: 8,
  },
  stampText: { color: 'white', fontSize: 10, fontWeight: '900' },
  textClue: {
    padding: 22,
    gap: 10,
    alignItems: 'center',
    backgroundColor: C.panel,
    width: '100%',
    justifyContent: 'center',
  },
  clueText: { fontSize: 16, lineHeight: 23, color: C.ink, textAlign: 'center' },
  textToggle: { fontSize: 14, fontWeight: '800', color: C.green },
  celebration: {
    width: '100%',
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  resultWord: { fontSize: 22, fontWeight: '800', textAlign: 'center', color: C.ink },
});
