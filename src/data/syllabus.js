window.App = window.App || {};
// CBSE Class 10 English (184). Verify the exact 2026-27 pattern in the official sample paper (cbseacademic.nic.in).
App.SYLLABUS = `Paper: 80 marks, 3 hours. Section A Reading 20 (discursive passage, case-based passage with data). Section B Writing and Grammar 20 (formal letter, analytical or descriptive paragraph, diary or story; grammar: determiners, tenses, modals, subject-verb concord, reported speech, editing, gap filling). Section C Literature 40 (reference to context, short answers, long answers).
First Flight prose: A Letter to God; Nelson Mandela: Long Walk to Freedom; Two Stories about Flying; From the Diary of Anne Frank; Glimpses of India; Mijbil the Otter; Madam Rides the Bus; The Sermon at Benares; The Proposal.
First Flight poems: Dust of Snow; Fire and Ice; A Tiger in the Zoo; How to Tell Wild Animals; The Ball Poem; Amanda!; The Trees; Fog; The Tale of Custard the Dragon; For Anne Gregory.
Footprints Without Feet: A Triumph of Surgery; The Thief's Story; The Midnight Visitor; A Question of Trust; Footprints Without Feet; The Making of a Scientist; The Necklace; Bholi; The Book That Saved the Earth.`;
// Mark weights per section. Sections with no format yet (reading) are skipped and the rest renormalised.
App.BLUEPRINT = { reading: 20, grammar: 10, writing: 10, literature: 40 };
App.LIMITS = { min: 6, max: 12 };
