/* Дополнительные ситуации и вопросы с несколькими правильными ответами. */
(function () {
  "use strict";
  const choice = (prompt, options, answer, explanation) => ({ type: "choice", prompt, options, answer, explanation });
  const multi = (prompt, options, answers, explanation) => ({ type: "multi", prompt, options, answers, explanation });
  const extra = {
  };
})();
