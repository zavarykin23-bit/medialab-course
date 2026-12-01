/* Чистые функции сохранения: старые оценки, новые миссии, проверка попыток. */
(function () {
  "use strict";
  function isCorrect(q, selected) {
    if (q.type === "choice") return selected === q.answer;
    if (!Array.isArray(selected)) return false;
    if (q.type === "multi") return selected.length === q.answers.length && new Set(selected).size === selected.length && q.answers.every(a => selected.includes(a));
    return selected.length === q.pairs.length && q.pairs.every((p, i) => selected[i] === p.right);
  }
})();
