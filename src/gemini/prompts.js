window.App = window.App || {};
App.prompts = {
  SYS: 'CBSE Class 10 English (184) examiner. Paraphrase NCERT texts; never quote long passages.',
  plan(c) {
    return `Session complete (${c.idx} questions).\nMastery: ${JSON.stringify(c.table)}\nLog: ${JSON.stringify(c.log)}\n${c.note}`;
  },
  generate(p, F) { return `Topic: ${p.topic}. Level: ${p.difficulty}. Create ${F.ask}`; },
  batch(plans) {
    return `Generate ${plans.length} CBSE Class 10 questions in order in \`items\`. Only fill fields needed for each format; keep explanation <=15 words.\n` +
      plans.map((p, i) => `${i + 1}. [${p.format}] ${p.topic} (${p.difficulty}): ${App.formats[p.format].ask}`).join('\n');
  },
  grade(q, answer) {
    return `Type: ${q.f}. Task: ${JSON.stringify(q.a)}\nStudent: ${answer}\nScore 0-10 on content, format, fluency, accuracy, word limit; correct=(score>=6). feedback: 2-3 short sentences naming exact errors. improved: stronger version of student's text. skill: short label. upgrades: 0-3 plain phrases -> better Class 10 phrasing (same meaning/grammar, 'why' <12 words); skip if already strong.`;
  }
};
