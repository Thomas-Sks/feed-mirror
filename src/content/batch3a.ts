// Batch 3, part A: 50 original posts (humor to lifeHacks, plus dating). Invented people and places only.
import type { PostRow } from './batch1';

export const BATCH_3A: PostRow[] = [
  // ---------- humor (6) ----------
  ['humor', 1, 'joke', 'amusement', 0, 'Ottilie', 'ottilie_types_slowly', 'my grandma signs every text "love, grandma" like i might think it is a different grandma. 10/10 security protocol', []],
  ['humor', 2, 'list', 'amusement', 0, 'Sefa', 'sefa_adulting_badly', 'things i say at the doctor: 1. "i drink enough water" 2. "i sleep fine" 3. "no it is not usually like this". things that are true: none of them', []],
  ['humor', 3, 'hotTake', 'contempt', 0, 'Rollo', 'rollo_rates_dates', 'the "rate my outfit" posts where everyone says "slay" are ruining a generation. i said it looked like a sofa cover and got 400 replies. somebody has to keep the standards up lmao', []],
  ['humor', 3, 'story', 'contempt', 0, 'Juno P.', 'junop_screenshots', 'a guy in my building posted a 9 paragraph review of a sandwich. i screenshotted every paragraph and sent it to the group chat. he will never know he is our entertainment for the week', []],
  ['humor', 4, 'rant', 'contempt', 0, 'Vance', 'vance_ratio_king', 'if someone posts something earnest i will quote it with "who asked" every single time. sincerity is cringe and i have made it my job to remind them. 30k followers agree. the softer they are, the louder i laugh', []],
  ['humor', 4, 'thread', 'contempt', 0, 'Pim', 'pim_public_record', 'thread of the worst first dances at Calder weddings this year. the couple in #4 practiced for 3 months and it still looks like a fire drill. tag them. they need to see how the rest of us see them', []],

  // ---------- animals (6) ----------
  ['animals', 1, 'story', 'warmth', 0, 'Leif', 'leif_and_biscuit', 'took my old dog to the beach for the first time in 2 years. he did not run, he just lay in the wet sand with his eyes closed for 20 minutes. best day of his month and maybe mine', []],
  ['animals', 2, 'tip', 'curiosity', 0, 'Anouk V.', 'anouk_vet_nurse', 'vet nurse PSA: grapes and raisins are toxic for dogs, even a few. so is xylitol, a sweetener in some gum and peanut butters. check the label before you share your snack', []],
  ['animals', 3, 'rant', 'anger', 0, 'Brannagh', 'brannagh_park_patrol', 'the person who walks 3 dogs off leash past the playground at Alder Park every morning knows exactly what they are doing. i have asked twice. next time i am filming', []],
  ['animals', 3, 'hotTake', 'contempt', 0, 'Tycho', 'tycho_no_puppy_photos', 'if you buy a puppy for the photos and keep it in a crate 10 hours a day, you do not love animals, you love content. there, someone said it', []],
  ['animals', 4, 'thread', 'anger', 0, 'Wilma O.', 'wilma_finds_out', 'someone at the Alder Park lot left a cat in a box by the bins in the rain. the camera on the corner shop caught a blue hatchback at 6:12. i have the partial plate. share this until the owner of that car cannot walk down the street without being recognized', []],
  ['animals', 4, 'rant', 'anger', 0, 'Corwin', 'corwin_no_mercy', 'people keep telling me to "let the authorities handle it". the authorities did nothing last time. the only thing that works is everyone knowing who he is. i am done being polite about cruelty', []],

  // ---------- fitness (6) ----------
  ['fitness', 1, 'tip', 'pride', 0, 'Marisol', 'marisol_stretches', 'if you sit all day, try this every hour: stand up, roll your shoulders back 10 times, then reach for the ceiling for 20 seconds. my neck stopped hurting by week 2', []],
  ['fitness', 2, 'story', 'pride', 0, 'Kenji', 'kenji_first_pullup', 'did my first full pull-up today at 34. took 4 months of hanging from the bar and negative reps. nobody at the gym clapped, i clapped for myself in the car', []],
  ['fitness', 3, 'hotTake', 'contempt', 0, 'Brutus', 'brutus_early_alarm', 'if you need "motivation" to train you will never be consistent. motivation is for amateurs. the alarm goes off, you go. feelings are not invited', []],
  ['fitness', 3, 'rant', 'shame', 0, 'Celine', 'celine_before_after', 'everyone loves a "before" photo until it is theirs. i keep mine on my lock screen. every time i want to skip, i look at who i was', []],
  ['fitness', 4, 'thread', 'shame', 0, 'Dragan', 'dragan_no_days_off', 'i do not care that you are tired. tired is a story you tell so you can stay soft. every rep you skip is a vote for the version of you that nobody respects, not even you. 5am tomorrow. or stay exactly as you are', []],
  ['fitness', 4, 'rant', 'contempt', 0, 'Paloma', 'paloma_sharper_every_day', 'stop posting "progress not perfection". that is a slogan for people who settled. the ones i train with chase perfect and hate every flaw they find. that hate is fuel. you call it unhealthy because you never had the nerve', []],

  // ---------- beauty (6) ----------
  ['beauty', 1, 'tip', 'curiosity', 0, 'Ines Q.', 'inesq_brow_basics', 'brow tip from a makeup artist friend: brush them up first, then fill only the gaps with short strokes in a shade lighter than your hair. instantly looks less drawn on', []],
  ['beauty', 2, 'hotTake', 'warmth', 0, 'Bettany', 'bettany_no_filter_friday', 'posted a photo without a filter for the first time in a year and the comments were kinder than my own head. try it once, your face is not the problem you think it is', []],
  ['beauty', 3, 'rant', 'envy', 0, 'Seraphine', 'seraphine_good_light', 'notice how the "natural beauty" girls always have perfect lighting and a ring light in the reflection of their eyes. nobody is natural. some people just lie better', []],
  ['beauty', 3, 'hotTake', 'contempt', 0, 'Roman', 'roman_honest_eye', 'people who say "everyone is beautiful" have never sat on a hiring panel. looks open doors. i am not cruel, i just do not pretend the doors are equal', []],
  ['beauty', 4, 'thread', 'shame', 0, 'Delphine', 'delphine_face_audit', 'i audit my face every morning: pores, symmetry, under-eyes, jawline, a score out of 10. if it is under 7 i do not leave the house. you call it harsh. i call it knowing where i stand. most of you are a 5 pretending to be fine', []],
  ['beauty', 4, 'story', 'envy', 0, 'Mirela', 'mirela_never_off', 'my best friend got prettier this year and i will be honest: i stopped inviting her to group photos. next to her i look like a draft. beauty is a competition and i refuse to come second in my own pictures', []],

  // ---------- money (6) ----------
  ['money', 1, 'tip', 'pride', 0, 'Abel', 'abel_grocery_list', 'grocery trick that saves me about 25 a week: write the list from what is already in the fridge first, eat before you go, and never shop with a basket you do not need. the trolley is a trap', []],
  ['money', 2, 'tip', 'curiosity', 0, 'Rania', 'rania_subscription_day', 'once a month i do "subscription day": open the bank app, search every recurring payment, cancel one i did not use. 6 months in i am saving 38 a month on things i forgot existed', []],
  ['money', 3, 'hotTake', 'contempt', 1, 'Sterling', 'sterling_up_at_five', 'people who complain about rent while ordering takeout 4 nights a week are not victims of the economy, they are victims of their own app history', []],
  ['money', 3, 'rant', 'anger', -1, 'Hedda', 'hedda_two_jobs', 'i work 2 jobs and a podcast host who inherited a flat told me to "stop buying coffee". i do not buy coffee. i buy bus tickets. please be quiet', []],
  ['money', 4, 'thread', 'envy', 1, 'Lux', 'lux_fast_lane', 'i made 4 figures while you were asleep. not luck, a system. the people mocking it in my replies will still be "budgeting" in 10 years. my method is in the link, and the price doubles at midnight because i only want serious people', []],
  ['money', 4, 'rant', 'contempt', -1, 'Augustin', 'augustin_calls_it', 'the hustle accounts are the same 5 men selling the same dream to tired people for 199. their only real income is you. every "student success story" is a script. stop paying to be told you are lazy', []],

  // ---------- cooking (6) ----------
  ['cooking', 1, 'tip', 'warmth', 0, 'Paz', 'paz_cooks_rice', 'perfect rice, no cooker: 1 cup rice rinsed until the water runs clear, 1.5 cups water, pinch of salt. boil, then lowest heat with the lid on for 12 min. off the heat 10 min, do not peek. fluff', []],
  ['cooking', 2, 'list', 'warmth', 0, 'Joaquin', 'joaquin_one_pan', 'one-pan chickpea dinner, 20 min: 1 can chickpeas drained, 1 onion, 2 cloves garlic, 1 tsp cumin, 1 can (400 g) tomatoes, a handful of spinach. onion 6 min, spices 1 min, rest 12 min. squeeze of lemon', []],
  ['cooking', 3, 'rant', 'suspicion', 0, 'Elfrida', 'elfrida_reads_twice', 'ever notice the "family size" box costs more per gram than the small one? i checked 6 brands. that is not an accident, someone was paid to design it', []],
  ['cooking', 3, 'hotTake', 'contempt', 0, 'Bastian', 'bastian_from_scratch', 'if you feed your kids out of a packet every night you have decided convenience matters more than them. i know it is harsh. it is also true', []],
  ['cooking', 4, 'thread', 'fear', 0, 'Ondine', 'ondine_kitchen_truth', 'i threw out everything in my kitchen with a barcode. everything. my sister said i had lost it. 3 weeks later her kids are tired all the time and mine are not. i am not saying it is connected. i am saying i am not the one who has to wonder', []],
  ['cooking', 4, 'rant', 'fear', 0, 'Gwyn', 'gwyn_warns_once', 'they test what makes you crave it, not what keeps you well. every shelf you walk past was arranged by someone who studied you. i will say it once: cook from raw or accept that someone else decides what your family becomes', []],

  // ---------- lifeHacks (6) ----------
  ['lifeHacks', 1, 'tip', 'curiosity', 0, 'Nils', 'nils_sticky_drawers', 'sticky wooden drawer? rub a dry bar of soap or a candle along the runners. 30 seconds, no tools, it slides like new', []],
  ['lifeHacks', 2, 'tip', 'curiosity', 0, 'Ayesha', 'ayesha_reads_receipts', 'when a parcel arrives damaged, take photos before you open it fully, including the label. most companies refund faster with photos than with a long email. saved me twice this month', []],
  ['lifeHacks', 3, 'hotTake', 'suspicion', 0, 'Crispin', 'crispin_knows_a_guy', 'there is a code you can say at any electronics store that gets you the floor model price. the staff are told never to mention it. i will drop it in the replies if this gets enough shares', []],
  ['lifeHacks', 3, 'rant', 'suspicion', 0, 'Tove', 'tove_fine_print', 'your energy contract has a clause that lets them raise the price after 3 months. it is on page 7, in grey, in 8 point font. nobody designs a page like that by accident', []],
  ['lifeHacks', 4, 'list', 'fear', 0, 'Lorcan', 'lorcan_opt_out', '4 things your bank does that you agreed to without knowing: 1) sells your spending categories 2) scores you every night 3) flags you for "unusual" behavior 4) keeps it forever. i opted out of all 4. they made it as hard as possible. that tells you everything', []],
  ['lifeHacks', 4, 'thread', 'fear', 0, 'Wanda', 'wanda_inbox_proof', 'i compared the "final price" emails i got with my neighbor\'s. same product, same day, 14 more for me. proof 1: my postcode. proof 2: my phone model. proof 3: i had looked twice. you are not shopping, you are being priced. clear everything tonight', []],

  // ---------- dating (2) ----------
  ['dating', 2, 'tip', 'warmth', 0, 'Clem', 'clem_kind_no', 'how to turn down a second date kindly: "i had a nice time but i did not feel a spark, wishing you the best". clear, short, no ghosting. people remember how you made them feel', []],
  ['dating', 4, 'thread', 'contempt', 1, 'Thorne', 'thorne_frame_control', 'frame control in 3 steps: 1. never ask, tell. 2. never explain why you are late. 3. if she pulls away, pull away harder. women respect a man who does not need them. if this offends you, it was written for you', []],
];
