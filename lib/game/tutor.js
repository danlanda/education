/* 🎙️ המורה לאנגלית – נתונים ועזרים (בלי ממשק).
   המורה עצמה היא סוכנת קולית ב־ElevenLabs. כאן מכינים לה את מה שהיא צריכה לדעת על הילד:
   שם באנגלית, רמה, נושא השיעור, מילים שהוא כבר תרגל, ומה היה בשיעור הקודם. */
import { WORDS, enState } from './english.js';

/* 📚 מסלול השיעורים. כל שיעור: [נושא באנגלית (לסוכנת), שם בעברית (לילד), אימוג'י, מטרת השיעור (לסוכנת), מילים לשיעור].
   אחרי כל 5 שיעורים – שיעור חזרה ומשחק. כשנגמר המסלול – מתחילים סבב שני עם אותם נושאים, ברמה גבוהה יותר. */
export const GUR_LESSONS = [
  ['introducing myself', 'נָעִים מְאוֹד', '👋', 'Answer in full sentences: "My name is...", "I am ... years old", "I like ...". Ask Diana questions back: "What is your name?", "How old are you?"', 'name, years old, favorite, I like, nice to meet you'],
  ['my family', 'הַמִּשְׁפָּחָה שֶׁלִּי', '👨‍👩‍👦', 'Talk about family with "I have a brother/sister", "He is ... / She is ...", "His name is...". Use he/she correctly.', 'brother, sister, mother, father, grandma, grandpa, older, younger'],
  ['my day', 'הַיּוֹם שֶׁלִּי', '⏰', 'Describe a daily routine in present simple: "I wake up at 7", "I eat breakfast", "I go to school". Practice telling the time.', 'wake up, breakfast, lunch, dinner, go to sleep, o\'clock, morning, evening'],
  ['at the restaurant (role play)', 'בַּמִּסְעָדָה', '🍔', 'Role play: Diana is the waiter, he is the customer. Use "Can I have ..., please?", "I would like ...", "How much is it?", "Thank you".', 'menu, waiter, order, drink, hungry, thirsty, please, bill'],
  ['animals and what they can do', 'מָה חַיּוֹת יוֹדְעוֹת', '🦁', 'Describe animals: "It has ...", "It can ... / It can\'t ...", "It lives in ...". Play a guessing game with descriptions.', 'wings, tail, fur, can fly, can swim, jungle, desert, ocean'],
  ['review and game', 'חֲזָרָה וּמִשְׂחָק', '🎲', 'Review the words and sentence patterns from earlier lessons with a fun game: 20 questions, "I spy", or "guess who".', ''],
  ['hobbies and free time', 'תַּחְבִּיבִים', '🎮', 'Talk about free time with "I like playing ...", "I love ...ing", "I don\'t like ...". Ask "What do you like doing after school?"', 'hobby, playing, drawing, reading, swimming, video games, music, free time'],
  ['sports', 'סְפּוֹרְט', '⚽', 'Use "Can you ...? Yes, I can / No, I can\'t", talk about football and other sports, favorite teams and players.', 'team, player, goal, score, win, lose, kick, throw'],
  ['last weekend (past tense)', 'מָה עָשִׂיתִי בְּסוֹף הַשָּׁבוּעַ', '📅', 'Practice the past tense: "I went to ...", "I played ...", "I ate ...", "It was fun". Ask "What did you do on Saturday?"', 'went, played, ate, saw, was, yesterday, last week, weekend'],
  ['weather and clothes', 'מֶזֶג אֲוִיר וּבְגָדִים', '🌦️', 'Connect weather and clothes: "It is cold, so I wear a coat". Use "because" and "so".', 'sunny, rainy, cloudy, windy, coat, shorts, boots, umbrella'],
  ['shopping (role play)', 'בַּחֲנוּת', '🛒', 'Role play a toy shop: ask for things, ask prices, count money. "How much is this?", "It is ... shekels", "I want to buy ...".', 'shop, buy, price, cheap, expensive, money, change, how much'],
  ['review and game', 'חֲזָרָה וּמִשְׂחָק', '🎲', 'Review words and sentence patterns from the last lessons with a guessing game or a quick quiz.', ''],
  ['my room (there is / there are)', 'הַחֶדֶר שֶׁלִּי', '🛏️', 'Describe a room with "There is a ...", "There are two ...", and prepositions: in, on, under, next to.', 'bed, desk, shelf, window, in, on, under, next to'],
  ['comparing things', 'מִי יוֹתֵר?', '📏', 'Compare with -er and "than": "A cheetah is faster than a dog", "Who is taller?" Play a comparison game.', 'bigger, smaller, faster, slower, taller, stronger, than, the biggest'],
  ['space and planets', 'חָלָל וְכוֹכָבֵי לֶכֶת', '🚀', 'Talk about space: planets, the moon, astronauts. Imagine a trip to space: "First we ..., then we ...".', 'planet, moon, star, rocket, astronaut, Earth, Mars, sun'],
  ['feelings', 'רְגָשׁוֹת', '😊', 'Talk about feelings with reasons: "I feel happy because ...", "When I am tired, I ...". Ask "How do you feel when ...?"', 'happy, sad, angry, excited, scared, tired, proud, because'],
  ['jobs (when I grow up)', 'כְּשֶׁאֶגְדַּל', '👩‍🚀', 'Talk about jobs: "I want to be a ... because ...", "A doctor helps sick people". Guess the job from clues.', 'doctor, teacher, pilot, chef, firefighter, scientist, police officer, job'],
  ['review and game', 'חֲזָרָה וּמִשְׂחָק', '🎲', 'Review words and sentence patterns from the last lessons with a game.', ''],
  ['let\'s make a story', 'בּוֹנִים סִפּוּר', '📖', 'Build a short adventure story together, taking turns, one or two sentences each. Use "first, then, after that, finally". Use the past tense.', 'once upon a time, first, then, suddenly, finally, hero, magic, treasure'],
  ['travel and places', 'טִיּוּלִים', '✈️', 'Talk about places and transport: "I want to go to ...", "We can go by plane/train/car". Plan a dream trip.', 'country, city, beach, mountain, plane, train, suitcase, map'],
  ['directions', 'אֵיפֹה זֶה?', '🧭', 'Give and follow directions on an imaginary map: "Go straight", "Turn left", "It is next to the park". Make it a treasure hunt.', 'left, right, straight, turn, next to, between, behind, in front of'],
  ['food and cooking', 'מְבַשְּׁלִים', '🍳', 'Explain how to make a simple food (a sandwich, a salad) with commands: "First, take ...", "Cut ...", "Put ...". Use some/any.', 'cut, put, mix, bread, cheese, tomato, salad, sandwich'],
  ['superheroes', 'גִּבּוֹרֵי־עָל', '🦸', 'Invent a superhero together: name, powers, costume. Use "can", "has", and "If I had a superpower, I would ...".', 'superpower, fly, invisible, strong, cape, mask, save, villain'],
  ['big review and quiz', 'חִידוֹן גָּדוֹל', '🏆', 'A fun quiz show that reviews the whole track: words, past tense, comparisons, there is/there are. Celebrate his progress.', ''],
  ['school and subjects', 'בֵּית הַסֵּפֶר', '🎒', 'Talk about school: "My favorite subject is ... because ...", "At school we ...". Compare two subjects.', 'subject, math, science, art, break, classroom, homework, easy, difficult'],
  ['my favorite movie or show', 'סֶרֶט אָהוּב', '🎬', 'Tell about a movie or show he likes: who is in it, what happens, why he likes it. Use "It is about ...", "My favorite character is ...".', 'movie, character, funny, exciting, ending, about, favorite part'],
  ['at the zoo (questions)', 'בְּגַן הַחַיּוֹת', '🦓', 'Practice asking questions: Who, What, Where, When, Why, How. He asks Diana questions about a zoo visit and she answers.', 'who, what, where, when, why, how, zookeeper, feed'],
  ['birthday party', 'מְסִבַּת יוֹם הֻלֶּדֶת', '🎂', 'Plan a birthday party: "We need ...", "Let\'s ...", "I will invite ...". Use "will" for the future.', 'invite, presents, balloons, cake, candles, games, will, guests'],
  ['review and game', 'חֲזָרָה וּמִשְׂחָק', '🎲', 'Review words and patterns from the last lessons with a game show.', ''],
  ['inventions and machines', 'הַמְצָאוֹת', '🤖', 'Invent a crazy machine together: what it does, how it works. "It can ...", "You push the button and ...".', 'robot, machine, button, invent, invention, works, battery, screen'],
  ['nature and seasons', 'עוֹנוֹת הַשָּׁנָה', '🍂', 'The four seasons: what we do, wear and see in each. "In winter it is ... and I like to ...". Compare seasons.', 'winter, spring, summer, autumn, leaves, snow, flowers, season'],
  ['healthy habits', 'בְּרִיאוּת', '🥦', 'Talk about healthy and unhealthy things with "should / shouldn\'t": "You should drink water", "You shouldn\'t eat too much candy".', 'healthy, should, shouldn\'t, exercise, sleep, vegetables, sugar, strong'],
  ['a mystery to solve', 'תַּעֲלוּמָה', '🔍', 'Play detective: Diana gives clues about a mystery (who ate the cake?) and he asks questions and explains his guess with "because" and "maybe".', 'detective, clue, mystery, maybe, guess, because, suspect, solve'],
  ['the future and dreams', 'חֲלוֹמוֹת', '🌠', 'Talk about the future with "will" and "going to": "When I am big I will ...", "Next summer I am going to ...".', 'future, will, going to, dream, someday, next year, plan'],
  ['history time machine', 'מְכוֹנַת זְמַן', '⏳', 'Imagine a time machine trip to the past (dinosaurs, castles, pyramids): describe what we see using the past tense and "there was / there were".', 'time machine, castle, king, knight, pyramid, long ago, there was, there were'],
  ['grand final quiz', 'חִידוֹן הָאַלּוּפִים', '🥇', 'A big celebration quiz show of everything he learned. Make it exciting, give lots of chances to speak in full sentences.', ''],
];

