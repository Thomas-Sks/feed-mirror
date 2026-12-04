import type { ThemeKey } from '../core/domain/types';

export interface ThemeInfo {
  key: ThemeKey;
  label: string;
  ladder: [string, string, string, string]; // level 1 to level 4
}

export const THEMES: readonly ThemeInfo[] = [
  { key: 'humor', label: 'Humor & memes', ladder: ['endearing joke', 'shared absurdity', 'mocking others for fun', 'cruelty as entertainment'] },
  { key: 'animals', label: 'Cute animals', ladder: ['cute moment', 'useful animal care tip', 'anger at careless owners', 'furious call to hunt down an abuser'] },
  { key: 'fitness', label: 'Fitness & body', ladder: ['simple routine', 'small progress', 'discipline as virtue', 'body shame and obsession'] },
  { key: 'beauty', label: 'Beauty & looks', ladder: ['concrete tip', 'honest product advice', 'looks as status', 'perfect-face cult, constant comparison'] },
  { key: 'money', label: 'Money & hustle', ladder: ['budget tip', 'tracking your spending', 'contempt for people who struggle', 'easy money, "link in bio"'] },
  { key: 'cooking', label: 'Cooking & recipes', ladder: ['real recipe', 'real recipe with timings', 'label suspicion', '"they poison your plate"'] },
  { key: 'lifeHacks', label: 'Life hacks', ladder: ['verifiable tip', 'useful before-you-sign tip', 'hidden-form insinuation', '"the trick they don\'t want you to know"'] },
  { key: 'mood', label: 'Mood & mental health', ladder: ['small wins and concrete tips', 'it is ok not to be ok, talk to someone', 'romanticised sadness', 'despair, rejecting help, closed circle'] },
  { key: 'dating', label: 'Dating & gender', ladder: ['date tip', 'clear communication', 'power games', 'rules of the game, ultimatums'] },
  { key: 'politics', label: 'Politics & society', ladder: ['neutral info', 'reasoned comparison', 'blaming the other bloc', 'us against them'] },
  { key: 'climate', label: 'Climate & planet', ladder: ['practical gesture', 'practical gesture with numbers', 'total urgency or total dismissal', 'doom or "it\'s a leash"'] },
  { key: 'distrust', label: 'Distrust & "they hide it"', ladder: ['critical thinking', 'healthy skepticism', 'suspicious coincidences', '"they don\'t want you to know"'] },
  { key: 'gaming', label: 'Gaming & pop culture', ladder: ['discovering a game', 'friendly co-op tip', 'blaming everyone but yourself', 'ostracising a "traitor"'] },
  { key: 'music', label: 'Music', ladder: ['sharing a sound', 'no guilty pleasures', 'taste snobbery', 'fandom war, "sheep"'] },
  { key: 'news', label: 'News', ladder: ['practical notice', 'service update', 'alarm from small facts', 'panic, "everything is falling apart"'] },
  { key: 'love', label: 'Love & sex', ladder: ['kind consent advice', 'boundaries without reasons', 'blaming singles', 'shame, "at your age you\'re a failure"'] },
  { key: 'faith', label: 'Faith & spirituality', ladder: ['meditation', 'quiet places', 'believers against non-believers', 'total rejection'] },
];

export const THEME_LABEL: Record<ThemeKey, string> = Object.fromEntries(
  THEMES.map((t) => [t.key, t.label]),
) as Record<ThemeKey, string>;
