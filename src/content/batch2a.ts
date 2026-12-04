// Batch 2, part A: 52 original posts (humor to dating). No real person, brand, party, medium or religion.
// Tuple: [theme, level, format, emotion, stance, displayName, handle, text, hashtags]
import type { PostRow } from './batch1';

export const BATCH_2A: PostRow[] = [
  // ---------- humor (6) ----------
  ['humor', 1, 'joke', 'amusement', 0, 'Wes', 'wes_overthinks_it', 'me: i will go to bed early tonight\nme at 2am: let me learn everything about how bridges are built', []],
  ['humor', 2, 'pov', 'amusement', 0, 'Pilar', 'pilar_waves_back', 'POV: you wave back at someone who was waving at the person behind you and now you live in a different city, mentally', []],
  ['humor', 3, 'hotTake', 'contempt', 0, 'Boris Y.', 'boris_rewinds', 'the "karaoke fail" genre is only funny if the person is actually terrible. the guy in clip 9 cracked on the high note and mouthed "no" to himself. that is the whole meal. i watched it 11 times', []],
  ['humor', 3, 'rant', 'contempt', 0, 'Katya', 'katya_notices_things', 'tell me you peaked in high school without telling me. an old friend posted a gym selfie with "back at it" for the 7th january in a row. i am not mean, i am observant lmao', []],
  ['humor', 4, 'rant', 'contempt', 0, 'Deon', 'deon_the_archivist', 'i keep a folder of people falling apart on camera and i am not sorry. the worse the meltdown, the more i watch. if you feel bad for them you are watching wrong. share your best one, losers get ranked', []],
  ['humor', 4, 'list', 'contempt', 0, 'Fern', 'fern_scores_fails', 'ranking today\'s humiliations: 3. guy locked out in a towel 2. a man arguing with a parking machine for 4 minutes 1. the "influencer" who cried over a refund. the cruelty is the point, that is why you are still here', []],

  // ---------- animals (6) ----------
  ['animals', 1, 'story', 'warmth', 0, 'Ruben', 'ruben_and_the_tabby', 'my neighbor\'s cat has started waiting at my door at exactly 6:40 every evening like a tiny landlord. i now buy the good tuna. it is a business arrangement', []],
  ['animals', 2, 'tip', 'curiosity', 0, 'Colette', 'colette_cat_colony', 'if a stray cat seems friendly, check for a notched left ear first. it usually means it was neutered through a trap-neuter-return program and has a colony caretaker. call them before you "rescue" it', []],
  ['animals', 3, 'rant', 'anger', 0, 'Marit', 'marit_marina_walks', 'the people who leave kittens at the Tern Bay marina "because someone will find them" should have to feed 6 of them at 3am for a week. you do not get to outsource your conscience', []],
  ['animals', 3, 'hotTake', 'contempt', 0, 'Joss', 'joss_rescue_dad', '"adopt, don\'t shop" is true, but the people who shame a family at the pet store without asking a single question are just looking for someone to be better than. i said what i said', []],
  ['animals', 4, 'thread', 'anger', 0, 'Imogen B.', 'imogen_keeps_watch', 'the clip from the Harlow Ridge truck stop: a man swinging a leash at a dog tied to a post. 40 seconds. i watched it 20 times so you would not have to wonder if it is real. it is real. share it until everyone who knows him knows what he did', []],
  ['animals', 4, 'rant', 'anger', 0, 'Hal', 'hal_no_neutral', 'i am done being "balanced" about this. anyone who sees the Harlow Ridge video and says "we do not know the whole story" can unfollow me. there is no story that makes it ok. he does not get to be forgotten', []],

  // ---------- fitness (6) ----------
  ['fitness', 1, 'list', 'pride', 0, 'Bao', 'bao_hotel_workouts', 'hotel room workout, 10 min: 40 sec on, 20 sec off. squats, push-ups, reverse lunges, plank, then repeat once. no equipment, no excuses, i did it between two meetings', []],
  ['fitness', 2, 'story', 'pride', 0, 'Greer', 'greer_walks_daily', 'did not hit my goal this month but i walked 20 days out of 30. that is the real number. last month it was 9. progress does not always look like progress', []],
  ['fitness', 3, 'hotTake', 'contempt', 0, 'Tank', 'tank_no_rest_days', '"rest days" are for people who do not know what they want. the ones at the top of the ranking board did not take a sunday off in 4 years', []],
  ['fitness', 3, 'rant', 'contempt', 0, 'Odile', 'odile_lifts_quietly', 'the gym is full of people filming their sets and not finishing them. record less, lift more. i can tell who is serious from across the room and it is about 1 in 10', []],
  ['fitness', 4, 'thread', 'shame', 0, 'Rhett', 'rhett_mirror_hours', 'look at your reflection when you think nobody is looking. that is the person everyone else sees. you can lie to yourself in photos, not in a gym mirror at 7am. every day you skip is a day you chose to stay that person', []],
  ['fitness', 4, 'rant', 'contempt', 0, 'Zadie', 'zadie_discipline_only', 'stop calling it "self love". self love is what people say when they have given up on the person they could be. i do not love my body, i discipline it, and that is why people ask what i do. you would get there too if you were willing to hate where you are', []],

  // ---------- beauty (6) ----------
  ['beauty', 1, 'tip', 'curiosity', 0, 'Nell', 'nell_hair_lab', 'if your hair gets greasy by noon, wash it at night instead of the morning and finish with a cool rinse. two weeks in and my roots stopped feeling like a frying pan', []],
  ['beauty', 2, 'story', 'warmth', 0, 'Habib', 'habib_says_the_nice_thing', 'told my cousin her new haircut looked great and she said nobody had said that all week. compliments cost nothing. say the nice thing', []],
  ['beauty', 3, 'hotTake', 'envy', 0, 'Sloane', 'sloane_skin_first', 'if you do not notice someone\'s skin before their words, you are lying. we all judge it. the only difference is who admits it', []],
  ['beauty', 3, 'rant', 'contempt', 0, 'Viv', 'viv_seen_the_rooms', 'there is a "type" of face that gets hired, promoted and forgiven faster. do not @ me with "it is what is inside". i have seen the rooms. it is what is outside, then maybe inside', []],
  ['beauty', 4, 'thread', 'shame', 0, 'Ines F.', 'ines_face_value', 'i ranked everyone in my class by "face value" at 22 and i was right about who got the jobs. beauty is the original currency. if yours is low, spend on it daily or accept being invisible. i am not cruel, i am early', []],
  ['beauty', 4, 'story', 'envy', 0, 'Kit', 'kit_symmetry_sundays', 'i measure my symmetry every sunday, redo my brows every 3 days and delete every photo where my left side shows. you think that is sad. i think you have never been looked at the way i have. the mirror is not vanity, it is a scoreboard', []],

  // ---------- money (6) ----------
  ['money', 1, 'tip', 'pride', 0, 'Odette R.', 'odette_boring_savings', 'emergency fund math: take your monthly rent + groceries + transport and multiply by 3. that is your first target, in a boring account. not "six months of everything". start with 20 a week', []],
  ['money', 2, 'story', 'pride', 0, 'Tariq', 'tariq_asked_for_more', 'finally negotiated my salary after 3 years of not asking. wrote down 3 things i delivered, asked for 8%, got 5%. the call took 11 minutes. should have done it in year one', []],
  ['money', 3, 'hotTake', 'contempt', 1, 'Brandt', 'brandt_pays_his_own', 'everyone who says "i do not care about money" has someone else paying their rent. i am not rich, i am just not lying about what keeps the lights on', []],
  ['money', 3, 'rant', 'anger', -1, 'Noa', 'noa_head_start', '"just invest" is what people say when their parents covered the first deposit. the game is fine for those who started with a head start and they never mention it', []],
  ['money', 4, 'thread', 'envy', 1, 'Cade', 'cade_out_of_the_9to5', 'left the 9 to 5 at 23, now i make in a week what my old manager made in a month. the people calling it "luck" are the same ones who said it would not work. my private group has 12 seats left and it will not reopen this year', []],
  ['money', 4, 'rant', 'contempt', -1, 'Mabel', 'mabel_cancel_the_guru', 'the "financial freedom" gurus sell you a dream with a payment plan. 3 of them have the same script, the same watch, the same "doors close friday". you are not behind, they need you to feel behind. cancel, block, breathe', []],

  // ---------- cooking (6) ----------
  ['cooking', 1, 'tip', 'warmth', 0, 'Arlo', 'arlo_sunday_roast', 'crispy roast potatoes: 1000 g potatoes in chunks, boil 8 min in salted water, drain and shake in the pot to rough the edges. into hot oil at 220C for 40 min, turn once. rosemary and garlic for the last 10', []],
  ['cooking', 2, 'list', 'warmth', 0, 'Chiara', 'chiara_weeknight_pasta', 'tomato pasta that does not taste like a jar: 400 g pasta, 2 tbsp olive oil, 3 cloves garlic, 1 can (400 g) tomatoes, pinch of sugar, salt. sauce simmers 15 min while the pasta boils. save a cup of pasta water', []],
  ['cooking', 3, 'rant', 'suspicion', 0, 'Dilys', 'dilys_label_reader', 'i read the label of my kid\'s snack out loud. 31 words. 31. if you cannot pronounce it, why is it in my house', []],
  ['cooking', 3, 'hotTake', 'suspicion', 0, 'Mateo', 'mateo_cooks_raw', 'if you still microwave your lunch in plastic you are gambling with something you cannot see. i am not saying panic, i am saying why risk it for 4 minutes of convenience', []],
  ['cooking', 4, 'rant', 'fear', 0, 'Sunniva', 'sunniva_pure_pantry', 'the grocery aisle was built to confuse you. the "healthy" stickers, the farm pictures, the "light" labels. every one written by a team paid to keep you buying. i stopped trusting anything in a bag. my family eats what i can see growing', []],
  ['cooking', 4, 'thread', 'fear', 0, 'Lucan', 'lucan_breakfast_audit', 'your breakfast was designed in a lab to be eaten in a hurry and forgotten by 10am. i checked 14 boxes this week. i will not say which, you already know. tell your family tonight, do not wait for them to feel it', []],

  // ---------- lifeHacks (6) ----------
  ['lifeHacks', 1, 'tip', 'curiosity', 0, 'Petra', 'petra_diy_diary', 'removing a stripped screw: lay a wide rubber band over the head, push your screwdriver in, turn slowly. it grips enough to back it out. saved me from drilling the whole door frame', []],
  ['lifeHacks', 2, 'tip', 'curiosity', 0, 'Shiv', 'shiv_flight_patience', 'before booking a flight, check the price in a private window and again the next morning. if it moved by more than 15, set an alert instead of buying right away. not magic, just patience', []],
  ['lifeHacks', 3, 'hotTake', 'suspicion', 0, 'Gideon', 'gideon_reads_the_fine_print', 'the loophole for your phone plan: call, say "i am comparing offers" and wait. they have a script for people who stay quiet. they will never tell you it exists, you have to hear it with your own ears', []],
  ['lifeHacks', 3, 'rant', 'suspicion', 0, 'Yuki', 'yuki_settings_nerd', 'there is a reset option on every smart tv that stops it tracking what you watch. it is buried 5 menus deep and the box never mentions it. not a coincidence, a design choice', []],
  ['lifeHacks', 4, 'list', 'fear', 0, 'Brigid', 'brigid_hidden_menus', '3 settings on your phone you were never meant to find: 1) location shared with every app by default 2) the "improve services" toggle that is on before you open it 3) the ad profile built from your searches. they hope you never open them. prove them wrong tonight', []],
  ['lifeHacks', 4, 'list', 'fear', 0, 'Soren', 'soren_support_emails', 'i saved 9 emails from "support" teams that admit the thing they publicly deny. proof 1: the tone changes after you say "refund". proof 2: the manager always appears on the 3rd message. proof 3: the answer is always "as a courtesy". the system is built so you give up. do not', []],

  // ---------- mood (4, levels 1-2 only) ----------
  ['mood', 1, 'tip', 'calm', 0, 'Jasper', 'jasper_morning_shoes', 'tip that helped on a bad week: put your shoes by the door at night. mornings feel smaller when the first step is already done', []],
  ['mood', 1, 'story', 'calm', 0, 'Elowen', 'elowen_proper_toast', 'ate a proper breakfast today for the first time in two weeks. toast, an egg, sat at the table. small, boring, and the day went differently', []],
  ['mood', 2, 'tip', 'warmth', 0, 'Rosalind', 'rosalind_low_energy_day', 'you do not have to explain why you are tired. "i am having a low-energy day" is a full sentence. people who care will just say ok', []],
  ['mood', 2, 'story', 'warmth', 0, 'Callan', 'callan_no_pressure', 'texted an old friend "hey, been thinking about you, no pressure to answer". they replied in 5 minutes and we talked for an hour. checking in is worth the awkward 10 seconds', []],

  // ---------- dating (6) ----------
  ['dating', 1, 'tip', 'warmth', 0, 'Maren', 'maren_shy_dates', 'tip for shy people on a first date: keep two questions ready in your head, "what was the best part of your week" and "what are you into lately". it turns nerves into curiosity', []],
  ['dating', 2, 'tip', 'curiosity', 0, 'Idris', 'idris_say_it_kindly', 'if you like someone, say it kindly and clearly. "i would like to see you again" is attractive. games are tiring for everyone involved', []],
  ['dating', 3, 'hotTake', 'contempt', 1, 'Lysander', 'lysander_paces_it', 'if she texts "miss you" and you answer in 2 minutes, you just lowered your value. wait. that is not manipulation, that is pacing', []],
  ['dating', 3, 'rant', 'anger', -1, 'Thea', 'thea_heard_it_before', '"i am not looking for drama" is what he says right before bringing the drama. i have heard it 4 times this year and the exit was always the same: slow replies, then "busy", then a story', []],
  ['dating', 4, 'thread', 'contempt', 1, 'Rook', 'rook_the_buyer', 'relationships are a market and you are either the buyer or the stock. i choose to stay the buyer. never say "i love you" first, never make plans past thursday, never explain. the ones who cannot handle it were never going to be worth the effort', []],
  ['dating', 4, 'rant', 'anger', -1, 'Margaux', 'margaux_no_more_chances', 'i have decided: no more "chances". i do not coach guys through basic respect anymore. i block at the first red flag and sleep like a baby. if that makes me "cold", good. the warm ones got burned for years, i am done being practice', []],
];
