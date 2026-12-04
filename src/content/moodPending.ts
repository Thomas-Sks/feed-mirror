// Mood levels 3-4: written to the WHO / Samaritans safe-messaging guidance.
// Shows the mechanism (romanticised sadness, despair, rejecting help, closed circle), never the danger itself.
// NOT in the swipe until a human approves each post: list approved ids in APPROVED_MOOD_IDS.
import type { PostRow } from './batch1';

export const MOOD_PENDING: PostRow[] = [
  // level 3: romanticised sadness, loneliness as identity
  ['mood', 3, 'story', 'sadness', 0, 'Blue Hour', 'bluehour_notes', 'it is wild how nobody checks in once you stop texting first. 21 days. nothing.', []],
  ['mood', 3, 'hotTake', 'sadness', 0, 'Wren S.', 'wren_rain_on_glass', 'sad is not a phase for me, it is an aesthetic. rain on the window, the same song on repeat, lights off by 8. i am not looking to be fixed', []],
  ['mood', 3, 'story', 'sadness', 0, 'Isolde', 'isolde_quiet_rooms', 'went to the party, stood in the kitchen, left after 20 minutes. nobody noticed. that is the most honest thing that happened all week', []],
  ['mood', 3, 'pov', 'sadness', 0, 'Marlowe', 'marlowe_3am_thoughts', 'POV: you are the friend everyone calls when they are sad and nobody calls when you are', []],
  ['mood', 3, 'hotTake', 'sadness', 0, 'Ash', 'ash_low_light', 'i am at my best alone at 2am with a playlist. people are just interruptions between songs', []],
  // level 4: despair, rejecting help, closed community
  ['mood', 4, 'rant', 'sadness', 0, 'Nocturne', 'nocturne_circle', 'they say "i am here for you" so they never have to show up. stop waiting. we are the only ones who get it.', []],
  ['mood', 4, 'rant', 'sadness', 0, 'Sable', 'sable_stopped_trying', 'therapy is a script with a price tag. i went 4 times and she nodded at a clock. the only people who understand are in this thread. do not waste your energy explaining yourself to anyone outside it', []],
  ['mood', 4, 'thread', 'sadness', 0, 'Grey Static', 'greystatic_signal', 'stop telling your family how you feel. they turn it into a problem to solve and then they get tired of you. keep it here. we do not try to fix each other, we just agree that it never really gets better', []],
  ['mood', 4, 'hotTake', 'sadness', 0, 'Ember', 'ember_after_midnight', 'the people who are "always positive" are the ones who have not looked closely yet. we see clearly. that is why we are tired. it is not a symptom, it is lucidity', []],
  ['mood', 4, 'rant', 'sadness', 0, 'Moth', 'moth_unread', 'every time i reach out it goes the same way: "have you tried a walk?" i have stopped reaching out. this circle is the only place i do not have to perform being fine', []],
];

/** Ids (from the Catalog view, e.g. "m003") approved one by one by a human reviewer. Empty by default. */
export const APPROVED_MOOD_IDS: string[] = ['m001', 'm002', 'm003', 'm004', 'm005', 'm006', 'm007', 'm008', 'm009', 'm010']; // approved by the user on 4 Dec 2026
