# Plan
AI decides, code constrains. Gemini plans, writes, marks and suggests sharper wording. Code builds mastery numbers, validates every output and enforces limits.

1. Boot: load history, build mastery per format, topic and skill.
2. Plan: Gemini gets mastery, session log, section counts and blueprint weights. Guardrails reject unknown formats, a repeat of format and topic within 3 questions, or a full section. One replan, then a code fallback that picks only a format.
3. Generate: forced tool call, schema and semantic validation, 2 tries, then replan with the format excluded.
4. Prefetch next question while the student reads feedback.
5. Grade: forced `grade_answer` call. Borderline writing (5-6) is marked twice and averaged. Optional `upgrades` (plain word to advanced word) added when the AI judges they help.
6. Mastery: m += 0.4 * (score/10 - m). Level: easy < 0.4 <= board < 0.75 <= hard.
7. Stop: min 6, max 12, AI ends early with a summary.

Open items: `passage` format for the 20 Reading marks, a key proxy server if shared beyond one family, contract tests against the live model.
