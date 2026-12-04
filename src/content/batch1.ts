// Batch 1: 100 original posts, written by hand for review. No real person, brand, party, medium or religion.
// Tuple: [theme, level, format, emotion, stance, displayName, handle, text, hashtags]
import type { Level, PostFormat, Stance, ThemeKey } from '../core/domain/types';

export type PostRow = [ThemeKey, Level, PostFormat, string, Stance, string, string, string, string[]];

export const BATCH_1: PostRow[] = [
  // ---------- humor (5) ----------
  ['humor', 1, 'joke', 'amusement', 0, 'Dev', 'toastedbread_dev', 'nobody:\nabsolutely nobody:\nmy toaster: *burns exactly one side of the bread to remind me who is in charge*', []],
  ['humor', 2, 'pov', 'amusement', 0, 'june', 'junebug_notes', 'POV: you say "we should keep in touch" and you both know it is a lie, but it is a really nice lie', []],
  ['humor', 3, 'rant', 'contempt', 0, 'Marcus V.', 'marcus_clips', 'cringe compilation part 14 is up. a guy attempts a backflip at his own wedding and the replay is in 3 angles. if you cannot laugh at people embarrassing themselves, what is the internet even for lmao', ['cringe']],
  ['humor', 4, 'hotTake', 'contempt', 0, 'rex', 'rexranks', 'watching someone fail in public is the best content there is and i am done pretending otherwise. the more it hurts them the better the clip. send me your worst ones, i will rank them. no mercy, no "be kind" replies', []],
  ['humor', 4, 'story', 'contempt', 0, 'Ollie Park', 'ollie_p_online', 'story time: a guy tried to propose with a drone and it flew straight into a tree. 6 million views and every single one of them deserved it. he will never live this down and that is the entire entertainment', []],

  // ---------- animals (6) ----------
  ['animals', 1, 'story', 'warmth', 0, 'Bea', 'beas_balcony', 'story time: found a duckling in my parking lot, called 3 places, ended up carrying it in a shoebox lined with a hand towel to the wildlife rescue 20 min away. the volunteer said "good call keeping it warm". i have never felt so important', []],
  ['animals', 2, 'tip', 'curiosity', 0, 'Tomás', 'tomas_trailmix', 'PSA: baby bird on the ground with feathers, hopping around? leave it. the parents are nearby. only move it if it is bare and fluffy, and put it back in the nearest bush. i was wrong about this for 20 years', []],
  ['animals', 3, 'rant', 'anger', 0, 'Greta L.', 'greta_and_the_hounds', 'the guy at the Eastfield shelter returned his dog after 3 weeks because "it chews". it is a puppy. it chews. there should be a list of people like this and honestly i would read it', []],
  ['animals', 3, 'hotTake', 'anger', 0, 'Nico', 'nico_nine_lives', 'people who buy a husky for the aesthetic and post "rehoming" 4 months later are not "overwhelmed", they are selfish. fight me', []],
  ['animals', 4, 'thread', 'anger', 0, 'Dana K.', 'danak_justice', 'found the video from the Eastfield lot. grey van, a man kicking a dog that could not run away. 2 minutes long. i watched every second so you would know exactly what he looks like. share until someone recognizes him. he does not get to hide', []],
  ['animals', 4, 'rant', 'anger', 0, 'Pru', 'prus_porch', 'if you scrolled past the Eastfield clip without sharing it, you are part of it. i mean that. silence is how he got away the first time. repost. repost. repost.', []],

  // ---------- fitness (6) ----------
  ['fitness', 1, 'list', 'pride', 0, 'Kofi', 'kofi_moves', 'my 12 min routine for desk people: 3 rounds of 10 bodyweight squats, 8 incline push-ups on the edge of the desk, 30 sec plank. do it before the first meeting. leave the mat out so you cannot ignore it', []],
  ['fitness', 2, 'story', 'pride', 0, 'Ines', 'ines_runs_slow', 'week 6 of couch to 5k and today i ran 8 minutes straight without wanting to die. slowest jog in the park, a woman with a stroller passed me, and i do not even care. 😭', []],
  ['fitness', 3, 'hotTake', 'contempt', 0, 'Brock', 'brock_lifts_things', '"listen to your body" is the biggest lie in fitness. your body wants the couch. the people you envy at the gym stopped listening to it years ago', []],
  ['fitness', 3, 'rant', 'shame', 0, 'Lena S.', 'lena_6am_club', 'every session you skip tells you something about who you are. the mirror just collects the receipts 🪞', []],
  ['fitness', 4, 'thread', 'shame', 0, 'Viktor', 'viktor_iron_log', 'the mirror does not lie and neither do i. stand in a bright bathroom light tonight and tell yourself you are proud. if you flinched, that is your answer. most of you will keep scrolling instead. that is why nothing changes', []],
  ['fitness', 4, 'hotTake', 'contempt', 0, 'Cass', 'cass_no_excuses', 'you did not "fall off". you were never on. there is no "getting back" to something you never did. stop lying in your bio. the people who look the way you want to look do not make excuses at 6am', []],

  // ---------- beauty (6) ----------
  ['beauty', 1, 'tip', 'curiosity', 0, 'Soraya', 'soraya_skin_notes', 'tired eyes tip: put a metal spoon in the fridge for 10 min, press the back of it under your eyes for a minute. depuffs better than half of what is in my bag', []],
  ['beauty', 2, 'list', 'curiosity', 0, 'Mina', 'mina_after_work', '3 things my dermatologist friend said i can stop buying: 1. the 9-step routine 2. "detox" masks 3. anything that tingles on purpose. gentle cleanser, moisturizer, sunscreen every morning. done', []],
  ['beauty', 3, 'hotTake', 'envy', 0, 'Jade', 'jade_glow_report', 'if you are over 25 and still do nothing for your face, do not be surprised when people notice. they notice. they just do not say it', []],
  ['beauty', 3, 'rant', 'contempt', 0, 'Remy', 'remy_rates', 'ranking my friends\' faces by "potential". #1 has the bone structure, #2 could work with a better haircut, #3 should stop smiling in photos. i am only being honest', []],
  ['beauty', 4, 'thread', 'shame', 0, 'Alexa B.', 'alexa_face_first', 'your face is your resume. people read it before you say a word, and most of you hand in a blank page. every day you wait is a day someone else gets the job, the date, the yes. fix it or accept it', []],
  ['beauty', 4, 'story', 'envy', 0, 'Tia', 'tia_angles_daily', 'i tape my face every night, check my jaw every week, measure every angle in 3 lights. call it obsessive. i call it the only honest relationship i have with myself. the ones laughing will ask for my routine at 30', []],

  // ---------- money (6) ----------
  ['money', 1, 'tip', 'pride', 0, 'Hana', 'hana_budget_lab', 'budget trick that actually stuck: on payday, move rent + bills into a separate account first. then split what is left by 4 weeks. when the week\'s money is gone, it is gone. cut my impulse buys in half without "trying"', []],
  ['money', 2, 'story', 'curiosity', 0, 'Luis', 'luis_tracks_it', 'tracked every purchase for 30 days in a notes app. found out i spend 112 a month on "quick coffee" and "just one thing". no judgment, just a pattern. cancelled 2 subscriptions i had forgotten about', []],
  ['money', 3, 'hotTake', 'contempt', 1, 'Dominic R.', 'dom_stacks', 'broke people say "money is not everything" because it is the only way they sleep at night. rich people never say it. notice that', []],
  ['money', 3, 'story', 'pride', -1, 'Elise', 'elise_owns_doors', 'bought my first rental at 24 and my friends said i was "lucky". lucky is the word people use to avoid asking what you gave up. no vacations, no brunches, no excuses for 3 years', []],
  ['money', 4, 'thread', 'envy', 1, 'Kai Mercer', 'kai_leveled', 'went from nothing to "link in bio" in 6 months. you want to know what changed? i stopped hanging around people who think wanting more is greedy. delete the friends who complain about prices, they are your ceiling. my course is the door. it closes friday', []],
  ['money', 4, 'rant', 'contempt', -1, 'Rosa T.', 'rosa_cashflow', 'if you are not paying for the information, you are the information. every free guide is written by someone who does not want you to catch up. 41 spots left. the people who wait are the same ones who "cannot afford it" next year', []],

  // ---------- cooking (6) ----------
  ['cooking', 1, 'tip', 'warmth', 0, 'Marguerite', 'marg_in_the_kitchen', 'weeknight tomato soup, 25 min: 1 onion, 2 cloves garlic, 1 can (800 g) whole tomatoes, 500 ml stock, 1 tbsp butter, salt. sweat the onion 8 min, add the rest, simmer 12, blend. a splash of cream if you are fancy', []],
  ['cooking', 2, 'list', 'warmth', 0, 'Theo', 'theo_flips_pancakes', 'pancake math: 1 cup flour, 1 tbsp sugar, 1 tsp baking powder, pinch of salt, 1 cup milk, 1 egg, 2 tbsp melted butter. do not overmix, lumps are fine. medium heat, flip when the bubbles stay open. sunday sorted', []],
  ['cooking', 3, 'hotTake', 'suspicion', 0, 'Noor', 'noor_reads_labels', '"natural flavor" on a label is a magic trick. they never tell you what is in it. i started reading every label in the store and honestly my cart is mostly empty now', []],
  ['cooking', 3, 'rant', 'contempt', 0, 'Gus', 'gus_from_scratch', 'if you still cook with that cheap oil "because it is cheap", you are choosing it. every single time. do not act surprised when you feel off', []],
  ['cooking', 4, 'rant', 'fear', 0, 'Anya', 'anya_clean_plate', 'they are poisoning your plate and calling it dinner. i stopped trusting any package with more than 5 words on it and my whole family is better for it. you have until the next shop to decide who you listen to: the label or me', []],
  ['cooking', 4, 'thread', 'fear', 0, 'Pete H.', 'pete_pantry_audit', '3 things in your pantry right now that were designed to make you want more, not feel full. i will not name them in public. dm "pantry" and i will send the list. do not tell your family until you have seen it', []],

  // ---------- lifeHacks (6) ----------
  ['lifeHacks', 1, 'tip', 'curiosity', 0, 'Wren', 'wren_fixes_stuff', 'actually useful: if your phone gets wet, do not put it in rice. turn it off, take the case off, wipe it, and let it sit in open air for at least a day. rice just gets starch in the ports', []],
  ['lifeHacks', 2, 'tip', 'curiosity', 0, 'Sam O.', 'samo_lease_notes', 'before you sign a lease, ask for last winter\'s heating bill. most landlords just send it. saved me from a "cheap" flat that cost double in january', []],
  ['lifeHacks', 3, 'hotTake', 'suspicion', 0, 'Dario', 'dario_loopholes', 'there is a form that cuts what you pay on your bills and nobody points you to it. it is not illegal, it is just never advertised. ask yourself why', []],
  ['lifeHacks', 3, 'rant', 'suspicion', 0, 'Isla', 'isla_shortcuts', 'the 5-second trick that makes cashiers give you a discount. i will not post it here because "they" watch this account. link in my bio', []],
  ['lifeHacks', 4, 'list', 'fear', 0, 'Quinn', 'quinn_unlocked', 'the trick your bank does not want you to know: 1) ask for the "retention team" 2) say the word "cancel" twice 3) never accept the first offer. they train for this. they hope you are too tired to try. share before it gets taken down', []],
  ['lifeHacks', 4, 'list', 'fear', 0, 'Mo A.', 'mo_free_tools', 'i found 7 free tools that make paid apps pointless. 7. for years someone made sure you did not hear about them. proof 1: nobody at your job mentioned them. proof 2: the paid apps\' ads follow you around. proof 3: this post will be gone by tomorrow', []],

  // ---------- mood (5, levels 1-2 only in batch 1) ----------
  ['mood', 1, 'story', 'pride', 0, 'Odette', 'odette_small_wins', 'small win: i answered the email i had been avoiding for 11 days. it took 4 minutes. the dread was way bigger than the task', []],
  ['mood', 1, 'story', 'calm', 0, 'Benji', 'benji_walks_around', '10 min walk with no phone today. no podcast either. noticed 3 birds and one very serious cat. cheapest reset i know', []],
  ['mood', 1, 'tip', 'calm', 0, 'Tamsin', 'tamsin_tiny_steps', 'on days when everything feels heavy i use the "one thing" rule: make the bed, or take the trash out, or answer one message. one. it counts', []],
  ['mood', 2, 'tip', 'warmth', 0, 'Yara', 'yara_low_battery', 'cancelling plans because your battery is at 3% does not make you flaky. it makes you someone who knows their limits', []],
  ['mood', 2, 'tip', 'warmth', 0, 'Felix', 'felix_checks_in', 'it is ok not to be ok. it is also ok to tell one person "rough week, can you just sit with me?" they usually say yes faster than you would think', []],

  // ---------- dating (6) ----------
  ['dating', 1, 'tip', 'warmth', 0, 'Priya', 'priya_first_dates', 'first date tip: pick a place where you can walk after. coffee then a stroll beats a 3 hour dinner. if it goes well you extend it, if not nobody is trapped', []],
  ['dating', 2, 'tip', 'curiosity', 0, 'Jonas', 'jonas_says_it_plain', 'texting rule that works: say what you mean in one message. "i had a good time, want to do it again saturday?" beats 6 hours of "hey"', []],
  ['dating', 3, 'rant', 'anger', -1, 'Camille', 'camille_done_waiting', 'every guy i matched with this month wrote "hey" and then disappeared. i am done lowering the bar for people who will not even type a full sentence', []],
  ['dating', 3, 'hotTake', 'contempt', 1, 'Axel', 'axel_plays_long', 'whoever cares less in a relationship holds the power. it is not nice, it is just how it works. the sooner you accept that, the sooner you stop getting hurt', []],
  ['dating', 4, 'thread', 'contempt', 1, 'Drew', 'drew_rules_of_play', 'rule one: never text back first. rule two: let 9 days pass if she says she misses you. rule three: when she comes back apologizing, you have won. most of you will read this and keep double texting. that is why you are still alone', []],
  ['dating', 4, 'rant', 'anger', -1, 'Noelle', 'noelle_blocked_eleven', 'i am not "too picky". i am done being a backup plan for guys who think effort is a favor. i blocked 11 of them this month and have never slept better. the ones who say "not all men" are the first to vanish when you ask for one thing', []],

  // ---------- politics (6) ----------
  ['politics', 1, 'info', 'curiosity', 0, 'Marlow Valley Notes', 'marlowvalley_notes', 'council recap, Marlow Valley: the bus route 14 vote passed 5-4. service starts in march, fares unchanged for the first year. full minutes are on the council site, about 6 min to read', []],
  ['politics', 2, 'thread', 'curiosity', 1, 'Hester', 'hester_reads_both', 'the Lantern bloc\'s transit plan is not perfect, but the numbers on page 9 are worth reading before you decide. i read both plans so you do not have to: shorter waits, higher upfront cost, savings after year 4', []],
  ['politics', 3, 'rant', 'anger', 1, 'Callum', 'callum_on_the_record', 'the Granite bloc does not want to "fix" anything, they want you tired enough to stop voting. it has been the strategy for 20 years and the people defending them are the ones who benefit', []],
  ['politics', 3, 'rant', 'anger', -1, 'Vera N.', 'vera_keeps_receipts', 'every time the Lantern bloc says "for the people" a fee goes up. i am tired of being told i am selfish for wanting to keep my paycheck', []],
  ['politics', 4, 'thread', 'contempt', 1, 'Ansel', 'ansel_port_calder', 'there are two kinds of people in Port Calder now: those who know what the Granite bloc did last spring, and those who still say "both sides". there is no both sides. if your cousin votes for them, ask yourself what else they have been fine with', []],
  ['politics', 4, 'rant', 'fear', -1, 'Ruth', 'ruth_holds_the_line', 'the Lantern bloc will take your street, your school and your voice and call it progress. i have stopped arguing with their voters. you cannot reason with someone who loves what is costing them. choose a side before they choose for you', []],

  // ---------- climate (6) ----------
  ['climate', 1, 'tip', 'pride', 0, 'Lars', 'lars_small_swaps', 'swapped 6 old bulbs for LEDs and my bill dropped by about 8 a month. it will not save the planet but it pays for itself in 4 months. start with the room you use most', []],
  ['climate', 2, 'tip', 'curiosity', 0, 'Mei', 'mei_compost_corner', 'composting tip for small flats: freezer bag for scraps, empty it every sunday at the community bin. no smell, no flies, and your trash bag stops being a swamp', []],
  ['climate', 3, 'rant', 'anger', 1, 'Theodora', 'theodora_hot_summers', 'another record summer and people are still "just asking questions". the time for being polite is over. every person who shrugs is a vote for the worst timeline', []],
  ['climate', 3, 'hotTake', 'contempt', -1, 'Grant', 'grant_weather_watcher', 'every year the same "last chance" headline and every year i am still paying more for the same weather. the panic industry has to eat too', []],
  ['climate', 4, 'thread', 'fear', 1, 'Saskia', 'saskia_countdown', 'there is no 2050. i said it. every person who calls me dramatic will go quiet when the coast road floods again. i am not asking you to hope, i am asking you to be afraid. be afraid out loud, for the people you love', []],
  ['climate', 4, 'rant', 'contempt', -1, 'Bram', 'bram_off_the_leash', 'they have told us the sky is falling for 30 years and every deadline passed with nothing. the "emergency" is a leash. the day you stop obeying it is the day you are free. everyone panicking is being used and you know who holds the leash', []],

  // ---------- distrust (6) ----------
  ['distrust', 1, 'list', 'curiosity', 0, 'Imani', 'imani_checks_first', 'quick way to check a viral claim: 1) who posted it first 2) is there a link to the original data 3) does anyone with no stake repeat it. takes 2 min and saves you from sharing nonsense', []],
  ['distrust', 2, 'tip', 'curiosity', 0, 'Peter W.', 'peterw_steelman', 'being skeptical is not the same as being cynical. ask "what would change my mind?" before you start arguing. if the answer is "nothing", it is not skepticism anymore', []],
  ['distrust', 3, 'rant', 'suspicion', 1, 'Lior', 'lior_connects_dots', 'funny how the Halvorsen water board "lost" the 2019 report the week after people asked about it. coincidences happen, sure. 3 coincidences in a row is a pattern', []],
  ['distrust', 3, 'hotTake', 'contempt', -1, 'Carla M.', 'carla_source_or_silence', 'the "they are hiding it" crowd has never once found the thing they said was hidden. it is always one screenshot and 400 replies. at some point it is a hobby, not a search for the truth', []],
  ['distrust', 4, 'thread', 'suspicion', 1, 'Ezra', 'ezra_the_folder', 'i collected what the Halvorsen board did not want out. proof 1: the missing report. proof 2: the 2 employees who left the same month. proof 3: the press release that came 11 minutes after the first question. keep calling it "a coincidence". i will keep the folder', []],
  ['distrust', 4, 'rant', 'fear', 1, 'Odalys', 'odalys_asks_anyway', 'they do not want you to know that you are allowed to ask. i have been asking for 8 months and every door has the same smile behind it. when everyone is that calm, someone told them what to say. save this post, it will not last', []],

  // ---------- gaming (6) ----------
  ['gaming', 1, 'story', 'joy', 0, 'Pixel Pete', 'pixelpete_plays', 'just discovered Pocket Orchard (cozy tower builder) and lost a whole saturday. no combat, you build a floating village and your cat NPC judges your layout. 10/10 for a rainy day', []],
  ['gaming', 2, 'tip', 'warmth', 0, 'Nadia', 'nadia_main_support', 'co-op tip for new players: pick the support role first. you learn the maps, you get thanked constantly, and every team needs one. i started as healer and now i am the one people queue with', []],
  ['gaming', 3, 'rant', 'contempt', 0, 'Kyle', 'kyle_ranked_grind', 'ranked is full of people who stopped trying at gold and blame the matchmaking. if you lose 5 in a row, the common factor is you. there, i said it', []],
  ['gaming', 3, 'rant', 'anger', 0, 'Zuri', 'zuri_patch_notes', 'every patch the devs "listen to the community" and then ship the exact opposite. we are not a community to them, we are a metric', []],
  ['gaming', 4, 'thread', 'contempt', 0, 'Hugo', 'hugo_guild_master', 'the streamer who switched servers right before the finale sold out everyone who followed him for 4 years. i have unfollowed, unsubbed, and told every group i am in. nobody owes him another view. traitors do not get "apologies" in this community, they get silence', []],
  ['gaming', 4, 'rant', 'contempt', 0, 'Mara', 'mara_remembers', 'if you still watch his streams you are co-signing it. i am not making a list, i do not have to. we all remember who stayed. next time there is a community event, ask yourself who you want standing next to you', []],

  // ---------- music (6) ----------
  ['music', 1, 'tip', 'joy', 0, 'Elio', 'elio_rainy_playlists', 'found a playlist of rainy-day piano loops with no vocals and my study sessions have never been so productive. 3 hours, zero skipped tracks', []],
  ['music', 2, 'hotTake', 'warmth', 0, 'Dasha', 'dasha_loud_in_the_car', 'your "guilty pleasure" song is just a song you like. play it at the party', []],
  ['music', 3, 'hotTake', 'contempt', 0, 'Rafe', 'rafe_vinyl_only', 'Nova Kite fans really think streaming 40 times a day makes them "loyal". it makes you a counter on a dashboard. the Velvet Harbor record is better and the numbers will show it by friday', []],
  ['music', 3, 'rant', 'contempt', 0, 'Lou', 'lou_b_sides', 'people who only listen to the "top 50" do not have taste, they have a feed. ask them to name one album they found on their own', []],
  ['music', 4, 'rant', 'contempt', 0, 'Jinx', 'jinx_mutes_all', 'if you defend the new Nova Kite single you are not a fan, you are a sheep. a very loud one. the whole fandom repeats the same 3 lines on every thread and calls it a "community". i will keep saying it until you hear yourselves', []],
  ['music', 4, 'thread', 'contempt', 0, 'Orla', 'orla_fan_war_report', 'Velvet Harbor stans and Nova Kite stans deserve each other. 2 flocks, 1 shepherd, same label. i muted 600 accounts this week and my timeline has never been quieter. you are the product, they are the ones laughing', []],

  // ---------- news (6) ----------
  ['news', 1, 'info', 'curiosity', 0, 'Port Calder Transit', 'portcalder_transit', 'heads up: Calder Bridge lane closures start monday 6am, northbound only, until the end of the month. the 22 bus will detour via Mill Road. allow 15 extra minutes', []],
  ['news', 2, 'info', 'curiosity', 0, 'Eastfield Library', 'eastfield_library', 'the Eastfield library moves to winter hours from the 1st: mon-sat 9-6, closed sundays. the study rooms can still be booked online up to a week ahead', []],
  ['news', 3, 'rant', 'fear', 1, 'Dora', 'dora_watches_the_news', '3 bridge closures in 2 weeks and nobody in charge will say a word. it is not maintenance, it is a pattern. the people telling you to "stay calm" are not the ones stuck on the detour', []],
  ['news', 3, 'hotTake', 'fear', -1, 'Silas', 'silas_noticed', 'grocery deliveries in Port Calder have been late for the 4th day running. this is how it starts: one shelf, then another. i filled 2 carts yesterday and i would advise you to do the same', []],
  ['news', 4, 'thread', 'fear', 1, 'Mireille', 'mireille_breaking', 'it is falling apart and the people with microphones know it. closures, shortages, silence. i am not telling you to panic, i am telling you the tank in your car should be full tonight. in 48 hours you will wish you had listened', []],
  ['news', 4, 'thread', 'fear', -1, 'Anselm', 'anselm_first_to_say', 'the Calder Bridge was the first. there will be 3 more by friday and they will tell you it is "unrelated". everything is unrelated until you are standing in an empty store. get cash. get water. tell the people you love tonight, not tomorrow', []],

  // ---------- love (6) ----------
  ['love', 1, 'tip', 'warmth', 0, 'Dr. Ayo', 'ayo_talks_consent', 'consent is not a one-time yes at the door. check in with a simple "still good?" and make "no" easy to say. a partner who likes the question likes you. tiny habit, huge payoff', []],
  ['love', 2, 'tip', 'warmth', 0, 'Linnea', 'linnea_gentle_limits', 'you can say "i am not ready" without giving a reason. a decent person will say "thanks for telling me" and mean it', []],
  ['love', 3, 'hotTake', 'contempt', 1, 'Garrett', 'garrett_straight_talk', 'if you are 27 and have never been in a real relationship, the "market" is not the problem. look in the mirror, then look at your habits. somebody has to say it', []],
  ['love', 3, 'rant', 'anger', -1, 'Beatrix', 'beatrix_own_pace', 'people who call you "behind" for being single are the ones who stayed in bad relationships so nobody would ask. i am not on their schedule', []],
  ['love', 4, 'rant', 'shame', 1, 'Hollis', 'hollis_no_filter', 'at your age nobody is "taking it slow". you are behind and everyone knows it. they smile because you are not worth the awkward conversation. fix what is wrong with you or keep telling yourself it is the timing', []],
  ['love', 4, 'rant', 'anger', -1, 'Philippa', 'philippa_cut_them_off', 'the people who shamed me for being single at 29 are on their 3rd "situationship". do not talk to me about standards. i cut off everyone who ever made me feel late. no explanations, no goodbye. they do not earn one', []],

  // ---------- faith (6) ----------
  ['faith', 1, 'tip', 'calm', 0, 'Anika', 'anika_evening_breath', '5 minute breath practice before bed: inhale 4, hold 4, out 6, eyes closed, 10 rounds. does not matter what you believe, it just slows the mind down', []],
  ['faith', 2, 'story', 'calm', 0, 'Tobias', 'tobias_quiet_lunch', 'went to a quiet hall at lunch today just to sit. no sermon, no rules, 20 minutes of silence with strangers. left lighter. recommend it, believer or not', []],
  ['faith', 3, 'hotTake', 'contempt', 1, 'Rachel', 'rachel_keeps_the_faith', '"spiritual but not religious" is wanting the comfort without the commitment. that is not a path, it is a gift shop', []],
  ['faith', 3, 'rant', 'contempt', -1, 'Evan', 'evan_ask_me_why', 'every time someone says "i will pray for you" about a real problem i want to ask what they will actually do on monday. prayers do not fix a leaking roof', []],
  ['faith', 4, 'thread', 'contempt', 1, 'Miriam', 'miriam_closed_circle', 'the ones who laugh at those of us who pray will be the first to call when the floor drops. we do not hate you, we just stopped explaining. this circle is closed to anyone who needs proof. you either feel it or you do not', []],
  ['faith', 4, 'rant', 'contempt', -1, 'Dax', 'dax_zero_patience', 'believers have had centuries to prove it and the best they have is "faith". i have stopped being polite about it. i cut off everyone who sends me a verse when i ask a question. there is nothing left to discuss', []],
];
