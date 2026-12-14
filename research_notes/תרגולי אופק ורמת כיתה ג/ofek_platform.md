# Ofek (אופק) by CET (מט"ח): how it works and what kinds of practice it uses, with a focus on grade 3 Hebrew and math

> **Research conditions (read first):** In this session, direct page fetches were blocked by the network sandbox for every relevant host: ofek.cet.ac.il, ebag.cet.ac.il, cet.ac.il, cet2025-catalogue.cet.ac.il, ecat.education.gov.il, gov.il, he.wikipedia.org, iorad.com, sites.google.com, ynet.co.il and ha-makom.co.il. Almost every finding below therefore comes from **search-engine snippets and summaries of those pages**, not from reading the pages in full. Each item still links its original URL. Anything drawn from my background knowledge, not from a source, is labelled **[UNVERIFIED]** and listed under Inferences or Gaps. To verify, someone should allow these hosts, or log in to Ofek with a student or teacher MoE account and look at a grade-3 Hebrew and math class.

---

## 1. What is Ofek: who runs it, which grades and subjects, cost, and how kids get in

### Takeaway
Ofek ("אופק", CET also calls it "הילקוט הדיגיטלי", the digital backpack) is the learning-management and content-delivery platform of CET (מט"ח, Israel's Center for Educational Technology, a non-profit). It hosts CET's digital textbooks, interactive activities, quizzes and task assignment, from elementary school ("אופק יסודי") through middle school. Students sign in with the Ministry of Education's single sign-on (their edu.gov.il username and password, or an SMS code). Schools get access through MoE-approved content purchases in the national catalog (הקטלוג החינוכי) or through CET subscriptions. It is not a free consumer app for families.

### Cited Findings
- CET calls Ofek "The Digital Backpack". It is CET's content-delivery platform for digital textbooks, digital courses and a repository of learning objects, and CET cites about 17 million student visits a year — [CET About (EN)](https://cet.ac.il/about-us/?lang=en) (via search summary)
- Ofek offers an LMS that lets teachers "לשייך משימות לכל תלמיד על פי רמתו, לבצע הערכה מעצבת ומסכמת של החומר הנלמד באמצעות מגוון דוחות" (assign tasks to each student by level, and run formative and summative assessment through a range of reports). As of 2018, about 2,300 schools used it — [Hebrew Wikipedia: המרכז לטכנולוגיה חינוכית](https://he.wikipedia.org/wiki/%D7%94%D7%9E%D7%A8%D7%9B%D7%96_%D7%9C%D7%98%D7%9B%D7%A0%D7%95%D7%9C%D7%95%D7%92%D7%99%D7%94_%D7%97%D7%99%D7%A0%D7%95%D7%9B%D7%99%D7%AA) (via search summary)
- The elementary portal is branded "אופק יסודי" and is hosted at ebag.cet.ac.il, with subject frames ("מאגר") per subject, e.g. English — [אופק יסודי](https://ebag.cet.ac.il/%D7%9E%D7%90%D7%92%D7%A8/%D7%90%D7%A0%D7%92%D7%9C%D7%99%D7%AA/1116)
- Student login goes through MoE SSO (edu.gov.il), with a username/password option or an SMS option. The student's personal area is at myofek.cet.ac.il. The student dashboard shows four task counters: tasks to do, tasks to fix, checked tasks, and tasks waiting for review — [ofek-bot README (unofficial third-party scraper)](https://raw.githubusercontent.com/t0mer/ofek-bot/main/README.md)
- In the MoE national catalog, Ofek units appear per grade and subject with the suffix "לתרגול ולהעשרה בלבד" (for practice and enrichment only). Examples: "אופק - עברית לכיתה ג", "אופק - מתמטיקה לכיתה ג", plus grade-3 science (מדע וטכנולוגיה) and homeland/society (מולדת חברה ואזרחות). These are classed as "יחידת תוכן" with LMS components, tendered and approved for school year תשפ"ג (2022–23) — [ecat: אופק - עברית לכיתה ג](https://ecat.education.gov.il/%D7%90%D7%95%D7%A4%D7%A7-%D7%A2%D7%91%D7%A8%D7%99%D7%AA-%D7%9C%D7%9B%D7%99%D7%AA%D7%94-%D7%92); [ecat: אופק - מתמטיקה לכיתה ג](https://ecat.education.gov.il/%D7%90%D7%95%D7%A4%D7%A7-%D7%9E%D7%AA%D7%9E%D7%98%D7%99%D7%A7%D7%94-%D7%9C%D7%9B%D7%99%D7%AA%D7%94-%D7%92)
- A separate "אופק - עברית לכיתה ג" exists for Arabic-speaking schools (Hebrew as a second language) — [ecat Arabic-sector listing](https://ecat.education.gov.il/%D7%90%D7%95%D7%A4%D7%A7-%D7%A2%D7%91%D7%A8%D7%99%D7%AA-%D7%9C%D7%93%D7%95%D7%91%D7%A8%D7%99-%D7%A2%D7%A8%D7%91%D7%99%D7%AA-%D7%9C%D7%9B%D7%99%D7%AA%D7%94-%D7%92)
- CET's תשפ"ז (2026–27) catalog lists Ofek Yesodi content in history, מולדת, Jewish-Israeli culture and geography, and uses "Ofek AI" branding. Its AI "digital assistant" generates lesson plans and then presentations, quizzes or lesson summaries for teachers — [CET catalog תשפ"ז](https://cet2025-catalogue.cet.ac.il/); [al-yesodi](https://www.cet-catalogue.cet.ac.il/al-yesodi) (via search summary)
- During COVID (2020) the MoE positioned Ofek as a virtual school, and it buckled under load: "אתר אופק של משרד החינוך תוכנן לשמש כבית ספר וירטואלי... הוא נכשל" — [Geektime](https://www.geektime.co.il/ofek-website-not-working/)
- Name clash: the Israeli American Council runs an unrelated online Hebrew program for diaspora kids, also called "Ofek", which uses CET-inspired content. Don't confuse the two — [IAC Ofek](https://iac360.org/ofek-home/); [JPost](https://www.jpost.com/diaspora/article-732791)

### Inferences
- For families, Ofek is reachable only when the child's school or class has a license and the teacher has opened a class environment ("סביבת למידה לכיתה"). The child then sees what the teacher assigned plus the open library.
- The catalog's "לתרגול ולהעשרה בלבד" label means Ofek is meant to supplement a printed textbook, not replace it. In math the pairing is clearest: CET's "שבילים חדשים" books plus Ofek digital activities (see section 4).

### Gaps
- Current pricing (per student or per school) for תשפ"ו and תשפ"ז: not found.
- Whether the ofek.cet.ac.il and ebag.cet.ac.il split is still current in 2025–26, or the two have merged: not verified.

---

## 2. Interactive exercise formats in grade-3 Hebrew and math

### Takeaway
Public sources confirm only a few concrete format types. In Hebrew: word-family and root work, including a word game named "מילה בום", and holiday-themed and writing units. In math: drag-to-order number activities, multiplication-table games (e.g. a "צפרדע" frog game and "חלליות על הירח"), interactive number-line activities, "מעבדות" (exploratory labs), a playful games area for students, and worksheets at several levels. Ofek also hosts assessment questionnaires ("שאלון הערכה") that are auto-graded, and teachers can remove questions from them. A detailed taxonomy of item types could not be read directly.

### Cited Findings
**Hebrew, grade 3 (חינוך לשוני)**
- Topics listed for "אופק - עברית לכיתה ג": holidays and occasions (חגים ומועדים), writing (כתיבה), and word families (משפחות מילים), with the word game "מילה בום" listed under word families — [ecat: אופק - עברית לכיתה ג](https://ecat.education.gov.il/%D7%90%D7%95%D7%A4%D7%A7-%D7%A2%D7%91%D7%A8%D7%99%D7%AA-%D7%9C%D7%9B%D7%99%D7%AA%D7%94-%D7%92) (via search summary)
- For context, the grade-3 curriculum puts roots and word families and their meanings, understanding words in context, expository texts and dictionary use under reading comprehension — [MoE Haredi district grade-3 program](https://meyda.education.gov.il/files/popCharedi/files/hebrew//Elementary/program-class3.pdf)
- MoE's own word-family activities for grades 2–3 include a root tree ("עץ שורשים") where students attach word cards by root, card-sorting games by root, and a "color verbs with the same root" worksheet. This is a non-Ofek reference for the same skill — [POP: משפחות מילים](https://pop.education.gov.il/tchumey_daat/ivrit-drozim/yesodi/noseem-nilmadim/shorashim/)
- CET also publishes "מדברים בעברית: לכיתה ג" on its Kotar e-book platform. This is Hebrew for Arabic speakers, so not directly relevant to Hebrew L1 — [Kotar](https://school.kotar.cet.ac.il/KotarApp/Viewer.aspx?nBookID=104615679)

**Math, grade 3**
- Topics listed for "אופק - מתמטיקה לכיתה ג": geometry, number recognition, addition and subtraction, multiplication, length measurement, **מעבדות (labs)**, polygons, reflection and symmetry (שיקוף וסימטריה), word problems (בעיות מילוליות), numbers up to 10,000, and multiplication and division — [ecat: אופק - מתמטיקה לכיתה ג](https://ecat.education.gov.il/%D7%90%D7%95%D7%A4%D7%A7-%D7%9E%D7%AA%D7%9E%D7%98%D7%99%D7%A7%D7%94-%D7%9C%D7%9B%D7%99%D7%AA%D7%94-%D7%92) (via search summary)
- A school math site's grade-3 page links to a frog game ("צפרדע") on Ofek and a multiplication-table game "חלליות על הירח" (spaceships on the moon), alongside Gilim and Gordon multiplication games — [Afik Yarden school site, grade 3 math](https://sites.google.com/a/afikyarden.tzafonet.org.il/mathem/home/kyth-g) (via search summary; it was not confirmed that "חלליות על הירח" itself is hosted on Ofek)
- Another school site notes that Ofek hosts many interactive arithmetic activities, including number-line work — [Noam school site, grade 3 math](https://sites.google.com/a/noamt.tzafonet.org.il/math/gimel) (via search summary)
- An Ofek Yesodi item named "נחש המספרים – גרירה עד 20 לפי הסדר" (number snake: drag numbers up to 20 in order) is a drag-to-sequence format. It is probably a grade 1–2 item — search result referencing [ebag.cet.ac.il search, כיתה א](https://ebag.cet.ac.il/%D7%97%D7%99%D7%A4%D7%95%D7%A9/%D7%9B%D7%99%D7%AA%D7%94-%D7%90/_/) (via search summary)
- CET's grade 1–3 math program "שבילים חדשים" (4 printed booklets per grade, books 9–12 for grade 3: multiplication and division, numbers and operations to 10,000, angles, time and area) comes with a digital environment on Ofek. For teachers: "יחידות הוראה למליאה, דפי עבודה ברמות שונות, פעילויות דיגיטליות, מעבדות, קבצים להדפסה" (whole-class teaching units, worksheets at several levels, digital activities, labs, printable files). For students: "סביבה משחקית לתלמידים" (a playful environment) — [CET catalog: שבילים חדשים - מנויים](https://cet2025-catalogue.cet.ac.il/shvilimnewscribers); [שבילים חדשים 9 on Kotar](https://school.kotar.cet.ac.il/kotarapp/index/Book.aspx?nBookID=116049600) (via search summary)

**Cross-subject**
- Teachers can assign a "שאלון הערכה" (assessment questionnaire) item, choose graded or ungraded, and remove questions from it — CET teacher guide text quoted in search results (source page likely [CET Ofek newsletter](https://cet.activetrail.biz/%D7%90%D7%95%D7%A4%D7%A7) / [iorad: שיוך משימה באופק יסודי](https://www.iorad.com/player/1619634/----------------------))

### Inferences
- From the confirmed pieces (drag-to-order, games, labs, questionnaires, worksheets at several levels), Ofek's grade-3 practice follows the usual CET mix. **[UNVERIFIED, from general knowledge of CET products]** That mix is typically multiple choice, drag-and-drop into slots or tables, fill-in cloze with a word bank or typed answers, matching pairs, sorting into categories, a short reading passage with closed and open questions, and number-line placement. Open-text answers go to the teacher for manual checking, which explains the "waiting for review" and "to fix" counters on the student dashboard.
- "מילה בום" suggests a fast-paced word game around roots and word families: build or recognise words from the same root. Its exact mechanics are unknown.
- Math "מעבדות" are probably manipulative or exploration applets, for example dynamic geometry for symmetry and polygons, or area by tiling. They are not drill.

### Gaps
- No public list of Ofek grade-3 Hebrew unit names beyond the catalog topic tags. Nothing found for reading-comprehension passage units, dictation or audio items, or grammar units (שם עצם / פועל / מין ומספר / זמנים) specifically on Ofek.
- No confirmation of audio read-aloud or dictation ("הכתבה") item types in Ofek for grade 3.
- No detailed description of how any named grade-3 game ("צפרדע", "חלליות על הירח", "מילה בום") plays.

---

## 3. Feedback, hints, gamification and adaptivity

### Takeaway
Confirmed: automatic grading of questionnaire items, a teacher feedback loop (the teacher opens a submission, writes feedback, and can send it back as "to fix"), and grade reports. Teachers can assign different tasks to different students "by level". Gamification exists at least as a "playful environment" (games) in the math program. No source confirmed stars, badges, points or avatars for grade 3. Adaptivity is teacher-driven differentiation, not algorithmic. CET's AI moves (eSelf avatar tutors, "Ofek AI") are documented mainly for higher grades and for teachers.

### Cited Findings
- Teacher workflow: the teacher picks an item, clicks "שייך כמשימה" (assign as task), and fills in the task name, student instructions and activity type "עם ציון/בלי ציון" (graded or ungraded). The task can go to one student, a group or the whole class, with a schedule. In "תמונת מצב" (snapshot) the teacher tracks completion, opens a student's task, and writes feedback — CET teacher-guide text in search results ([iorad tutorial](https://www.iorad.com/player/1619634/----------------------); [iorad: reaching tasks to check](https://www.iorad.com/player/156505/------------------------------------------------); [CET Ofek mailing](https://cet.activetrail.biz/%D7%90%D7%95%D7%A4%D7%A7))
- Student-side states are "to do", "to fix", "checked" and "waiting for review". This implies a resubmission loop: the teacher returns work for correction — [ofek-bot README](https://raw.githubusercontent.com/t0mer/ofek-bot/main/README.md)
- Reports: per-task grade report (class mean, standard deviation, range), detailed grade report by question (graph and table), and full report by student per subject — CET guide text in search results ([CET Ofek mailing](https://cet.activetrail.biz/%D7%90%D7%95%D7%A4%D7%A7))
- CET's 2026–27 catalog mentions new Ofek dashboards: "מצב הכיתה, סטטוס אישי של התלמידים, וסיכום על פי זמן" (class status, personal student status, and summary over time) — [CET catalog: שבילים חדשים - מנויים](https://cet2025-catalogue.cet.ac.il/shvilimnewscribers) (via search summary)
- CET hosted a document titled "אופקים חדשים בהערכת הישגים בבית הספר" (assessment in Ofek) — [ofek.cet.ac.il/halel/assessment_in_ofek.pdf](https://ofek.cet.ac.il/halel/assessment_in_ofek.pdf) (not readable here; title only)
- AI tutoring: in April 2025 CET partnered with eSelf to put interactive AI avatar tutors inside Ofek, introduced through Ofek independently of the MoE. eSelf reports a pilot with 2,031 high-school students (English oral exam), with average scores rising from 78.23 to 82.17. These are company-reported figures, with Harvard as academic advisor — [GlobeNewswire](https://www.globenewswire.com/news-release/2025/04/29/3070623/0/en/eSelf-AI-Partners-with-CET-to-Launch-Personalized-AI-Tutors-for-Students-Nationwide.html); [Ynetnews](https://www.ynetnews.com/business/article/skhub3rygx); [JPost](https://jpost.com/israel-news/article-851072)
- In the 2026–27 catalog, "AI as a private teaching assistant for every student" is described for the grade 7–9 Hebrew environment, not for Ofek Yesodi — [CET catalog תשפ"ז](https://cet2025-catalogue.cet.ac.il/now-hebrew) (via search summary)

### Inferences
- In Ofek, feedback works on two levels. (a) Inside an activity, item-level right/wrong comes immediately on closed items. **[UNVERIFIED whether there is a second try or hints per item; CET learning objects often allow "נסה שוב" (try again) and show the correct answer after one or two attempts, but this was not confirmed]** (b) At task level, the teacher gives delayed feedback and returns work as "to fix".
- Rewards are probably light: a score or grade plus playful mini-games. That makes a gap our game can fill with a richer reward loop, while keeping Ofek's strong point: the teacher or parent can see per-question results.
- Adaptivity in Ofek is human-driven (the teacher assigns by level, and worksheets come at several levels), not an algorithm that adjusts item difficulty in real time.

### Gaps
- No source confirmed, for grade 3, any of: stars, coins, badges, avatars, leaderboards, number of attempts per item, hint buttons, or worked-solution explanations.
- No evidence of algorithmic adaptive practice in Ofek Yesodi.

---

## 4. How content is organized and mapped to the curriculum

### Takeaway
Content is organized by grade, then subject ("מאגר" per subject), then topic (catalog topic tags that mirror MoE curriculum strands), then items. Each item is an activity, game, presentation, lab or questionnaire, and any item can be turned into a task ("משימה") for a student, group or class. In math, Ofek follows CET's "שבילים חדשים" booklets (grade 3 = books 9–12), which are aligned to the new MoE math curriculum.

### Cited Findings
- Grade-3 Hebrew topic tags: חגים ומועדים; כתיבה; משפחות מילים (מילה בום) — [ecat](https://ecat.education.gov.il/%D7%90%D7%95%D7%A4%D7%A7-%D7%A2%D7%91%D7%A8%D7%99%D7%AA-%D7%9C%D7%9B%D7%99%D7%AA%D7%94-%D7%92)
- Grade-3 math topic tags: גאומטריה; הכרת המספרים; חיבור וחיסור; כפל; מדידת אורך; מעבדות; מצולעים; שיקוף וסימטריה; בעיות מילוליות; מספרים עד 10,000; כפל וחילוק — [ecat](https://ecat.education.gov.il/%D7%90%D7%95%D7%A4%D7%A7-%D7%9E%D7%AA%D7%9E%D7%98%D7%99%D7%A7%D7%94-%D7%9C%D7%9B%D7%99%D7%AA%D7%94-%D7%92)
- "שבילים חדשים" grade 3 books 9–12 cover multiplication and division, numbers and operations to 10,000, angles, time measurement and area. The program "מותאם לתוכנית הלימודים החדשה" (fits the new curriculum) — [CET catalog: שבילים חדשים](https://cet2025-catalogue.cet.ac.il/new-shvilim); [Kotar grade-3 books](https://school.kotar.cet.ac.il/KotarApp/BrowseBooks.aspx?ExpandNodeID=2844&lang=&bAsImage=false)
- Getting started: order the books and teacher guide, then enter Ofek via MoE identification and "פתיחת סביבת למידה לכיתתך" (open a learning environment for your class) — [שבילים חדשים - מנויים](https://cet2025-catalogue.cet.ac.il/shvilimnewscribers)
- Catalog item classification: "יחידת תוכן", "סביבות תוכן מתוקשבות", with LMS components — [ecat](https://ecat.education.gov.il/%D7%90%D7%95%D7%A4%D7%A7-%D7%A2%D7%91%D7%A8%D7%99%D7%AA-%D7%9C%D7%9B%D7%99%D7%AA%D7%94-%D7%92)

### Inferences
- For game design, the grade-3 math strands above are a good checklist of topics a third grader meets on Ofek: ×÷ up to the times table and beyond, numbers to 10,000, symmetry and polygons, length, area and time, and word problems.
- The Hebrew side of Ofek grade 3 looks thinner and more thematic (holidays, writing, word families) than the full MoE ידע לשוני scope. Our game can cover the grammar strands (roots and patterns, gender and number, tenses, punctuation) more systematically.

### Gaps
- No full table of contents of Ofek grade-3 Hebrew items (e.g. names of reading texts or grammar activities).
- No confirmation of whether Ofek has separate labelled sections for "תרגול", "משימות" and "מבחנים" in the student UI. Only the task statuses and the "שאלון הערכה" item type are confirmed.

---

## 5. What parents and teachers say

### Takeaway
Public criticism is mostly historical and system-level: the COVID-era outages, claims that the platform failed as a remote-learning backbone, no published data on student engagement, and MoE–CET procurement disputes. No 2024–26 parent or teacher reviews of grade-3 Ofek exercises specifically were found. Teachers do use Ofek games as recommended links on school sites.

### Cited Findings
- In 2020 Ofek could not handle the load when schools closed. CET said it upgraded infrastructure — [Geektime](https://www.geektime.co.il/ofek-website-not-working/)
- The critique "אין אופק" says educators experienced the COVID period as a system failure, and that no data was presented on "משך השימוש של התלמידים... האם הם משלימים את המשימות, כמה מהם נוטשים באמצע תרגיל" (how long students use it, whether they finish tasks, how many quit mid-exercise). It also says MoE described digital-content and CET procurement issues as under legal proceedings — [המקום הכי חם בגיהנום](https://www.ha-makom.co.il/post-galit-matach-fail/) (via search summary)
- School math sites link Ofek games (e.g. the frog game) next to competitors' (Gilim, Gordon) for grade-3 times-table practice. This is implicit teacher endorsement of Ofek's games as one option among several — [Afik Yarden](https://sites.google.com/a/afikyarden.tzafonet.org.il/mathem/home/kyth-g)
- Parents have built unofficial tools (e.g. a Telegram/WhatsApp-style bot) that alert them when tasks are pending or need fixing. This suggests that tracking a child's open tasks is a real parent pain point — [ofek-bot README](https://raw.githubusercontent.com/t0mer/ofek-bot/main/README.md)
- Ynet noted that the eSelf AI tutor came in via Ofek rather than via the MoE, and that access would likely cost money if it spreads, which raises equity concerns — [Ynetnews](https://www.ynetnews.com/business/article/skhub3rygx)

### Inferences
- What seems to work for teachers: one place to assign, collect and grade, and per-question reports.
- What seems weak: engagement and motivation (little evidence of a reward loop), reliability under load, and visibility for parents. All three are design opportunities for a home learning game.

### Gaps
- No forum threads (e.g. Facebook parent groups, tapuz, or the כיתה ג WhatsApp-group culture) or recent teacher blogs reviewing grade-3 Ofek practice quality were found. The search engine did not surface them, and social platforms are not indexed.

---

## 6. Related CET products (only where relevant)

### Takeaway
The relevant CET products around grade 3 are "שבילים חדשים" (the math program with Ofek digital content), Kotar (כותר, CET's e-book reader for textbooks), and the CET AI layer ("Ofek AI" for teachers, eSelf avatars). No product called "Ofek Kids" or "פסגות" was found as a CET product in this search.

### Cited Findings
- שבילים חדשים: grade 1–3 math, 4 booklets per grade, an Ofek digital environment with a "סביבה משחקית לתלמידים", and teacher support (WhatsApp group, annual training plan) — [CET catalog](https://cet2025-catalogue.cet.ac.il/shvilimnewscribers)
- Kotar hosts CET textbooks, including grade-3 math books 9–12 and a grade-3 geometry book ("גאומטריה לכיתה ג") — [Kotar](https://school.kotar.cet.ac.il/kotarapp/index/Chapter.aspx?nBookID=97653789&nTocEntryID=97655460)
- CET 2026–27: an AI "digital assistant" for teachers generates lesson plans, presentations, quizzes and summaries — [CET catalog תשפ"ז](https://cet2025-catalogue.cet.ac.il/)

### Gaps
- No CET source was found for "פסגות" or "Ofek Kids". These may be other publishers' products or misremembered names.

---

## Summary for game designers (derived; formats to build ORIGINAL exercises around)
The confirmed or strongly indicated formats are:
- drag-to-order sequences
- times-table mini-games with a theme (frog, spaceships)
- number-line activities
- exploratory "labs" (symmetry, polygons, area)
- word-family and root games ("מילה בום")
- themed holiday reading and writing units
- auto-graded closed questionnaires plus open answers that a teacher checks
- tasks with to-do, to-fix, checked and waiting-for-review states
- worksheets at several levels
- per-question reports

Opportunities that Ofek does not visibly offer at grade 3:
- an in-item hint followed by a second try (confirmed gap in sources)
- richer rewards and progression
- real-time adaptive difficulty
- parent-facing progress views
