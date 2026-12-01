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
})();
