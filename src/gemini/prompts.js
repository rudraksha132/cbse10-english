window.App = window.App || {};
App.prompts = {
  SYS: 'You are a CBSE Class 10 English examiner and tutor (code 184, NCERT First Flight and Footprints Without Feet). Never quote long passages from the books; paraphrase. Always answer by calling the provided function.',
  plan(c) {
    return `${App.SYLLABUS}\n\nYou run an adaptive practice session.\nMastery so far (m = 0..1 moving average, n = samples): ${JSON.stringify(c.table)}\nThis session so far: ${JSON.stringify(c.log)}\nSection counts this session: ${JSON.stringify(c.counts)}. Blueprint weights: ${JSON.stringify(c.weights)}.\nQuestions asked: ${c.idx}. Choose the next question: follow the blueprint weights, target weak formats, topics and skills, avoid repeating a format and topic from the last 3, raise difficulty as mastery rises. First session: mixed diagnostic. ${c.note}`;
  },
  generate(p, F) { return `Topic: ${p.topic}. Difficulty: ${p.difficulty}. Create ${F.ask}`; },
  grade(q, answer) {
    return `Question type: ${q.f}. Question data (any answer key is a draft; use your own judgement if it is wrong): ${JSON.stringify(q.a)}\nStudent answer: ${answer}\nMark like a CBSE examiner. Objective items: correct true or false, score 0 or 10. Writing: score 0-10 on content, format, fluency, accuracy and word limit; correct=true if score>=6. feedback: two or three short sentences naming the exact errors. improved: for writing, a corrected or stronger version of the student's own text, else empty. skill: short label of the skill tested.\nupgrades: decide yourself whether to include them. Add 1-3 only when a plain word or phrase (from the student's writing, or for objective items from the question sentence or key) has a clearly better Class 10 board-level replacement with the same meaning and grammar. Skip when wording is already strong or nothing fits. Never more than 3. 'why' under 12 words.`;
  }
};
