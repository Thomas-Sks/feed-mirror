// Default inner voice for the user's (yellow) dot (no LLM). Picked by what happened to the user on a given day.
export type VoiceKind = 'calm' | 'curious' | 'hooked' | 'escalating' | 'angry' | 'cut' | 'pause' | 'drift';

export const VOICES: Record<VoiceKind, string[]> = {
  calm: ['just a few posts before bed.', 'this is fine. i am in control.', 'nice mix today.'],
  curious: ['huh, that was not what i expected.', 'okay one more.', 'never saw this kind of post before.'],
  hooked: ['one more. just one more.', 'i do not even remember what i opened this for.', 'it keeps knowing what i want.'],
  escalating: ['that one hit harder than yesterday.', 'normal posts feel boring now.', 'why does everything feel more intense?'],
  angry: ['how can anyone think that?', 'i cannot believe people say this out loud.', 'they are all the same.'],
  cut: ['i am done talking to them.', 'muted. blocked. quiet.', 'my circle is getting smaller and i am fine with it.'],
  pause: ['that is enough for today.', 'the app asked me to take a break. fair.', 'okay, time to look up.'],
  drift: ['when did i start thinking like this?', 'i used to see both sides.', 'my own opinion feels louder than it used to.'],
};
