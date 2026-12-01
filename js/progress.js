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
})();