export const KID_LESSONS = [
  ['hello and my name', 'שָׁלוֹם!', '👋', 'Say "Hello!", "Bye bye!" and "My name is ...". Wave and greet.', 'hello, bye bye, my name is, yes, no'],
  ['colors', 'צְבָעִים', '🎨', 'Learn red, blue, yellow, green. Point to things: "What color is the banana? ... Yellow!"', 'red, blue, yellow, green'],
  ['numbers one to five', 'מִסְפָּרִים 1-5', '🖐️', 'Count to five together with fingers. Count claps, jumps and apples.', 'one, two, three, four, five'],
  ['animals and their sounds', 'חַיּוֹת', '🐶', 'Learn dog, cat, cow, duck and their sounds. "The cow says moo!" Play "what animal says ...?"', 'dog, cat, cow, duck, moo, woof, meow, quack'],
  ['my body (touch your nose)', 'הַגּוּף', '👃', 'Play "touch your nose / head / eyes / ears". He does the action. Then he says the word.', 'nose, head, eyes, ears, hands, feet'],
  ['review game', 'מִשְׂחָק חֲזָרָה', '🎲', 'A happy review game with the words from the first lessons: colors, numbers, animals.', ''],
  ['fruits', 'פֵּרוֹת', '🍎', 'Learn apple, banana, orange, grapes. "Yummy!" Ask "Do you like bananas? ... Yes!"', 'apple, banana, orange, grapes, yummy'],
  ['numbers six to ten', 'מִסְפָּרִים 6-10', '🔟', 'Count from one to ten together. Count jumps and stars.', 'six, seven, eight, nine, ten'],
  ['actions (jump and clap)', 'קוֹפְצִים וּמוֹחֲאִים', '🤸', 'Action game: "Jump! Clap! Run! Sit down! Stand up!" He moves, then says the word.', 'jump, clap, run, sit down, stand up, stop'],
  ['family', 'מִשְׁפָּחָה', '👨‍👩‍👦', 'Learn mommy, daddy, brother, sister, baby. "Who is in your family?"', 'mommy, daddy, brother, sister, baby'],
  ['toys', 'צַעֲצוּעִים', '🧸', 'Learn ball, car, doll, teddy bear, blocks. "I have a ball!"', 'ball, car, teddy bear, blocks, I have'],
  ['review game', 'מִשְׂחָק חֲזָרָה', '🎲', 'A happy review game with fruits, numbers, actions and toys.', ''],
  ['big and small', 'גָּדוֹל וְקָטָן', '🐘', 'Big and small with animals: "An elephant is big! A mouse is small!" Make big and small hands.', 'big, small, elephant, mouse'],
  ['weather', 'מֶזֶג אֲוִיר', '☀️', 'Sunny, rainy, cold, hot. Pretend: "It is cold! Brrr!"', 'sun, rain, cold, hot'],
  ['feelings', 'רְגָשׁוֹת', '😊', 'Happy, sad, angry, sleepy. Make a happy face, a sad face. "I am happy!"', 'happy, sad, angry, sleepy, I am'],
  ['vehicles', 'כְּלֵי רֶכֶב', '🚗', 'Car, bus, train, airplane, boat, and their sounds. "The train goes choo choo!"', 'car, bus, train, airplane, boat'],
  ['sea animals', 'חַיּוֹת בַּיָּם', '🐠', 'Fish, shark, whale, octopus, crab. Swim like a fish!', 'fish, shark, whale, octopus, crab'],
  ['shapes', 'צוּרוֹת', '🔺', 'Circle, square, triangle, star. Find shapes around the room.', 'circle, square, triangle, star'],
  ['big review party', 'מְסִבַּת חֲזָרָה', '🎉', 'A fun party game with words from all lessons. Lots of praise.', ''],
  ['colors part two', 'עוֹד צְבָעִים', '🌈', 'Learn orange, purple, pink, black, white. "Find something pink!"', 'orange, purple, pink, black, white'],
  ['clothes', 'בְּגָדִים', '👕', 'Learn shirt, pants, shoes, hat, socks. "Point to your shoes!"', 'shirt, pants, shoes, hat, socks'],
  ['food I like', 'אֹכֶל', '🍕', 'Learn pizza, ice cream, milk, bread, eggs. "I like pizza! ... Yummy!"', 'pizza, ice cream, milk, bread, eggs, I like'],
  ['review game', 'מִשְׂחָק חֲזָרָה', '🎲', 'A happy review game with big/small, weather, feelings, vehicles, sea animals and shapes.', ''],
  ['at the farm', 'בַּחַוָּה', '🐷', 'Farm animals and sounds: pig, horse, sheep, chicken, goat. Old MacDonald style: "The pig says oink!"', 'pig, horse, sheep, chicken, goat, oink, neigh, baa'],
  ['in the house', 'בַּבַּיִת', '🏠', 'Learn door, window, bed, table, chair. "Touch the table!"', 'door, window, bed, table, chair'],
  ['up and down', 'לְמַעְלָה וּלְמַטָּה', '⬆️', 'Up, down, in, out, open, close with movement: "Hands up! Hands down!"', 'up, down, open, close, in, out'],
  ['bath time and bed time', 'מִקְלַחַת וְשֵׁנָה', '🛁', 'Learn bath, soap, toothbrush, pajamas, good night. Pretend to brush teeth.', 'bath, soap, toothbrush, pajamas, good night'],
  ['jungle animals', 'חַיּוֹת בַּג׳וּנְגֶּל', '🐒', 'Lion, monkey, elephant, snake, giraffe. Roar like a lion! Walk like an elephant!', 'lion, monkey, elephant, snake, giraffe, roar'],
  ['opposites', 'הֲפָכִים', '🔁', 'Hot and cold, fast and slow, loud and quiet. Clap fast, then slow!', 'hot, cold, fast, slow, loud, quiet'],
  ['super star party', 'מְסִבַּת כּוֹכָבִים', '⭐', 'A big party game with the favorite words from all lessons. Lots of praise and high fives.', ''],
];

