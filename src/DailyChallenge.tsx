import React from 'react';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Typography';
import type { Profile } from './core/quiz';
import { dailyCalendar, dailyResult } from './core/daily';
import { C, Icon, display, s } from './ui';
import { t } from './i18n';

export function DailyChallenge({
  profile,
  today,
  onPlay,
  onAlbum,
}: {
  profile: Profile;
  today: string;
  onPlay: () => void;
  onAlbum: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const wide = width >= 840 && fontScale < 1.4;
  const compact = width < 370;
  const calendar = dailyCalendar(profile, today);
  const result = dailyResult(profile, today);
  const playing = [profile.session, ...(profile.paused ?? [])].find(
    (r) => r?.seed === 'daily-' + today && !r.completed,
  );
  const title = result ? 'See result' : playing ? 'Resume' : 'Play now';
  const date = new Date(today + 'T00:00:00Z')
    .toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    })
    .replace(',', '');
  return (
    <View testID="daily-challenge" style={[d.layout, wide && { flexDirection: 'row' }]}>
      <Pressable
        testID="daily-play"
        accessibilityRole="button"
        accessibilityLabel={
          playing && !result
            ? 'Resume today’s five'
            : t(result ? 'home_daily_cta_result' : 'home_daily_cta_play')
        }
        accessibilityHint="Daily Five. Five questions from different topics."
        onPress={onPlay}
        style={({ pressed }) => [
          d.banner,
          wide
            ? { flex: 1, minHeight: width >= 1080 ? 306 : 264 }
            : { minHeight: Math.min(375, Math.max(172, (width - 32) * 0.54)) },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Image
          source={require('../assets/brand/daily-five.jpg')}
          resizeMode="cover"
          accessible={false}
          style={{
            position: 'absolute',
            height: '100%',
            width: wide ? '100%' : compact ? '121%' : '110%',
            right: 0,
            top: 0,
          }}
        />
        <LinearGradient
          colors={['rgba(3,26,30,.89)', 'rgba(4,26,30,.57)', 'rgba(4,26,30,0)']}
          locations={[0, 0.29, 0.66]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={{
            gap: wide ? 10 : 5,
            padding: wide ? 30 : compact ? 15 : 20,
            flex: 1,
            justifyContent: 'center',
            alignItems: 'flex-start',
          }}
        >
          <View style={d.row}>
            <Icon name="calendar-outline" color={C.lime} size={16} />
            <Text style={s.kicker}>{date.toUpperCase()}</Text>
          </View>
          <Text
            accessibilityRole="header"
            style={[
              display,
              {
                fontSize: wide ? 68 : width >= 570 ? 56 : compact ? 30 : 39,
                lineHeight: wide ? 73 : width >= 570 ? 62 : compact ? 41 : 49,
              },
            ]}
          >
            DAILY FIVE
          </Text>
          <Text style={[d.summary, { fontSize: wide ? 17 : compact ? 13 : 15 }]}>
            {result
              ? result.answers.filter((a) => a.correct).length + ' of 5 correct'
              : playing
                ? playing.answers.length + ' of 5 answered'
                : '5 questions  ·  2 min'}
          </Text>
          <View style={[d.play, { marginTop: wide ? 20 : compact ? 9 : 14 }]}>
            <Icon name={result ? 'stats-chart' : 'play'} color={C.navy} size={17} />
            <Text style={d.playLabel}>{title}</Text>
          </View>
        </View>
      </Pressable>
      <View
        style={[
          d.week,
          wide && {
            width: width >= 1030 ? 340 : 282,
            padding: 20,
            backgroundColor: C.panel,
            borderRadius: 22,
            justifyContent: 'space-between',
          },
        ]}
      >
        <View style={[d.row, { justifyContent: 'space-between', flexWrap: 'wrap' }]}>
          <View style={d.row}>
            <Icon name="flame" color={C.gold} size={19} />
            <Text style={[s.modeTitle, { fontSize: wide ? 19 : 15 }]}>
              {calendar.streak ? calendar.streak + '-day streak' : 'Start a streak'}
            </Text>
          </View>
          <Text style={s.tiny}>Resets 00:00 UTC</Text>
        </View>
        {calendar.saved && <Text style={s.small}>{t('streak_saved')}</Text>}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 2 }}>
          {calendar.days.map(({ day, completed: done, frozen, today: isToday }) => (
            <View
              key={day}
              accessible
              accessibilityLabel={
                day +
                (isToday ? ', today' : '') +
                ': ' +
                (done ? 'completed' : frozen ? t('streak_frozen_day') : 'not completed')
              }
              style={{ alignItems: 'center', flex: 1, gap: 5 }}
            >
              <Text maxFontSizeMultiplier={1.3} style={[d.day, isToday && { color: C.lime }]}>
                {
                  ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][
                    new Date(day + 'T00:00:00Z').getUTCDay()
                  ]
                }
              </Text>
              <View
                style={[
                  d.mark,
                  wide && { backgroundColor: C.navy },
                  isToday && { borderWidth: 1.5, borderColor: C.lime },
                  done && { backgroundColor: C.lime },
                ]}
              >
                {done ? (
                  <Icon name="checkmark" size={17} color={C.navy} />
                ) : frozen ? (
                  <Icon name="snow-outline" size={18} />
                ) : (
                  <Text
                    maxFontSizeMultiplier={1.3}
                    style={[d.day, { color: isToday ? C.lime : C.ink }]}
                  >
                    {Number(day.slice(-2))}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>
        {wide && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open player album"
            onPress={onAlbum}
            style={({ pressed }) => [d.album, pressed && { opacity: 0.7 }]}
          >
            <Icon name="albums-outline" color={C.lime} size={20} />
            <Text style={[s.modeTitle, { flex: 1 }]}>Player album</Text>
            <Icon name="chevron-forward" color={C.muted} size={18} />
          </Pressable>
        )}
      </View>
    </View>
  );
}
const d = StyleSheet.create({
  layout: { gap: 16 },
  banner: { backgroundColor: '#07363B', minHeight: 176, borderRadius: 22, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  summary: { color: '#EDF5F6', fontWeight: '600' },
  play: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    backgroundColor: C.lime,
    borderRadius: 26,
    paddingHorizontal: 21,
    paddingVertical: 10,
  },
  playLabel: { color: C.navy, fontSize: 17, fontWeight: '800' },
  week: { gap: 11, paddingHorizontal: 3 },
  mark: {
    minWidth: 30,
    minHeight: 30,
    borderRadius: 17,
    backgroundColor: C.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: { fontSize: 12, fontWeight: '700', color: C.muted, fontVariant: ['tabular-nums'] },
  album: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: C.line,
  },
});
