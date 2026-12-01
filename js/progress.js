/* Чистые функции сохранения: старые оценки, новые миссии, проверка попыток. */
(function () {
  "use strict";
  function isCorrect(q, selected) {
    if (q.type === "choice") return selected === q.answer;
    if (!Array.isArray(selected)) return false;
    if (q.type === "multi") return selected.length === q.answers.length && new Set(selected).size === selected.length && q.answers.every(a => selected.includes(a));
    return selected.length === q.pairs.length && q.pairs.every((p, i) => selected[i] === p.right);
  }
  function validSelection(q, selected, answered) {
    if (selected === null) return !answered;
    if (q.type === "choice") return Number.isInteger(selected) && selected >= 0 && selected < q.options.length;
    if (!Array.isArray(selected)) return false;
    if (q.type === "multi") return selected.length <= q.options.length && new Set(selected).size === selected.length && selected.every(v => Number.isInteger(v) && v >= 0 && v < q.options.length) && (!answered || selected.length > 0);
    return selected.length === q.pairs.length && selected.every(v => (!answered && v === "") || q.pairs.some(p => p.right === v));
  }
  function validSession(s, course) {
    if (!s || s.version !== course.version || s.step !== "quiz" || !["lesson", "final"].includes(s.kind)) return false;
    const qs = s.kind === "final" && s.id === "final" ? course.finalQuestions : s.kind === "lesson" ? course.lessons.find(l => l.id === s.id)?.questions : null;
    if (!qs || !Number.isInteger(s.questionIndex) || s.questionIndex < 0 || s.questionIndex >= qs.length || !Array.isArray(s.answers)) return false;
    const answered = s.feedback !== null;
    if (answered && (typeof s.feedback?.correct !== "boolean" || s.feedback.correct !== isCorrect(qs[s.questionIndex], s.selected))) return false;
    return s.answers.length === s.questionIndex + Number(answered) && s.answers.every(v => v === 0 || v === 1) && (!answered || s.answers.at(-1) === Number(s.feedback.correct)) && validSelection(qs[s.questionIndex], s.selected, answered);
  }
  function normalize(saved, course) {
    const result = { version: course.version, scores: {}, scoreTotals: {}, labs: {}, finalBest: null, finalTotal: course.finalQuestions.length, session: null };
    if (!saved || typeof saved !== "object") return result;
    for (const lesson of course.lessons) {
      const total = saved.version === 2 ? saved.scoreTotals?.[lesson.id] : 3;
      const score = saved.scores?.[lesson.id];
      if ([3, lesson.questions.length].includes(total) && Number.isInteger(score) && score >= 0 && score <= total) { result.scores[lesson.id] = score; result.scoreTotals[lesson.id] = total; }
      if (saved.labs?.[lesson.id]) result.labs[lesson.id] = window.MediaMissions.normalize(lesson.id, saved.labs[lesson.id]);
    }
    const finalTotal = saved.version === 2 ? saved.finalTotal : 10;
    if ([10, course.finalQuestions.length].includes(finalTotal) && Number.isInteger(saved.finalBest) && saved.finalBest >= 0 && saved.finalBest <= finalTotal) { result.finalBest = saved.finalBest; result.finalTotal = finalTotal; }
    if (validSession(saved.session, course)) {
      const s = saved.session, i = course.lessons.findIndex(l => l.id === s.id);
      const unlocked = s.kind === "final" ? course.lessons.every(l => Object.hasOwn(result.scores, l.id)) : i === 0 || Object.hasOwn(result.scores, course.lessons[i - 1]?.id);
      if (unlocked) result.session = { ...s, answers: [...s.answers], selected: Array.isArray(s.selected) ? [...s.selected] : s.selected };
    }
    return result;
  }
  function isBetter(score, total, previous, previousTotal) {
    return previous === undefined || previous === null || score * previousTotal > previous * total || (score * previousTotal === previous * total && total >= previousTotal);
  }
  function xp(progress) {
    return Object.values(progress.scores).reduce((sum, score) => sum + 20 + score * 10, 0) + Object.values(progress.labs).filter(l => l.completed).length * 30 + (progress.finalBest !== null && progress.finalBest >= Math.ceil(progress.finalTotal * .8) ? 50 : 0);
  }
  window.MediaProgress = { normalize, validSession, isCorrect, isBetter, xp };
})();