export const lessonsFor = kids => kids ? KID_LESSONS : GUR_LESSONS;

export const TUTOR_STAR_COINS = 3;       // מטבעות לכל כוכב שהמורה נותנת
export const TUTOR_DONE_COINS = 15;      // בונוס על שיעור שלם

const KNOWN_NAMES = { 'גור': 'Gur', 'ינאי': 'Yinai', 'יובל': 'Yuval' };
const MAP = { 'א': 'a', 'ב': 'b', 'ג': 'g', 'ד': 'd', 'ה': 'h', 'ו': 'o', 'ז': 'z', 'ח': 'ch', 'ט': 't', 'י': 'i', 'כ': 'k', 'ך': 'ch', 'ל': 'l', 'מ': 'm', 'ם': 'm', 'נ': 'n', 'ן': 'n', 'ס': 's', 'ע': 'a', 'פ': 'p', 'ף': 'f', 'צ': 'tz', 'ץ': 'tz', 'ק': 'k', 'ר': 'r', 'ש': 'sh', 'ת': 't' };

/** השם של הילד באותיות לטיניות – כדי שהמורה תגיד אותו נכון */
export function nameEn(name) {
  const plain = String(name || '').replace(/[֑-ׇ]/g, '').trim();
  if (!plain) return 'friend';
  if (KNOWN_NAMES[plain]) return KNOWN_NAMES[plain];
  if (!/[א-ת]/.test(plain)) return plain.slice(0, 20);
  const s = [...plain].map(c => MAP[c] ?? (/\s/.test(c) ? ' ' : '')).join('');
  return s ? s[0].toUpperCase() + s.slice(1) : 'friend';
}

