# Building a personal AI learning game that a parent and child build together: difficulty, cost and regulation (as of Dec 2026)

Research date: 2026-12-12. Method: web searches. Direct page fetches were blocked by this session's network allowlist; only elevenlabs.io/pricing/api fetched successfully. Many price figures below therefore come from search-result snippets and third-party trackers, not from the official rate cards. Each one is labelled. Re-verify every price on the official page before using it in a budget.

Prototype facts come from inspecting the local repo at /home/user/education on 2026-12-12.

---

## 1. Generating content for each child with LLMs: quality control, industry approaches, failure modes

### Takeaway
The standard pattern in kids AI products is layered. The input or theme is checked before generation, a constrained template plus a safety system prompt guides generation, automated moderation and classifiers run after generation, and a human (staff or the parent) reviews edge cases. Builders say openly that prompts alone are not guarantees. For Hebrew, nikud is a specific and hard quality risk. Even the best dedicated diacritizer (Dicta Nakdan) gets roughly 12% of words wrong on modern text in its original paper, so a deterministic nikud pipeline plus a review step is needed. The LLM should not be trusted to add nikud on its own.

### Cited findings
- StoryBee (kids story app) describes three layers: prompts are checked before generation, filters run during generation, and outputs are verified afterwards, with human review for edge cases and flagged content. — [StoryBee safety promise](https://storybee.app/articles/how-we-keep-your-child-safe)
- Dreamcraft Tale uses automated real-time filters. Stories shared to its public library go through mandatory human review. — [Dreamcraft Tale blog](https://dreamcrafttale.com/blog/how-our-ai-for-kids-works-a-parent-s-guide-to-safe-storytelling/)
- StoryKind checks themes before writing, runs third-party moderation plus a children's-content classifier, and lets staff hide or remove stories. — [StoryKind safety](https://storykind.tech/en/safety)
- An indie developer of a bedtime-story app writes that prompt instructions are not guarantees and that the app has no second model grading the first. In practice, the parent reading each story first is the real backstop. — [dev.to: bedtime-story app with guardrails](https://dev.to/msc2601/building-a-bedtime-story-app-with-ai-and-clear-guardrails-45nf)
- A 2026 arXiv paper on generating children's reading stories fine-tunes compact LLMs for controllable difficulty and safety. It argues for adult oversight (teachers or parents) together with automatic toxicity filtering and conservative rules for distressing content, and says expert human review is still needed. — [arXiv 2605.13709](https://arxiv.org/html/2605.13709v1)
- Dicta Nakdan, the professional Hebrew diacritizer, reports about 88.2% word accuracy on modern Hebrew, about 87.9% on rabbinic text and about 70.2% on poetry. It beat the commercial Morfix and Snopi systems. — [Nakdan paper, ACL 2020 demos](https://arxiv.org/pdf/2005.03312)
- D-Nikud (LSTM plus pretrained models) reports 98.26% decision accuracy and 96.92% character accuracy, close to Dicta on its test set. Note that decision and character accuracy are not the same metric as word accuracy. — [D-Nikud, arXiv 2402.00075](https://arxiv.org/pdf/2402.00075)
- The Dicta-LM 3.0 technical report (Hebrew sovereign LLM, 2026) includes a nikud task with an expert-diacritized held-out test set. Its scores were not available in the retrieved text. — [Dicta-LM 3.0, arXiv 2602.02104](https://arxiv.org/pdf/2602.02104)
- A Hebrew LLM evaluation harness uses nikud word and character accuracy as its main metrics. It warns that variation in whitespace, nikud and final letters (sofit) produces false negatives, so scoring needs normalization. — [hebrew-llm-eval-suite (GitHub)](https://github.com/peleg-jpg/hebrew-llm-eval-suite/blob/main/SKILL.md)
- Prototype evidence (local repo): the prototype already has a content QA toolchain.
  - `scripts/nikud-check.py` compares every vowelized string against Dicta and flags differences. Its comment notes that not every flag is an error and context must be checked.
  - `scripts/validate-season.mjs` and `scripts/validate-ling.mjs` validate content.
  - `docs/SEASON_BRIEF.md` is a detailed writing brief covering age, full nikud, tone, "real facts only, if unsure leave it out", gentle handling of death and war, and a cross-season arc. It works as a generation spec.
  - The task history records a "Nikud QA of all content against Dicta" pass and a curriculum alignment to the Ministry of Education grade-3 "ידע לשוני" (linguistic knowledge) curriculum.

### Inferences
- Recommended pipeline: hybrid "template plus LLM fill".
  1. A fixed episode schema (JSON) and exercise types that are already coded in the engine.
  2. The LLM fills in story text and the interest-themed framing around exercises. The math or reading items themselves are generated or verified by deterministic code. For example, multiplication answers are computed, not written by the LLM.
  3. A second-model "judge" pass checks age-appropriateness, factuality and curriculum tags.
  4. Text without nikud is passed through Dicta Nakdan or an equivalent, then a nikud diff and review step follows.
  5. The parent previews the episode in a "co-build" step before the child sees it. Parent preview is both a product feature and the human-review backstop, and it fits the parent-and-child co-building concept.
- Typical failure modes to expect:
  - Hallucinated "facts" in history or science worlds. The brief's "real facts only" rule cannot be enforced by prompting alone.
  - Wrong or inconsistent nikud, and generation of text without nikud.
  - Difficulty drift: the text comes out above the child's reading level, or Hebrew vocabulary is too rare.
  - Exercise answer-key errors.
  - Leakage of scary or violent content when the child's interests are, for example, war or dinosaurs eating things.
  - Repetitiveness across episodes and loss of continuity across a seven-episode arc.
  - Prompt injection via free-text interests typed by the parent or child.
  - Licensed characters: a child asks for Pokémon or Elsa and IP issues follow.
- Hebrew is token-heavy and has less training data than English. Expect more retries and lower first-pass quality than for English content. This is an inference and was not measured.

### Gaps
- No detailed public engineering post was found from a kids AI company describing a production review pipeline with metrics such as pass rates or human-review share.
- No head-to-head benchmark was found of frontier LLMs (GPT, Claude, Gemini) against Dicta on Hebrew nikud.
- The licensing and pricing terms for commercial use of the Dicta Nakdan API at scale were not found. This is critical because the prototype depends on it.

---

## 2. Unit economics: LLM, TTS and voice-agent costs, and cost per active child

### Takeaway
Text generation is cheap: roughly $0.01 to $1 per personalized episode depending on model tier, about $0.2 to $0.3 with a mid-tier model and a judge pass. Hebrew narration costs about $0.1 to $0.7 per episode. The cost driver is the real-time voice tutor at $0.08 per minute plus LLM. Ten minutes a day comes to about $16 to $20 per child per month on voice alone. A child with light voice use costs about $3 to $8 a month. Heavy voice use costs $20 or more a month, which would break a typical consumer subscription price unless voice minutes are capped.

### Cited findings: LLM prices (per 1M tokens, input/output)
- Anthropic:
  - The official pricing doc snippet (platform.claude.com) says Claude Sonnet 5 at $2/$10 is now the standard price, and the planned rise to $3/$15 on 2026-09-01 "will not occur". — [Claude pricing doc](https://platform.claude.com/docs/en/about-claude/pricing.md)
  - Third-party trackers (Nov 2026) list Haiku 5.5 at $0.10/$0.50 for prompts up to 100K tokens and $0.50/$2.50 above that. — [morphllm Anthropic pricing](https://www.morphllm.com/anthropic-claude-api-pricing)
  - Older models: Haiku 4.5 at $1/$5 and Sonnet 4.6 at $3/$15. — [Finout](https://www.finout.io/blog/anthropic-api-pricing)
  - A top-tier "Claude Fable 5.2" is listed at $8/$40 by one aggregator. Unverified. — [aitokencost.dev](https://aitokencost.dev/ai-api-price-changes/)
  - Batch API halves rates (third-party claim). — [dev.to Claude pricing guide](https://dev.to/claudeguide/claude-api-pricing-2026-complete-breakdown-with-calculators-26c8)
- OpenAI (the official page could not be retrieved):
  - GPT-5 mini at $0.25/$2.00, batch $0.125/$1.00, per a tracker dated 2026-09-21. — [economize.cloud](https://www.economize.cloud/resources/open-ai/pricing/gpt-5-mini/)
  - GPT-4o mini at $0.15/$0.60 as of 2026-09-15. — [anotherwrapper](https://anotherwrapper.com/llm-pricing/gpt-4o-mini-2024-07-18)
  - Flagship prices conflict across sources: gpt-5.5 at $5/$30 per [G2](https://www.g2.com/articles/openai-api-pricing), versus "GPT-6 Astra" at $10/$50 per [Puter, Nov 2026](https://developer.puter.com/tutorials/openai-api-pricing/).
  - Official page: https://developers.openai.com/api/docs/pricing
- Google Gemini:
  - Gemini 4 Carbon and Argon rose on 2026-12-01 from $2/$10 to $4/$20.
  - Gemini 3.8 Flash is $0.75/$3.75 until 2027-01-01, then $1.50/$7.50.
  - Gemini 2.5 Flash is $0.30/$2.50 and 2.5 Flash-Lite is $0.10/$0.40.
  - Sources: [morphllm Gemini pricing](https://www.morphllm.com/gemini-api-pricing), [benchlm](https://benchlm.ai/google/api-pricing), [maximem](https://www.maximem.ai/blog/gemini-api-pricing-2026)

### Cited findings: TTS and voice
- ElevenLabs API (official page, fetched 2026-12-12):
  - TTS per 1K characters: v4 $0.08, v4 Turbo $0.04, v3 $0.08, v3 Conversational $0.04, Multilingual v2 $0.08, Flash/Turbo $0.04.
  - Speech-to-text (Scribe v2/v3): $0.20 per hour. Realtime: $0.22 per hour.
  - Agents: $0.08 per minute, with burst pricing of $0.16 per minute above the concurrency limit, plus LLM usage.
  - Realtime v1 Mini LLM: $0.20/$6.00 per 1M tokens. Realtime v1 Max: $1.80/$9.00.
  - Plans: Starter $6, Creator $22, Pro $99, Scale $299, Business $990 per month.
  - Source: [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- ElevenLabs Agents: $0.08 per minute on every paid plan, included or extra. The rate was cut from $0.10 on Starter. LLM and telephony are billed separately. The free plan includes 15 minutes. Concurrency is 6 calls on Starter, 10 on Creator, 20 on Pro, 30 on Scale and 40 on Business. — [ElevenLabs Agents pricing](https://elevenlabs.io/pricing/agents); [ElevenLabs blog: lowered agents pricing](https://elevenlabs.io/blog/weve-lowered-api-agents-pricing-and-introduced-pay-as-you-go); [Stork.ai summary](https://www.stork.ai/blog/elevenlabs-agents-pricing-2026)
- ElevenLabs Agents support the languages of the v3 Conversational, Flash v2.5 and Turbo v2.5 models. Flash v2.5 covers 32 languages and v3 covers 74. Hebrew's presence on the Flash/Turbo list was not confirmed in snippets. — [ElevenLabs Agents languages](https://help.elevenlabs.io/hc/en-us/articles/29298127196945-Which-languages-can-I-use-with-ElevenAgents); [ElevenLabs language support](https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support)
- Azure Speech:
  - Neural voices: $15 per 1M characters (some sources say $16).
  - Neural HD: $22 per 1M (East US).
  - Custom neural: $24 per 1M.
  - Free tier: 500K characters per month.
  - Commitment tier example: $960 for 80M characters.
  - Source: [Bland.ai TTS pricing comparison 2026](https://www.bland.ai/blog/text-to-speech-api-pricing)
- Google Cloud TTS: Chirp 3 HD costs $30 per 1M characters, with the first 1M free each month. Standard and WaveNet voices cost $4 per 1M. — [Google Cloud TTS pricing](https://cloud.google.com/text-to-speech/pricing); [texttolab](https://texttolab.com/blog/google-cloud-tts-pricing)
- Neither provider lists a Hebrew-specific price. Billing is by voice tier, not language. — [giggy.ai Hebrew TTS (reseller)](https://giggy.ai/text-to-speech/hebrew)

### Inferences: worked cost model (my assumptions, not sourced)
Assumptions:
- One personalized episode is about 1,500 to 2,500 Hebrew words of story plus 10 to 15 exercises.
- Input per generation is about 15K tokens: brief, child profile, world bible, previous-episode summary, few-shot examples.
- Output is about 10K tokens, since Hebrew with JSON structure is token-heavy.
- A judge pass reads about 12K tokens in and writes about 2K out.
- Retries multiply the cost by about 1.5.

| Item | Cheap tier (Haiku 5.5 / Flash-Lite class) | Mid tier (Sonnet 5 $2/$10) | Top tier ($8/$40 class) |
|---|---|---|---|
| Generate plus judge, with retries | about $0.01 | about $0.25 | about $1.00 |

Narration per episode, assuming about 8,000 billed characters:

| Provider | Cost per episode |
|---|---|
| ElevenLabs v3 | about $0.64 |
| ElevenLabs Flash/Turbo or v3 Conversational | about $0.32 |
| Google Chirp 3 HD | about $0.24 |
| Azure Neural | about $0.12 |

- Whether nikud diacritic codepoints count as billed characters is unknown. If they do, the cost could nearly double.
- Narration is unique per child because content is personalized, so there is no caching across children. Caching within a child (replays) is free.

Voice tutor:

| Usage | Platform cost | Plus LLM |
|---|---|---|
| 3 min/day × 20 days = 60 min | $4.80 | |
| 10 min/day × 20 days = 200 min | $16 | LLM at Realtime Mini rates likely adds only cents to a dollar or so (output-token heavy, estimate) |

Per active child per month: assume 8 new episodes (2 a week), templated practice items generated by code, Supabase/Vercel infrastructure at about $0.1 to $0.5, and Dicta at unknown cost.

| Scenario | Cost per child per month |
|---|---|
| No voice tutor | about $1.5 to $8 |
| Light voice (60 min) | about $7 to $13 |
| Heavy voice (200 min) | about $20 to $25 |

- Product implications:
  - Meter and cap tutor minutes, or put them in a premium tier.
  - Consider a self-built STT + LLM + TTS loop. ElevenLabs Scribe at $0.20/hour plus TTS at $0.04 per 1K characters could cost well under $0.08 per minute, at the price of more engineering and latency work.
  - Pre-generate ahead of play, using batch APIs at 50% off, instead of generating on demand.

### Gaps
- None of the official OpenAI, Anthropic or Google rate cards could be fetched directly. Model names in Dec 2026 differ across aggregators, so treat LLM numbers as an order of magnitude only.
- It was not confirmed whether Hebrew is supported by ElevenLabs v3 Conversational, Flash v2.5 or Turbo v2.5, which determines whether a Hebrew voice agent is possible. The prototype's tutor is English-only.
- Not found: Hebrew-specific voice inventory and quality comparisons (Azure he-IL voices, Google he-IL Chirp availability).
- No sourced benchmark was found for consumer kids-learning subscription prices or for cost per child at comparable companies.

---

## 3. Child privacy and regulation

### Takeaway
A multi-family product that stores children's learning profiles, interests and voice falls fully under COPPA in the US. The amended rule took effect 2025-06-23 and compliance was required by 2026-04-22. It requires verifiable parental consent (VPC), separate consent for third-party disclosure, a written security program and a written, published retention policy. Voiceprints are now personal information. The audio exception applies only if audio is deleted immediately and nothing else is collected, so a tutor that stores transcripts or audio does not qualify. In Israel, Amendment 13 (in force 2025-08-14) sharply raised enforcement. Minors' data requires guardian consent, and DPO duties may apply. In the UK, the AADC's 15 standards apply to any service likely to be accessed by UK children. Apple's Kids Category bans most third-party analytics and advertising.

### Cited findings: US COPPA (2025 amendments)
- The final rule was published in the Federal Register on 2025-04-22 (FR Doc 2025-05904). Regulated entities had until 2026-04-22 to comply, except for §312.11(d)(1), (d)(4) and (g), which cover safe-harbor programs. — [Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule); [FTC final rule PDF](https://www.ftc.gov/system/files/ftc_gov/pdf/coppa_sbp_1.16_0.pdf)
- The effective date was 2025-06-23, with the compliance deadline at 2026-04-22. — [Hunton](https://www.hunton.com/privacy-and-cybersecurity-law-blog/coppa-rule-amendment-compliance-deadline-approaches); [Toy Association](https://www.toyassociation.org/PressRoom2/News/2026-News/updated-coppa-rule-requirements-take-effect-april-22.aspx)
- Key changes:
  - Separate VPC before disclosing children's data to third parties, for example for targeted advertising.
  - A written comprehensive information security program, scaled to the operator's size and the sensitivity of the data.
  - A written data retention policy, disclosed publicly. Data may be kept only "as long as reasonably necessary" and never indefinitely.
  - Expanded safe-harbor reporting.
  - Sources: [Davis Polk](https://www.davispolk.com/insights/client-update/ftc-prioritizes-coppa-enforcement-new-compliance-obligations-take-effect); [Reinhart](https://www.reinhartlaw.com/news-insights/ftc-amends-the-childrens-online-privacy-protection-rule); [Finnegan](https://www.finnegan.com/en/insights/articles/the-ftcs-updated-coppa-rule-redefining-childrens-digital-privacy-protection.html)
- Personal information now includes "a biometric identifier that can be used for the automated or semi-automated recognition of an individual", including voiceprints and facial templates. The FTC dropped the broader proposed "data derived from voice" language. — [Finnegan](https://www.finnegan.com/en/insights/articles/the-ftcs-updated-coppa-rule-redefining-childrens-digital-privacy-protection.html); [Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule)
- Audio file exception: a child's voice recording may be collected without VPC only if (1) no other personal information is collected, (2) the audio is used solely for the child's specific request, and (3) it is deleted immediately after. Learning tools that log audio, store voice data or use it for model training do not qualify. — [promise.legal edtech COPPA audit guide](https://blog.promise.legal/coppa-2025-amendments-edtech-compliance/); [Usercentrics](https://usercentrics.com/us/knowledge-hub/coppa-compliance/)
- On 2026-02-25 the FTC issued a policy statement limiting enforcement when mixed-audience or general-audience services collect children's data solely to verify age without prior VPC. — [Davis Polk](https://www.davispolk.com/insights/client-update/ftc-prioritizes-coppa-enforcement-new-compliance-obligations-take-effect)

### Cited findings: Israel (Privacy Protection Law, Amendment 13)
- In force since 2025-08-14. It aligns Israeli law more closely with EU standards. Courts may award "exemplary damages" of up to NIS 10,000 for violations, and the Section 11 transparency requirements were expanded. — [Library of Congress Global Legal Monitor](https://www.loc.gov/item/global-legal-monitor/2025-11-17/israel-amendment-to-privacy-protection-law-goes-into-effect/); [IAPP](https://iapp.org/news/a/israel-marks-a-new-era-in-privacy-law-amendment-13-ushers-in-sweeping-reform)
- Amendment 13 substantially increased administrative fines and the enforcement powers of the Privacy Protection Authority (PPA). — [Linklaters Data Protected: Israel](https://www.linklaters.com/en/insights/data-protected/data-protected---israel)
- DPO appointments are mandatory for some organizations, including systematic monitoring and processors of special-category ("especially sensitive") data. The PPA's draft DPO guidance was released 2025-07-23, and enforcement of DPO appointments was reportedly deferred to 2025-10-31. — [ppc.land](https://ppc.land/israels-privacy-authority-publishes-data-protection-officer-guidance-draft/); [DataGuidance Israel](https://www.dataguidance.com/jurisdictions/israel)
- Amendment 13 replaced "sensitive information" with a new defined term for especially sensitive data. Processing minors' data requires the consent of a legal guardian. Excerpts were fragmentary. — [APM Israel Privacy Overview guidance note, Dec 2025](https://www.apm.law/wp-content/uploads/2025/12/Israel-Privacy-Overview-Guidance-Note.pdf)
- Israel has no standalone children's privacy statute. Minors' consent follows the general legal-capacity rules. — [IDI analysis of Amendment 13](https://www.idi.org.il/media/30906/reforming-privacy-law-in-israel-assessing-amendment-13-and-what-it-still-fails-to-cover.pdf)
- One less-authoritative commentary says databases of more than 100,000 people that include minors' data must be notified to the PPA. Not verified. — [globallawexperts](https://globallawexperts.com/israels-privacy-reforms-bite-2026-expanded/)
- The PPA reportedly published draft guidance on AI systems in April 2025. Final status unclear. — [theleveragedyears (secondary)](https://www.theleveragedyears.com/ai-regulation-news/israel-ppa-amendment-13-ai-enforcement-2026)

### Cited findings: UK, EU and app stores
- The UK Children's Code (AADC) has 15 standards. 5Rights says the ICO has not yet fined anyone under it and calls for holistic enforcement. — [5Rights](https://5rightsfoundation.com/the-age-appropriate-design-code-can-protect-children-from-ai-harms-if-properly-enforced/)
- The Data (Use and Access) Act process would require the ICO to produce an EdTech code of practice and an AI/ADM code. ICO 2026 priorities mention future work on an edtech code and on children within the AI code. — [UK Parliament bill briefing](https://bills.parliament.uk/publications/59632/documents/6176); [privacybuilt 2026 ICO priorities](https://privacybuilt.com/regulatory-pulse/uk-ico-childrens-code-strategy-update-2026)
- A UK DfE consultation proposes EdTech and AI safety certification, under which high-risk children's-data suppliers would need a DPIA and compliance with ICO codes. — [captaincompliance](https://captaincompliance.com/education/uk-dfe-ai-edtech-certification-consultation/)
- Apple App Review Guideline 1.3 (Kids Category): apps should not include third-party analytics or third-party advertising. Narrow exceptions exist for analytics that collect no IDFA or identifiable information, and for contextual ads from services with human-reviewed creatives. Developers report rejections, with Firebase needing a no-IDFA configuration. — [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/); [Apple Developer Forums thread](https://developer.apple.com/forums/thread/130863)

### Inferences
- Architecture implications:
  - The parent is the account holder and the child has a sub-profile with no email.
  - Use a VPC flow, for example a card check or signed consent. Credit-card VPC is a standard COPPA method, but this is general knowledge not verified here.
  - Separate consent toggles for each third-party processor: LLM vendor, TTS vendor, voice vendor, analytics.
  - Contracts with LLM and voice vendors that give zero data retention and no training on inputs.
  - Configure voice-conversation audio retention to zero or short, or obtain VPC covering voice explicitly.
  - Do not create voiceprints. Do not log raw audio unless a parent opts in.
  - A written security program and retention schedule, a DPIA, a privacy notice written for parents and a child-friendly notice.
  - In Israel, register or notify the database, assess whether a DPO is needed, and host or transfer data in line with Israel's cross-border rules.
- Free-text "interests" can be personal information too, for example the child's school, friends' names or a sibling's name. Interest capture should therefore be constrained (pick lists plus moderated free text) and should never carry identifiers into LLM prompts.
- The current prototype's tutor uses ElevenLabs conversational agents, which by default store conversation transcripts and audio on the vendor side. It must be reconfigured for a multi-family product.
- The prototype also embeds YouTube videos, with parent approval. In the Apple Kids Category and under COPPA, third-party embeds with trackers are a risk. Use youtube-nocookie or self-hosted video.

### Gaps
- No primary text was retrieved for Israeli Amendment 13's minors-specific provisions, the exact administrative fine amounts, or any PPA guidance specific to children. Check gov.il/PPA and a local privacy lawyer.
- Not verified in this session: the COPPA civil penalty amount per violation (widely reported at about $53K in 2025, inflation-adjusted yearly), GDPR Article 8 digital-consent ages (13 to 16 by member state; UK 13), and EU AI Act obligations for AI used with minors in education.
- Google Play "Designed for Families" and Teacher Approved policies were not researched.
- No guidance was found on biometric or "voice" data under Israeli law specifically.

---

## 4. Engineering scope, team, timeline and budget

### Takeaway
A credible multi-family MVP of about 50 to 200 families is a 3 to 6 month effort for a 2 to 4 person team, or a solo founder with AI coding plus part-time help. It must include accounts, VPC, parent onboarding of interests and goals, a templated generation pipeline with judge, nikud and parent preview, a learner model ported from the prototype, and basic analytics. A market-ready product adds native apps, store compliance, moderation operations, security and privacy programs, content QA staffing, payments and support. That is typically a 6 to 10 person team over 12 to 18 months, matching a $1.2M to $2M edtech seed round. The hard parts are content quality at scale (Hebrew plus nikud plus facts), compliance, and voice economics, not the web app.

### Cited findings
- Edtech seed round medians differ by tracker: about $1.2M over 309 seed rounds (Nov 2025 to Oct 2026), $1.63M over 132 rounds, and $2.0M (interquartile range $590K to $4.0M) over 24 months. — [FundingWatcher](https://fundingwatcher.com/data/edtech-startup-funding/); [NewMarketPitch](https://newmarketpitch.com/blogs/news/edtech-funding-trends); [FundedIQ](https://fundediq.co/funded-startups-education-seed/)
- Sparkli (interactive AI learning for children) raised a $5M seed in January 2026. — [FundingWatcher / fundedstartupsdaily via search](https://www.fundedstartupsdaily.com/raises/edtech/)
- Prototype facts (local repo, 2026-12-12):
  - Stack: Next.js 15.5, React 19.1, Supabase JS 2.119, @elevenlabs/client 1.40, web-push.
  - About 19.8K lines of JS/TS across app, lib, components and scripts.
  - The game engine `lib/game/engine.js` is about 4.8K lines.
  - Content lives in JS modules (`lib/game/seasons/*.js`, a 1.4K-line `manifest.js`), not in the database.
  - The Supabase schema (`0001_init.sql`) already has `families`, `family_members`, `children`, `game_states`, `events`, ticket ledger and redemptions, with about 23 RLS and policy statements.
  - API routes: `tts`, `tutor`, `nikud`, `push`, `cron`, `notify`.
  - Modules already exist for `learner.js` (adaptive profile), `review.js` (spaced repetition), `practice.js` and `times.js`.

### Inferences (scope breakdown, my estimates)
- MVP components and rough effort:
  1. Multi-tenant accounts, VPC and consent ledger, parent and child profiles: 3 to 5 weeks. The Supabase family tables and RLS are a head start.
  2. Parent and child "co-build" onboarding to pick interests, goals and level, with a moderated interest taxonomy: 2 to 3 weeks.
  3. Content schema migration. Move episodes and exercises from JS files to a versioned JSON schema in the database or storage so that generated content can be loaded per child: 3 to 4 weeks. This is the critical refactor.
  4. Generation pipeline. Prompt templates built from SEASON_BRIEF, the LLM call, schema validation (reusing validate-season), a judge model, nikud via Dicta with a diff, TTS rendering, and a parent preview and approve step. Queue and batch jobs: 6 to 10 weeks.
  5. Learner model generalization: per-skill mastery, item difficulty and spaced repetition across children, plus feeding mastery into generation prompts: 3 to 5 weeks.
  6. Moderation and safety: input filters, output classifiers, a report button, an admin review console, incident logging: 2 to 4 weeks.
  7. Analytics, privacy-safe and first-party only: 1 to 2 weeks.
  8. Billing and voice-minute metering: 1 to 2 weeks.
- MVP total: about 5 to 9 months of person-effort.
  - Solo with AI assistance: about 6 to 9 calendar months.
  - With 2 to 3 engineers plus a part-time Hebrew educator and editor: about 3 to 5 months.
  - Budget (Israel salaries, inferred): $150K to $400K including legal setup.
- Market-ready: native iOS/Android or PWA with store compliance, a full privacy program (DPIA, DPO or outsourced DPO, COPPA VPC vendor, possibly a safe-harbor membership), pedagogy validation against the Ministry of Education curriculum and efficacy pilots, a content QA team, customer support, localization (English and math tracks), and security (pen test, SOC2-lite).
  - Team: about 6 to 10 people (3 to 5 engineers, 1 product/design, 1 to 2 content and pedagogy, part-time legal and compliance).
  - Duration: 12 to 18 months, consuming a typical $1.2M to $2M seed.
- Hardest parts, ranked:
  1. Hebrew content quality at scale: nikud, readability levelling and factual accuracy without per-episode human editing.
  2. Keeping per-child stories coherent over time: memory, continuity and the arc.
  3. Compliance across the US, Israel and UK/EU, especially voice and LLM vendors as third parties.
  4. Voice-tutor unit economics.
  5. Proving learning efficacy to parents.

### Gaps
- No sourced benchmarks were found for edtech MVP cost, team size or time-to-market. The estimates above are inferences.
- No public post-mortems or engineering blogs were found from Hebrew-language edtech companies on generated content.

---

## 5. What can realistically be reused from the prototype

### Takeaway
Most of the game's experience and pedagogy layer is reusable: the engine, exercise types, economy, learner model, spaced repetition, TTS, nikud QA scripts and parent dashboard. So is the Supabase family schema. The writing brief is effectively a ready-made generation prompt spec. What is not reusable as-is: content hard-coded in JS modules, family-specific logic and names, the real podcaster's persona and likeness, and the ElevenLabs agent setup with default data retention.

### Cited findings (local repo inspection, 2026-12-12)
- Reusable mostly as-is:
  - Engine and mini-games (`engine.js`, `runner.js`, `duel.js`, `arena.js`, `kgames.js`).
  - Economy (`store.js`, `rewards.js`, `money.js`, wheel and hidden gems).
  - Adaptive modules (`learner.js`, `practice.js`, `times.js`, `review.js` for spaced repetition, `english.js`, `envocab.js`).
  - Audio and TTS route.
  - Parent admin (`app/admin/[childId]/page.tsx`, about 611 lines).
  - Onboarding wizard, push notifications.
  - Validation and nikud tooling (`scripts/validate-season.mjs`, `validate-ling.mjs`, `nikud-check.py`, `build-season-manifest.mjs`).
- Content brief: `docs/SEASON_BRIEF.md` defines audience (grades 2 to 4, slow nikud reading), voice, "real facts only", gentle treatment of violence, and the cross-season arc, with `archimedes.js` as the gold-standard example. Both convert directly into a system prompt and few-shot example.
- The 17 existing worlds × 7 episodes can serve as a golden evaluation set and as few-shot examples for the generator and judge.
- Rights and IP risk: the brief and task history show the narrator is modelled on a real Israeli history podcaster (name, style, and per the task log, his real photo). A commercial product would need a license or an original narrator.

### Inferences
- The biggest refactor is to separate content data from code. Define a typed episode and exercise schema with Zod or JSON Schema, store content per child or per family in the database or object storage, and have the engine render from it.
- Family-specific hard-coding (kids' names, per-child rules such as the ticket and screen-time economy) should become parent-configurable settings.
- The 4.8K-line engine monolith will slow down a multi-developer team. Modularize gradually rather than rewrite.

### Gaps
- Test coverage, accessibility, performance and security posture of the prototype were not audited. RLS policies exist, but no penetration or security review was done here.
