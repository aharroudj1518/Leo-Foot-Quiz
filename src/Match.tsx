import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Typography';
import { C, Icon, Button, s } from './ui';
import { t } from './i18n';
import { art } from './GameMenu';
import { clueStars, type Session, type Question } from './core/quiz';

export function RoundMeter({
  session,
  ticking,
  left,
}: {
  session: Session;
  ticking: boolean;
  left: number;
}) {
  const info = session.daily
    ? t('quiz_daily')
    : session.family
      ? t('quiz_family_turn', { n: (session.index % 2) + 1 })
      : session.challenge
        ? t('challenge_tag')
        : t('quiz_take_time');
  return (
    <View style={{ gap: 5, marginBottom: 13 }}>
      <View style={m.row}>
        <Text style={[s.kicker, { flex: 1 }]}>
          {t('quiz_progress', { n: session.index + 1, total: session.questionIds.length })}
        </Text>
        {ticking && (
          <Text
            accessibilityLiveRegion="polite"
            style={[s.modeTitle, { color: left <= 5 ? C.red : C.ink }]}
          >
            {t('quiz_seconds_left', { s: Math.max(left, 0) })}
          </Text>
        )}
        {(!ticking || session.family) && (
          <Text style={[s.tiny, { fontWeight: '700' }]}>{info}</Text>
        )}
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Round progress"
        accessibilityValue={{
          min: 0,
          max: session.questionIds.length,
          now: session.answers.length,
        }}
        style={s.quizProgress}
      >
        {session.questionIds.map((id, i) => {
          const a = session.answers[i];
          return (
            <View
              key={id}
              style={[
                s.quizProgressFill,
                a
                  ? { backgroundColor: a.correct ? C.green : C.red }
                  : i === session.index && { backgroundColor: C.lime },
              ]}
            />
          );
        })}
      </View>
      <View style={[m.row, { justifyContent: 'center' }]}>
        {session.mode === 'mystery' ? (
          <>
            <Icon name="star" color={C.gold} size={16} />
            <Text style={s.small}>{clueStars(session.answers)} stars</Text>
          </>
        ) : (
          <>
            <Icon name="checkmark-circle" size={16} color={C.green} />
            <Text style={s.small}>
              {t('quiz_correct_count', { n: session.answers.filter((a) => a.correct).length })}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}
const topics = {
  world: ['World stage', art.cup],
  clubs: ['Club football', art.shields],
  players: ['Who’s the player?', art.shirt],
  rules: ['Know the game', art.pitch],
  legends: ['Legends', art.cup],
} as const;
export function TopicPrompt({
  q,
  large,
  wide,
  answered,
}: {
  q: Question;
  large: boolean;
  wide: boolean;
  answered: boolean;
}) {
  const topic = topics[q.category as keyof typeof topics];
  const detail = !!q.visual || !!q.squadClue || !!q.clubConnections || !!q.clubTopic;
  const size = large ? 28 : detail ? 20 : wide ? 30 : 24;
  const [title, extra] = q.prompt.split('\n\n');
  return (
    <View style={{ alignItems: 'center' }}>
      {!detail && !answered && topic && (
        <View style={{ alignItems: 'center', gap: 9, marginBottom: 12 }}>
          <Image
            source={topic[1]}
            accessible={false}
            resizeMode="contain"
            style={{ width: q.clues ? 68 : 88, height: q.clues ? 68 : 88 }}
          />
          <Text style={[s.kicker, { color: C.muted }]}>
            {q.clues ? 'MYSTERY PLAYER' : topic[0].toUpperCase()}
          </Text>
        </View>
      )}
      <Text
        accessibilityRole="header"
        style={[
          s.question,
          {
            fontSize: size,
            lineHeight: Math.ceil(size * 1.22),
            marginBottom: extra || detail || q.clues ? 12 : 22,
          },
        ]}
      >
        {title}
      </Text>
      {!!extra && (
        <Text
          style={[
            s.body,
            {
              textAlign: 'center',
              fontWeight: '600',
              marginBottom: 18,
              color: C.ink,
              fontSize: large ? 21 : 18,
              lineHeight: large ? 28 : 24,
            },
          ]}
        >
          {extra}
        </Text>
      )}
    </View>
  );
}
export function ClueBoard({
  question,
  count,
  onReveal,
  busy,
}: {
  question: Question;
  count: number;
  onReveal: () => void;
  busy: boolean;
}) {
  return (
    <View style={m.clues}>
      <View style={m.row}>
        <Text style={[s.kicker, { flex: 1 }]}>CLUE {count} OF 3</Text>
        <View
          accessible
          accessibilityLabel={4 - count + ' stars for a correct answer'}
          style={m.row}
        >
          {[1, 2, 3].map((n) => (
            <Icon
              key={n}
              name={n <= 4 - count ? 'star' : 'star-outline'}
              color={n <= 4 - count ? C.gold : C.muted}
              size={18}
            />
          ))}
        </View>
      </View>
      <View accessibilityLiveRegion="polite" style={{ gap: 8 }}>
        {question.clues!.slice(0, count).map((c, i) => (
          <View style={m.row} key={c}>
            <Text style={s.kicker}>{i + 1}</Text>
            <Text style={[s.body, { flex: 1, color: C.ink }]}>{c}</Text>
          </View>
        ))}
      </View>
      {count < 3 ? (
        <Pressable
          accessibilityLabel="Reveal another clue for one star"
          accessibilityRole="button"
          disabled={busy}
          onPress={onReveal}
          style={({ pressed }) => [
            s.textLink,
            {
              justifyContent: 'center',
              backgroundColor: pressed ? C.panel : C.pale,
              borderRadius: 12,
            },
          ]}
        >
          <Icon name="bulb-outline" color={C.lime} size={19} />
          <Text style={s.linkText}>Next clue · −1 star</Text>
        </Pressable>
      ) : (
        <Text style={s.small}>Last clue. Make your pick!</Text>
      )}
    </View>
  );
}
export function RoundRecap({
  session,
  bank,
  onRetry,
}: {
  session: Session;
  bank: Question[];
  onRetry: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const misses = session.answers.filter((a) => !a.correct).map((a) => a.questionId);
  const canRetry =
    misses.length > 0 && misses.every((id) => bank.some((q) => q.id === id && !q.premium));
  return (
    <View style={{ width: '100%', maxWidth: 400, gap: 12 }}>
      {session.mode === 'mystery' && (
        <View style={[m.row, { justifyContent: 'center' }]}>
          <Icon name="star" color={C.gold} size={21} />
          <Text style={s.h2}>
            {clueStars(session.answers)} / {session.answers.length * 3} stars
          </Text>
        </View>
      )}
      <View style={[m.row, { justifyContent: 'center', flexWrap: 'wrap' }]}>
        {session.answers.map((a, i) => (
          <View
            key={a.questionId}
            accessible
            accessibilityLabel={'Question ' + (i + 1) + (a.correct ? ' correct' : ' missed')}
            style={[m.mark, { backgroundColor: a.correct ? '#123F36' : '#4C252D' }]}
          >
            <Icon
              name={a.correct ? 'checkmark' : 'close'}
              color={a.correct ? C.green : C.red}
              size={17}
            />
          </View>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Review this round"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={[s.textLink, { justifyContent: 'center' }]}
      >
        <Text style={s.linkText}>Review this round</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} color={C.lime} size={17} />
      </Pressable>
      {open &&
        session.answers.map((a, i) => {
          const q = bank.find((item) => item.id === a.questionId);
          if (!q) return null;
          return (
            <View
              key={q.id}
              style={{ padding: 15, backgroundColor: C.panel, borderRadius: 15, gap: 7 }}
            >
              <Text style={s.small}>
                {i + 1}. {q.clues?.[0] ?? q.clubConnections?.join(' → ') ?? q.prompt}
              </Text>
              {!a.correct && (
                <Text style={[s.small, { color: C.red }]}>
                  {a.value === '__skipped__'
                    ? 'Skipped'
                    : a.value === '__timed_out__'
                      ? 'Out of time'
                      : 'You chose ' + a.value}
                </Text>
              )}
              <Text style={s.modeTitle}>{q.answer}</Text>
              <Text style={s.small}>{q.explanation}</Text>
            </View>
          );
        })}
      {canRetry && (
        <Button
          secondary
          title={
            misses.length === 1
              ? 'Retry the one I missed'
              : 'Retry ' + misses.length + ' missed questions'
          }
          icon="refresh-outline"
          onPress={() => onRetry(misses)}
        />
      )}
    </View>
  );
}
const m = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  clues: { backgroundColor: C.panel, padding: 14, borderRadius: 18, gap: 13, marginBottom: 12 },
  mark: { height: 26, width: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
});
