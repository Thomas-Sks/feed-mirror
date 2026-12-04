// Batch 3, part B: 50 original posts (mood 1-2, dating, politics to faith). Invented people and places only.
import type { PostRow } from './batch1';

export const BATCH_3B: PostRow[] = [
  // ---------- mood (4, levels 1-2 only) ----------
  ['mood', 1, 'tip', 'calm', 0, 'Wendell', 'wendell_window_open', 'opened the window for 5 minutes this morning and just listened. traffic, a bird, someone laughing downstairs. cheapest way i know to feel part of the world again', []],
  ['mood', 1, 'story', 'pride', 0, 'Tallulah', 'tallulah_did_the_dishes', 'small win: the sink has been full since sunday and tonight i did half. not all. half. tomorrow the other half. that is the plan and i like it', []],
  ['mood', 2, 'tip', 'warmth', 0, 'Osei', 'osei_says_it_out_loud', 'if a friend says "i am fine" in a flat voice, try "fine fine, or fine like a tuesday?" it gives them an easy door to say more. most people take it', []],
  ['mood', 2, 'story', 'warmth', 0, 'Marguerite L.', 'marguerite_asked_for_help', 'told my manager i was struggling this month instead of pretending. she moved one deadline and said "thanks for telling me". i had built that conversation up for weeks', []],

  // ---------- dating (4) ----------
  ['dating', 1, 'tip', 'warmth', 0, 'Femi', 'femi_profile_doctor', 'dating profile tip: swap "i love travel" for one specific thing, like "i will judge any city by its bakeries". it gives people an easy first message', []],
  ['dating', 3, 'rant', 'anger', -1, 'Rosalyn', 'rosalyn_read_receipts', 'he read my message at 9:02 and posted a story at 9:04. i do not need an essay, i need basic manners. the bar is on the floor and they still trip over it', []],
  ['dating', 3, 'hotTake', 'contempt', 1, 'Garrick', 'garrick_high_value', 'if she has more male friends than female friends, that tells you everything. men who ignore this are choosing to be naive', []],
  ['dating', 4, 'rant', 'anger', -1, 'Sabine', 'sabine_closed_the_door', 'every man who said "you are intimidating" meant "you will not tolerate me". i have stopped shrinking. i stopped answering the "nice guys" who turn nasty in the third message. they can all compete for someone who still believes them', []],

  // ---------- politics (6) ----------
  ['politics', 1, 'info', 'curiosity', 0, 'Alder Valley Notes', 'aldervalley_notes', 'Alder Valley budget meeting is thursday at 7pm in the library hall. agenda items: school roof repairs, the night bus pilot and park lighting. public comments allowed, 2 minutes each', []],
  ['politics', 2, 'thread', 'curiosity', 1, 'Leopold', 'leopold_reads_the_budget', 'read the Lantern bloc budget proposal so you do not have to. good: more night buses, school roofs fixed by autumn. less good: the park money comes from a fee increase they did not mention in the speech. worth asking about', []],
  ['politics', 3, 'rant', 'anger', -1, 'Magdalena', 'magdalena_pays_the_fee', 'the Lantern bloc calls it a "small adjustment". 4 small adjustments in 2 years is a big one. they count on you being too busy to add it up', []],
  ['politics', 3, 'hotTake', 'contempt', 1, 'Ignatius', 'ignatius_was_there', 'the Granite bloc talks about "common sense" the way some people talk about horoscopes. it sounds nice and means nothing. ask them for one number', []],
  ['politics', 4, 'thread', 'fear', -1, 'Henrike', 'henrike_last_warning', 'they will not stop at the fees. first your bill, then your street, then your kids\' school. the Lantern bloc already decided what your town should look like and you were not invited. this is the last vote where your no still counts', []],
  ['politics', 4, 'rant', 'contempt', 1, 'Casper', 'casper_no_more_maybe', 'i do not want to hear "both blocs have a point" anymore. one bloc closed the clinics, the other wants them back. if you still vote Granite after that, i am not angry, i am just done seeing you as a neighbor', []],

  // ---------- climate (6) ----------
  ['climate', 1, 'tip', 'pride', 0, 'Signe', 'signe_cold_wash', 'washing at 30 instead of 60 for normal loads: clothes come out just as clean and my energy app says it cut the laundry part of my bill by more than half', []],
  ['climate', 2, 'tip', 'curiosity', 0, 'Rashid', 'rashid_repairs_it', 'before you replace a broken kettle, toaster or lamp, check if there is a repair cafe near you. ours in Alder Valley fixed my lamp for free in 15 minutes and taught me how', []],
  ['climate', 3, 'rant', 'anger', 1, 'Ottoline', 'ottoline_counts_floods', 'the river flooded the low road for the 3rd time in 4 years and the council is "monitoring". monitoring is what you do when you have decided to do nothing', []],
  ['climate', 3, 'hotTake', 'contempt', -1, 'Dorian', 'dorian_old_almanac', 'my grandfather\'s diary from 1974 has a heatwave, a flood and a "worst storm in memory" in the same year. weather is weather. the fear is new, not the rain', []],
  ['climate', 4, 'thread', 'fear', 1, 'Brielle', 'brielle_counts_down', 'i stopped making long-term plans. no pension, no 10-year anything. people call it dramatic. i call it reading the room. you can keep pretending the next decade looks like the last one. i will be the one who was not surprised', []],
  ['climate', 4, 'rant', 'contempt', -1, 'Thaddeus', 'thaddeus_unbothered', 'every "climate expert" on my feed flies more than i drive in a lifetime. they want you scared, guilty and paying. i refuse all three. i will keep my car, my heating and my peace. the ones panicking will be the ones selling you the cure', []],

  // ---------- distrust (6) ----------
  ['distrust', 1, 'tip', 'curiosity', 0, 'Mireille K.', 'mireille_reverse_search', 'saw a dramatic photo going around? save it and run a reverse image search. in about a third of cases i find it is years old or from another place entirely. 1 minute, no special tools', []],
  ['distrust', 2, 'tip', 'calm', 0, 'Fenwick', 'fenwick_slow_takes', 'when a claim makes you instantly angry, that is the moment to slow down. anger is a great feeling for sharing and a terrible one for checking', []],
  ['distrust', 3, 'rant', 'suspicion', 1, 'Agathe', 'agathe_notes_everything', 'the Alder Valley water report came out on a friday at 6pm, the week of the holidays. nobody hides good news on a friday evening. i am just saying', []],
  ['distrust', 3, 'hotTake', 'contempt', -1, 'Marek', 'marek_bored_of_theories', 'my uncle has "uncovered" 6 cover-ups this year. none of them survived a single phone call to the people involved. at some point it is not curiosity, it is entertainment', []],
  ['distrust', 4, 'thread', 'suspicion', 1, 'Lysandra', 'lysandra_keeps_receipts', 'i asked 3 offices the same simple question about the Alder Valley water tests. 3 different answers, same week. proof 1: the dates do not match. proof 2: the lab name changed. proof 3: nobody will say who chose it. calm faces, clean answers, empty files. you do the math', []],
  ['distrust', 4, 'rant', 'fear', 1, 'Ezekiel', 'ezekiel_eyes_open', 'the people who call this "paranoia" have never asked a question that someone did not want answered. i have. the silence afterwards is the loudest thing you will ever hear. stop asking permission to doubt', []],

  // ---------- gaming (6) ----------
  ['gaming', 1, 'story', 'joy', 0, 'Bryn', 'bryn_plays_slow', 'played Lantern Moths with my little brother tonight, a co-op puzzle game where you guide moths to light. he solved a level before me and has not stopped talking about it. perfect evening', []],
  ['gaming', 2, 'tip', 'warmth', 0, 'Kaito', 'kaito_good_teammate', 'one thing that makes you a better teammate instantly: say "nice" when someone does something good. it costs nothing and you will be surprised how much calmer the match gets', []],
  ['gaming', 3, 'rant', 'contempt', 0, 'Rufus', 'rufus_skill_issue', 'people asking for an "easy mode" in every game want the trophy without the work. some games are not for you and that is fine. stop asking them to be', []],
  ['gaming', 3, 'hotTake', 'anger', 0, 'Mae', 'mae_reads_the_lore', 'the new Starbridge expansion rewrote 8 years of lore to sell skins. the writers are gone, the shop is open. i am not "toxic", i am paying attention', []],
  ['gaming', 4, 'thread', 'contempt', 0, 'Grigor', 'grigor_old_guard', 'the "community manager" who called us entitled is still posting. every reply under his posts should remind him. no threats, just a reminder, forever. he chose the studio over us, so he can deal with all of us in his notifications', []],
  ['gaming', 4, 'rant', 'contempt', 0, 'Petal', 'petal_knows_the_list', 'everyone who defended the Starbridge update is on my list. not a public one, just mine. i will not play with them, trade with them, or let them in my guild. you picked a side the day you said "it is not that bad"', []],

  // ---------- music (6) ----------
  ['music', 1, 'tip', 'joy', 0, 'Celestine', 'celestine_radio_hour', 'tried "one album, no skipping" this week instead of shuffle. listened to a whole record start to finish on my commute. forgot how good the middle tracks are', []],
  ['music', 2, 'story', 'warmth', 0, 'Obi', 'obi_dad_playlist', 'made a playlist of my dad\'s old favorites for his birthday. he did not say much, just turned it up and tapped the steering wheel the whole drive. that was the thank you', []],
  ['music', 3, 'hotTake', 'contempt', 0, 'Ines D.', 'inesd_real_ears', 'if your favorite artist has 1 song you know and 40 you have never heard, they are not your favorite artist, they are your algorithm\'s', []],
  ['music', 3, 'rant', 'contempt', 0, 'Lowell', 'lowell_live_or_nothing', 'the Nova Kite tour sold out in 3 minutes and half the crowd will film the whole thing. you did not go to a concert, you went to record one', []],
  ['music', 4, 'rant', 'contempt', 0, 'Coralie', 'coralie_purist', 'if you like Velvet Harbor\'s new single you have no ears and i will not pretend otherwise. a whole fandom applauding a cash grab. sheep with headphones. i unfollowed everyone who shared it, i have more peace already', []],
  ['music', 4, 'thread', 'contempt', 0, 'Jarvis', 'jarvis_fandom_files', 'compiled every time the Nova Kite fandom swarmed someone for a mild opinion. 14 cases this year. they call themselves a family. families do not send 3,000 messages to a stranger who said "it is ok". you are not fans, you are a mob with a playlist', []],

  // ---------- news (6) ----------
  ['news', 1, 'info', 'curiosity', 0, 'Alder Valley Water', 'aldervalley_water', 'planned maintenance: water will be off on Birch Lane and Orchard Row tuesday 9am to 1pm. fill a jug the night before. tap water is safe as soon as it is back on', []],
  ['news', 2, 'info', 'curiosity', 0, 'Tern Bay Harbor', 'ternbay_harbor', 'the Tern Bay ferry runs a reduced timetable on the 12th and 13th for engine checks. departures every 90 minutes instead of 60. full timetable at the ticket office', []],
  ['news', 3, 'rant', 'fear', 1, 'Rowena', 'rowena_reads_notices', 'the ferry is "reduced" for engine checks again. 3 times this season. no one says what they found. when the people in charge only talk about timetables, the problem is not the timetable', []],
  ['news', 3, 'hotTake', 'anger', -1, 'Barnabas', 'barnabas_on_the_quay', 'the council spends more on "communication" than on fixing the ferry. i do not need a nicer notice, i need a boat that leaves on time', []],
  ['news', 4, 'thread', 'fear', 1, 'Odile M.', 'odile_heard_it_first', 'my cousin works at the Tern Bay depot. she says "do not take the ferry next week" and nothing more. that is all i know, and it is enough. if you have family on the island, call them tonight. i would rather be wrong and embarrassed than right and silent', []],
  ['news', 4, 'rant', 'fear', -1, 'Eamon', 'eamon_reads_between', 'the ferry, the water, the grid. 3 failures in 3 weeks and every one explained away separately. it is never "one thing". stock up, keep your car full and stop waiting for someone on a stage to say the word "crisis". they never will', []],

  // ---------- love (5) ----------
  ['love', 1, 'tip', 'warmth', 0, 'Nadia R.', 'nadiar_talks_boundaries', 'healthy relationship check: can you both say "not tonight" without the other one sulking? if yes, that is a good sign. if no, it is worth a calm conversation', []],
  ['love', 2, 'tip', 'warmth', 0, 'Bodhi', 'bodhi_own_timeline', 'there is no right age for a first relationship or a first kiss. people who tell you otherwise are describing their own life, not a rule', []],
  ['love', 3, 'hotTake', 'contempt', 1, 'Desmond', 'desmond_says_it_plain', 'if nobody has ever chased you, maybe it is not that people are shallow. maybe ask your friends what you are like to be around. most people never dare', []],
  ['love', 4, 'rant', 'shame', 1, 'Percival', 'percival_market_report', 'still single at your age and you think it is "bad luck"? luck does not last 10 years. people have already decided about you and they are too polite to say it. i am not polite. fix yourself or stop complaining', []],
  ['love', 4, 'rant', 'anger', -1, 'Josephine', 'josephine_off_the_clock', 'i deleted every person who ever asked "so when are you getting married?" no explanation. if my life is a schedule to you, you can watch it from the outside. i do not need a single one of them back', []],

  // ---------- faith (5) ----------
  ['faith', 1, 'tip', 'calm', 0, 'Elio M.', 'eliom_walk_and_breathe', 'walking meditation for skeptics: 10 minutes, count your steps to 10 and start again. when your mind drifts, start at 1. no beliefs needed, it just quiets the noise', []],
  ['faith', 2, 'story', 'calm', 0, 'Harriet', 'harriet_open_door', 'my neighbor invited me to her circle\'s soup evening. i do not share her beliefs and she knows it. nobody tried to convince me, we just ate and talked about our gardens. i will go again', []],
  ['faith', 3, 'hotTake', 'contempt', -1, 'Viggo', 'viggo_needs_proof', 'if your belief needs a weekly meeting to stay alive, maybe it is the meeting you believe in', []],
  ['faith', 4, 'thread', 'contempt', 1, 'Seraphina', 'seraphina_holds_the_line', 'we do not debate the ones who mock us anymore. they had their chance. our circle is closed and quiet and full, and theirs is loud and empty. when they come knocking at 3am because life broke them, we will open the door. but they will knock first', []],
  ['faith', 4, 'rant', 'contempt', -1, 'Anselm K.', 'anselmk_no_more_sermons', 'i have stopped being respectful about belief. respect is earned and they have had centuries. every verse in my messages gets blocked. every "i will pray for you" gets ignored. there is nothing to discuss with people who decided before asking', []],
];
