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
test('миссии требуют выполнения всех условий, начальные состояния не побеждают', () => {
  const solutions = {
    intro: { text: true, image: true, control: true, tried: true }, graphics: { zoom: 300, left: 'raster', right: 'vector' },
    images: { photo: 'JPEG', sticker: 'PNG', logo: 'SVG' }, sound: { frequency: 440, amplitude: 30 },
    'audio-formats': { format: 'mp3', bitrate: 128 }, video: { fps: 30 }, codecs: { container: 'MP4', video: 'H.264', audio: 'AAC' },
    animation: { start: 10, middle: 50, end: 90 }
  };
  for (const [id, solution] of Object.entries(solutions)) {
    assert.equal(missions.criteria(id, missions.normalize(id, null)).every(c => c.ok), false, id);
    assert.equal(missions.criteria(id, missions.normalize(id, solution)).every(c => c.ok), true, id);
  }
  assert.equal(missions.criteria('video', { fps: 31 }).every(c => c.ok), false);
  assert.equal(missions.criteria('video', { fps: 23 }).every(c => c.ok), false);
  assert.equal(missions.criteria('sound', { frequency: 480, amplitude: 30 }).every(c => c.ok), false);
  assert.equal(missions.audioSize({ format: 'mp3', bitrate: 128 }), 960);
  assert.equal(missions.criteria('audio-formats', { format: 'mp3', bitrate: 64 }).every(c => c.ok), false);
  assert.equal(missions.criteria('audio-formats', { format: 'aac', bitrate: 144 }).every(c => c.ok), false);
});
test('мультивыбор отклоняет лишние, повторные и пропущенные ответы', () => {
  const q = course.lessons[0].questions[5];
  assert.equal(progress.isCorrect(q, [3, 0, 1]), true);
  for (const selection of [[0, 1], [0, 1, 2, 3], [0, 0, 1], ['0', '1', '3']]) assert.equal(progress.isCorrect(q, selection), false);
});
test('миграция сохраняет старые баллы, знаменатели и открытые темы', () => {
  const old = { scores: { intro: 3, graphics: 2, images: 3 }, finalBest: null, session: { step: 'quiz' } };
  const saved = progress.normalize(old, course);
  assert.equal(progress.xp(saved), 140);
  assert.deepEqual(clone(saved.scoreTotals), { intro: 3, graphics: 3, images: 3 });
  assert.equal(saved.session, null);
  assert.deepEqual(clone(progress.normalize(saved, course)), clone(saved));
  const final = progress.normalize({ scores: {}, finalBest: 8 }, course);
  assert.equal(final.finalTotal, 10);
  assert.equal(progress.xp(final), 50);
  final.finalTotal = 18; final.finalBest = 14;
  assert.equal(progress.xp(final), 0);
  final.finalBest = 15;
  assert.equal(progress.xp(final), 50);
});
test('XP миссии начисляется единожды и сохраняется после восстановления', () => {
  const p = progress.normalize(null, course);
  p.labs.intro = missions.normalize('intro', { text: true, completed: true });
  assert.equal(progress.xp(p), 30);
  p.labs.intro.completed = true;
  assert.equal(progress.xp(progress.normalize(p, course)), 30);
  assert.equal(progress.isBetter(3, 6, 2, 3), false);
  assert.equal(progress.isBetter(4, 6, 2, 3), true);
  assert.equal(progress.isBetter(0, 6, undefined, undefined), true);
});
test('повреждённые данные и невозможные параметры отбрасываются', () => {
  const p = progress.normalize({ version: 2, scores: { intro: 999, graphics: -1 }, scoreTotals: { intro: 6, graphics: 6 }, finalBest: '18', finalTotal: 18, labs: { sound: { frequency: Infinity, amplitude: '<script>', completed: 'yes' } } }, course);
  assert.equal(Object.keys(p.scores).length, 0);
  assert.equal(p.finalBest, null);
  assert.equal(p.labs.sound.frequency, 220);
  assert.equal(p.labs.sound.amplitude, 70);
  assert.equal(p.labs.sound.completed, false);
});
test('попытка восстанавливается только при согласованных индексах и ответах', () => {
  const session = { version: 2, kind: 'lesson', id: 'intro', step: 'quiz', questionIndex: 0, answers: [], feedback: null, selected: 1 };
  assert.equal(progress.validSession(session, course), true);
  assert.equal(progress.validSession({ ...session, version: 1 }, course), false);
  assert.equal(progress.validSession({ ...session, answers: [1] }, course), false);
  assert.equal(progress.validSession({ ...session, selected: 999 }, course), false);
  assert.equal(progress.validSession({ ...session, answers: [1], feedback: { correct: true } }, course), true);
  assert.equal(progress.validSession({ ...session, answers: [0], feedback: { correct: false } }, course), false);
});
