const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const ctx = vm.createContext({ window: {} });
for (const file of ['data', 'extra-questions', 'missions', 'progress']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', file + '.js'), 'utf8'), ctx);
const { COURSE_DATA: course, MediaMissions: missions, MediaProgress: progress } = ctx.window;
const clone = x => JSON.parse(JSON.stringify(x));

test('9 уроков по 6 вопросов, финал 18: ответы валидны и имеют объяснения', () => {
  assert.equal(course.lessons.length, 9);
  assert.equal(course.finalQuestions.length, 18);
  for (const lesson of course.lessons) {
    assert.equal(lesson.questions.length, 6);
    assert.ok(missions.definitions[lesson.id]);
    for (const q of lesson.questions) {
      assert.ok(q.explanation.length > 20);
      const answer = q.type === 'choice' ? q.answer : q.type === 'multi' ? q.answers : q.pairs.map(p => p.right);
      assert.equal(progress.isCorrect(q, answer), true, q.prompt);
      assert.equal(progress.isCorrect(q, q.type === 'choice' ? -1 : []), false);
      if (q.type === 'multi') assert.ok(q.answers.every(a => a >= 0 && a < q.options.length));
    }
  }
});