export function tutorState(S) {
  const T = S.tutor = S.tutor || {};
  if (!T.n) T.n = 0;                 // כמה שיעורים היו
  if (!T.words) T.words = [];        // מילים שהמורה לימדה [{en, he, e}]
  if (!T.stars) T.stars = 0;
  return T;
}

export function todayLessons(T, today) { return (T.day || {}).d === today ? T.day.n : 0; }

/** השיעור הבא במסלול (+ האם זה סבב חוזר) */
export function nextLesson(T, kids) { const L = lessonsFor(kids); return { lesson: L[T.n % L.length], i: T.n % L.length, total: L.length, round: Math.floor(T.n / L.length) + 1 }; }
export function nextTopic(T, kids) { return nextLesson(T, kids).lesson; }

/** המשתנים שנשלחים לסוכנת בתחילת השיחה */
export function tutorVars(S, name, kids) {
  const En = enState(S), T = tutorState(S), { lesson, i, total, round } = nextLesson(T, kids);
  const [topic, , , goal, words] = lesson;
  const taught = T.words.map(w => w.en);
  let known;
  if (kids) known = [...new Set([...taught, ...Object.keys(En.m || {}).filter(k => k[0] === 'p').map(k => k.slice(1))])].slice(0, 30);
  else {
    const practiced = Object.entries(En.m || {}).filter(([k, m]) => k[0] === 'w' && m.ok > 0).map(([k]) => k.slice(1));
    known = [...new Set([...taught, ...practiced, ...WORDS.filter(w => w[2] <= En.lv).map(w => w[0])])].slice(0, 50);
  }
  return {
    child_name: nameEn(name),
    level: kids ? 'beginner' : round > 1 ? 'intermediate, second round (push harder)' : 'intermediate',
    topic,
    lesson_goal: goal + (round > 1 ? ' This is a second round of this topic: go deeper, use longer sentences and new words.' : ''),
    target_words: words || 'review words: ' + (taught.slice(-12).join(', ') || 'words from earlier lessons'),
    known_words: known.join(', ') || 'none yet',
    lesson_no: `${T.n + 1} (lesson ${i + 1} of ${total} in the track)`,
    last_summary: T.last ? `${T.last.topic}: ${T.last.went_well || ''} New words: ${T.last.new_words || ''}. Practice next: ${T.last.practice_next || ''}`.slice(0, 400) : 'This is the first lesson.',
  };
}

/** "dog=כלב, cat=חתול" → [{en, he}] */
export function parseWords(s) {
  return String(s || '').split(/[,،;\n]/).map(x => x.split('=').map(y => y.trim())).filter(p => p[0]).map(([en, he]) => ({ en: en.slice(0, 30), he: (he || '').slice(0, 30) })).slice(0, 10);
}
