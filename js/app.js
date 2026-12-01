(function () {
  "use strict";

  const course = window.COURSE_DATA;
  const root = document.getElementById("app");
  const storageKey = "medialab.progress.v1";
  const totalLessons = course.lessons.length;
  const nihiImages = {
    idle: "assets/nihi/idle.png",
    think: "assets/nihi/think.png",
    cheer: "assets/nihi/cheer.png",
    support: "assets/nihi/support.png"
  };
  let progress = loadProgress();
  let cleanupMission = null;

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      return window.MediaProgress.normalize(saved, course);
    } catch {
      return window.MediaProgress.normalize(null, course);
    }
  }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
    catch { /* Приложение остаётся доступным, если хранилище браузера отключено. */ }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function lessonById(id) { return course.lessons.find((lesson) => lesson.id === id); }
  function completedCount() { return course.lessons.filter((lesson) => Object.hasOwn(progress.scores, lesson.id)).length; }
  function finalUnlocked() { return completedCount() === totalLessons; }
  function completionPercent() { return Math.round(((completedCount() + (progress.finalBest === null ? 0 : 1)) / (totalLessons + 1)) * 100); }
  function xp() {
    return window.MediaProgress.xp(progress);
  }
  function level() { return Math.floor(xp() / 100) + 1; }
  function lessonUnlocked(index) { return index === 0 || Object.hasOwn(progress.scores, course.lessons[index - 1].id); }
  function nextLesson() { return course.lessons.find((lesson) => !Object.hasOwn(progress.scores, lesson.id)); }
  function icon(name) {
    const paths = {
      home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z"/>',
      map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/>',
      trophy: '<path d="M8 3h8v8a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 3v4m-4 2h8"/>',
      arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
      bolt: '<path d="m13 2-9 11h7l-1 9 10-12h-7V2Z"/>',
      book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4V4Zm16 0h-3a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h3V4Z"/>',
      bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4V4Z"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
    };
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  }

  function navigate(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function shell(content, active) {
    const count = completedCount();
    const totalXp = xp();
    return `<div class="app-shell">
      <aside class="sidebar">
        <a class="brand" href="#/home" aria-label="МедиаЛаб — главная"><span class="brand-mark">✦</span><span>медиа<span class="brand-accent">лаб</span><small>УЧИСЬ И СОЗДАВАЙ</small></span></a>
        <div class="sidebar-label">ТВОЁ ПРОСТРАНСТВО</div>
        <nav class="nav" aria-label="Основная навигация">
          <a href="#/home" class="nav-link ${active === "home" ? "active" : ""}" ${active === "home" ? 'aria-current="page"' : ""}>${icon("home")}<span>Главная</span></a>
          <a href="#/lessons" class="nav-link ${active === "lessons" ? "active" : ""}" ${active === "lessons" ? 'aria-current="page"' : ""}>${icon("map")}<span>Мой путь</span><span class="nav-count">${count}/${totalLessons}</span></a>
          <a href="#/final" class="nav-link ${active === "final" ? "active" : ""}" ${active === "final" ? 'aria-current="page"' : ""}>${icon("trophy")}<span>Финал</span></a>
          <a href="#/media" class="nav-link ${active === "media" ? "active" : ""}" ${active === "media" ? 'aria-current="page"' : ""}>${icon("book")}<span>Медиатека</span></a>
          <a href="#/handbook" class="nav-link ${active === "handbook" ? "active" : ""}" ${active === "handbook" ? 'aria-current="page"' : ""}>${icon("bookmark")}<span>Справочник</span></a>
        </nav>
        <div class="sidebar-bottom"><div class="level-badge"><span class="level-icon">${icon("bolt")}</span><span><strong>Уровень ${level()}</strong><small>${totalXp} XP собрано</small></span></div><div class="mini-progress"><span style="width:${totalXp % 100}%"></span></div><p>До следующего уровня: ${100 - totalXp % 100} XP</p></div>
      </aside>
      <div class="workspace"><header class="topbar"><div class="topbar-title"><span class="eyebrow">КУРС · ВАРИАНТ №25</span><span>Мультимедийные технологии</span></div><div class="topbar-right"><span class="topbar-reward">${icon("bolt")} ${totalXp} XP</span><span class="topbar-progress">${icon("trophy")} ${completionPercent()}%</span><span class="avatar" aria-label="Уровень ${level()}">${level()}</span></div></header><main id="main-content" class="main-content">${content}</main><footer class="footer">МедиаЛаб · Курсовой проект · Вариант №25</footer></div>
    </div>`;
  }

  function progressBar(value, label = "Прогресс") {
    return `<div class="progress-track" role="progressbar" aria-label="${escapeHtml(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><span style="width:${value}%"></span></div>`;
  }

  function nihiCompanion(mood, message, variant = "quiz") {
    const safeMood = Object.hasOwn(nihiImages, mood) ? mood : "idle";
    return `<figure class="nihi-companion nihi-${safeMood} nihi-${variant}"><div class="nihi-stage"><span class="nihi-glow" aria-hidden="true"></span><img src="${nihiImages[safeMood]}" alt="Нихи — аниме-наставница в тёмном берете и кожаной куртке" width="220" height="330"><span class="nihi-star nihi-star-one" aria-hidden="true">✦</span><span class="nihi-star nihi-star-two" aria-hidden="true">✧</span></div><figcaption role="status" aria-live="polite"><strong>Нихи</strong><span>${escapeHtml(message)}</span></figcaption></figure>`;
  }

  function renderHome() {
    const next = course.lessons.find(l => lessonUnlocked(l.number - 1) && !progress.labs[l.id]?.completed) || nextLesson();
    const target = next ? `#/lesson/${next.id}/overview` : "#/final";
    const cta = next ? "Открыть миссию" : progress.finalBest === null ? "Пройти финальный тест" : "Повторить финальный тест";
    return shell(`<section class="journey-hero"><div class="journey-hero-copy"><span class="hero-tag">✦ СОБЕРИ СВОЮ МЕДИАСТУДИЮ</span><h1>Учиться —<br><em>это приключение!</em></h1><p>${next ? `Следующая миссия с Нихи — «${escapeHtml(window.MediaMissions.definitions[next.id].title)}». Создавай, экспериментируй и открывай, как работают мультимедиа.` : "Все уроки позади! Впереди итоговый тест, который покажет, чему ты научился."}</p><a class="button hero-button" href="${target}">${cta} ${icon("arrow")}</a><span class="hero-confetti hero-confetti-one" aria-hidden="true">✦</span><span class="hero-confetti hero-confetti-two" aria-hidden="true">✧</span></div><div class="hero-mascot-wrap nihi-idle"><span class="mascot-orbit orbit-a"></span><span class="mascot-orbit orbit-b"></span><img class="hero-mascot" src="${nihiImages.idle}" alt="Нихи — аниме-наставница в берете и чёрной кожаной куртке приветствует ученика" width="300" height="450"><span class="mascot-name">Привет, я Нихи! ✨</span><span class="hero-nihi-star" aria-hidden="true">✦</span></div></section>
      <section class="reward-strip" aria-label="Твой прогресс"><div class="reward-item"><span class="reward-emoji">⚡</span><div><strong>${xp()} XP</strong><small>очков опыта</small></div></div><div class="reward-item"><span class="reward-emoji">✦</span><div><strong>${level()} уровень</strong><small>растём вместе</small></div></div><div class="reward-item"><span class="reward-emoji">🏆</span><div><strong>${completionPercent()}%</strong><small>курс пройден</small></div></div></section>
      <section class="studio-collection" aria-label="Коллекция инструментов"><div><strong>Твоя студия · ${Object.values(progress.labs).filter(l => l.completed).length} / 9 открытий</strong><p>Каждая миссия добавляет новый инструмент</p></div><div class="studio-stamps">${course.lessons.map(l => `<span class="${progress.labs[l.id]?.completed ? "earned" : ""}" title="${escapeHtml(window.MediaMissions.definitions[l.id].title)}" aria-label="${escapeHtml(l.title)}: ${progress.labs[l.id]?.completed ? "освоено" : "впереди"}">${l.icon}</span>`).join("")}</div></section>
      <div class="journey-layout"><section class="path-section" aria-labelledby="path-heading"><div class="path-section-head"><div><span class="eyebrow purple">ШАГ ЗА ШАГОМ К ЦЕЛИ</span><h2 id="path-heading">Твой учебный путь</h2><p>Игровая миссия → открытие → проверка знаний.</p></div><span class="path-count">${completedCount()} / ${totalLessons} уроков</span></div>${journeyPath()}</section><aside class="journey-aside" aria-label="Сводка курса"><div class="aside-progress-card"><span class="aside-kicker">ТВОЙ ПРОГРЕСС</span><div class="aside-progress-number">${completionPercent()}<small>%</small></div>${progressBar(completionPercent(), "Прохождение курса")}<p>Уже пройдено ${completedCount()} из ${totalLessons} уроков. Продолжай в своём темпе!</p></div><div class="aside-tip"><span class="aside-tip-star">✦</span><strong>Совет от Нихи</strong><p>Ошибки помогают учиться. Каждый урок можно пройти ещё раз и улучшить результат.</p></div></aside></div>`, "home");
  }

  function journeyNode(lesson, isFinal = false) {
    const index = isFinal ? totalLessons : lesson.number - 1;
    const done = isFinal ? progress.finalBest !== null : Object.hasOwn(progress.scores, lesson.id);
    const unlocked = isFinal ? finalUnlocked() : lessonUnlocked(index);
    const state = done ? "done" : unlocked ? "current" : "locked";
    const status = done ? "Пройден" : unlocked ? "Доступен" : "Закрыт";
    const label = isFinal ? "ФИНАЛЬНЫЙ ЭТАП" : `УРОК ${String(lesson.number).padStart(2, "0")} · ${lesson.duration} МИН`;
    const title = isFinal ? "Итоговый тест" : lesson.title;
    const subtitle = isFinal ? "Проверь знания по всему курсу" : lesson.subtitle;
    const symbol = done ? icon("check") : unlocked ? isFinal ? "🏆" : escapeHtml(lesson.icon) : icon("lock");
    const body = `<span class="path-node" aria-hidden="true">${symbol}</span><span class="path-card"><span class="path-card-overline">${label}</span><strong>${escapeHtml(title)}</strong><span class="path-card-subtitle">${escapeHtml(subtitle)}</span><span class="path-status">${status}${unlocked ? ` ${icon("arrow")}` : ""}</span></span>`;
    const className = `path-step ${state} ${isFinal ? "final-step" : ""}`;
    return unlocked ? `<a class="${className}" href="${isFinal ? "#/final" : `#/lesson/${lesson.id}`}" aria-label="${escapeHtml(title)} — ${status}">${body}</a>` : `<div class="${className}" aria-label="${escapeHtml(title)} — ${status}">${body}</div>`;
  }

  function journeyPath() {
    const chapters = [
      { title: "Первые открытия", note: "Графика и основы мультимедиа", lessons: course.lessons.slice(0, 3), number: "01" },
      { title: "Звук и движение", note: "От аудио до цифрового видео", lessons: course.lessons.slice(3, 6), number: "02" },
      { title: "Собери всё вместе", note: "Кодеки, анимация и практика", lessons: course.lessons.slice(6, 9), number: "03" }
    ];
    return `<div class="journey-path">${chapters.map((chapter) => `<div class="path-chapter"><div class="chapter-banner"><span class="chapter-number">${chapter.number}</span><span><small>ГЛАВА ${chapter.number}</small><strong>${chapter.title}</strong><em>${chapter.note}</em></span><span class="chapter-spark" aria-hidden="true">✦</span></div><div class="path-steps">${chapter.lessons.map((lesson) => journeyNode(lesson)).join("")}</div></div>`).join("")}<div class="path-finale">${journeyNode(null, true)}</div></div>`;
  }

  function renderLessons() {
    return shell(`<section class="map-hero"><div><span class="hero-tag">✦ ТВОЙ МАРШРУТ</span><h1>Шаг за шагом<br>к новым знаниям</h1><p>Исследуй девять инструментов студии: от первой открытки до собственной анимации.</p><div class="map-hero-progress"><strong>${completionPercent()}% пути пройдено</strong>${progressBar(completionPercent(), "Прогресс на карте")}</div></div><img class="nihi-map-image" src="${nihiImages.idle}" alt="Нихи сопровождает тебя на учебном пути" width="200" height="300"><span class="nihi-map-spark" aria-hidden="true">✦</span></section><div class="map-layout"><section class="path-section" aria-label="Путь по урокам">${journeyPath()}</section><aside class="journey-aside"><div class="aside-progress-card"><span class="aside-kicker">МОИ ДОСТИЖЕНИЯ</span><div class="aside-achievement">⚡ <strong>${xp()} XP</strong></div><div class="aside-achievement">✦ <strong>Уровень ${level()}</strong></div><div class="aside-achievement">✓ <strong>${completedCount()} из ${totalLessons} уроков</strong></div></div><div class="aside-tip"><span class="aside-tip-star">✦</span><strong>От Нихи</strong><p>Выбирай подсвеченный этап. Закрытые темы станут доступны после мини-теста.</p></div><button class="reset-button" type="button" data-action="reset">Сбросить прогресс</button></aside></div>`, "lessons");
  }

  function renderLesson(lesson, forceOverview = false) {
    if (!lessonUnlocked(lesson.number - 1)) return renderLessons();
    const session = progress.session?.kind === "lesson" && progress.session.id === lesson.id ? progress.session : null;
    if (session && !forceOverview) return renderQuiz(lesson.title, lesson.questions, "lesson", lesson.id);
    const done = Object.hasOwn(progress.scores, lesson.id);
    const missionDone = progress.labs[lesson.id]?.completed;
    const canTest = done || missionDone;
    const theory = lesson.theory.map((block, i) => `<article class="theory-card"><span class="theory-number">${String(i + 1).padStart(2, "0")}</span><div><h3>${escapeHtml(block.title)}</h3><p>${escapeHtml(block.text)}</p></div></article>`).join("");
    return shell(`<a class="back-link" href="#/lessons">← Назад в студию</a><div class="lesson-header"><span class="lesson-icon big ${lesson.accent}">${escapeHtml(lesson.icon)}</span><div><span class="eyebrow purple">УРОК ${String(lesson.number).padStart(2, "0")} · ${lesson.duration} МИНУТ</span><h1>${escapeHtml(lesson.title)}</h1><p>${escapeHtml(lesson.subtitle)}</p></div></div>
      <div class="lesson-steps" aria-label="Этапы урока"><span>01 · Игровая миссия ${missionDone ? "✓" : ""}</span><span>02 · Открытие</span><span>03 · Проверка знаний</span></div>
      ${window.MediaMissions.render(lesson.id, progress.labs[lesson.id])}
      <a class="hb-lesson-link" href="#/handbook/${lesson.id}">${icon("book")} <span>Читать главу «${escapeHtml(lesson.title)}»</span><span aria-hidden="true">→</span></a>
      <details class="lesson-reference"><summary>📖 Справочник Нихи — почему это работает?</summary><div class="goal-box">${icon("book")}<div><strong>Что ты узнаешь</strong><span>${escapeHtml(lesson.goal)}</span></div></div><div class="theory-list">${theory}</div>${window.CourseMedia.lesson(lesson.id)}</details>
      <div class="lesson-cta"><div><strong>${session ? "Проверка уже начата" : canTest ? "Закрепим открытие?" : "Сначала выполни миссию"}</strong><span>${canTest ? `${lesson.questions.length} вопросов · выбор, сопоставление и несколько ответов` : "Экспериментируй, затем нажми «Проверить миссию»"}</span></div><button class="button button-primary" type="button" data-action="${session ? "resume-quiz" : "start-lesson"}" data-id="${lesson.id}" ${canTest || session ? "" : "disabled"}>${session ? "Продолжить проверку" : done ? "Повторить проверку" : "Закрепить знания"} ${icon("arrow")}</button></div>`, "lessons");
  }

  function questionHtml(question, selected, answered) {
    if (question.type === "choice" || question.type === "multi") {
      const multiple = question.type === "multi";
      return `<fieldset class="answer-options" ${answered ? "disabled" : ""}><legend class="sr-only">${multiple ? "Выберите все правильные ответы" : "Выберите один ответ"}</legend>${question.options.map((option, index) => {
        const checked = multiple ? Array.isArray(selected) && selected.includes(index) : selected === index;
        return `<label class="answer-option ${checked ? "selected" : ""}"><input type="${multiple ? "checkbox" : "radio"}" name="answer" value="${index}" ${checked ? "checked" : ""}><span class="option-letter">${multiple ? checked ? "✓" : "+" : String.fromCharCode(65 + index)}</span><span>${escapeHtml(option)}</span></label>`;
      }).join("")}</fieldset>`;
    }
    const options = [...question.pairs].reverse().map(pair => pair.right);
    return `<div class="match-rows">${question.pairs.map((pair, index) => `<label class="match-row"><span>${escapeHtml(pair.left)}</span><select data-match="${index}" ${answered ? "disabled" : ""}><option value="">Выберите соответствие</option>${options.map(option => `<option value="${escapeHtml(option)}" ${selected?.[index] === option ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select></label>`).join("")}</div>`;
  }

  function answerText(question) {
    if (question.type === "choice") return question.options[question.answer];
    if (question.type === "multi") return question.answers.map(i => question.options[i]).join("; ");
    return question.pairs.map(pair => `${pair.left} — ${pair.right}`).join("; ");
  }

  function renderQuiz(title, questions, kind, id) {
    const session = progress.session;
    const index = session.questionIndex;
    const question = questions[index];
    const feedback = session.feedback;
    const fraction = Math.round((index / questions.length) * 100);
    const back = kind === "final" ? "#/final/overview" : `#/lesson/${id}/overview`;
    const mood = feedback ? (feedback.correct ? "cheer" : "support") : "think";
    const message = feedback ? (feedback.correct ? "Да! Так держать! ✨" : "Ошибаться нормально. Я рядом!") : "Подумай спокойно, у тебя получится!";
    return shell(`<a class="back-link" href="${back}">← ${kind === "final" ? "К обзору теста" : "К уроку"}</a>
      <div class="quiz-top"><span class="eyebrow purple">${kind === "final" ? "ИТОГОВЫЙ ТЕСТ" : "МИНИ-ТЕСТ · " + escapeHtml(title)}</span><strong>Вопрос ${index + 1} из ${questions.length}</strong></div>
      ${progressBar(fraction, "Выполнение теста")}
      <div class="quiz-layout"><article class="quiz-card"><span class="question-type">${question.type === "match" ? "СОПОСТАВЛЕНИЕ" : question.type === "multi" ? "ВЫБЕРИ ВСЕ ПРАВИЛЬНЫЕ ОТВЕТЫ" : "ОДИН ПРАВИЛЬНЫЙ ОТВЕТ"}</span><h1 tabindex="-1">${escapeHtml(question.prompt)}</h1><form id="answer-form">${questionHtml(question, session.selected, Boolean(feedback))}<div id="form-message" class="form-message" role="alert"></div>${feedback ? `<div tabindex="-1" class="feedback ${feedback.correct ? "correct" : "incorrect"}"><strong>${feedback.correct ? "Верно!" : "Пока не верно"}</strong><p>${escapeHtml(question.explanation)}</p>${!feedback.correct ? `<small>Правильный ответ: ${escapeHtml(answerText(question))}</small>` : ""}</div>` : ""}<div class="quiz-actions">${feedback ? `<button type="button" class="button button-primary" data-action="next-question">${index === questions.length - 1 ? "Посмотреть результат" : "Следующий вопрос"} ${icon("arrow")}</button>` : `<button type="submit" class="button button-primary">Проверить ответ ${icon("arrow")}</button>`}</div></form></article>${nihiCompanion(mood, message)}</div>
      <p class="quiz-note">Ответь на каждый вопрос, чтобы завершить ${kind === "final" ? "тест" : "урок"}. Прогресс теста сохраняется автоматически.</p>`, kind === "final" ? "final" : "lessons");
  }

  function renderFinal(forceOverview = false) {
    if (!finalUnlocked()) return shell(`<a class="back-link" href="#/lessons">← Назад к карте курса</a><div class="locked-page"><span>${icon("lock")}</span><h1>Итоговый тест пока закрыт</h1><p>Заверши все 9 уроков, чтобы открыть проверку знаний.</p><a class="button button-primary" href="#/lessons">Перейти к урокам ${icon("arrow")}</a></div>`, "final");
    if (progress.session?.kind === "final" && !forceOverview) return renderQuiz("Итоговый тест", course.finalQuestions, "final", "final");
    return shell(`<a class="back-link" href="#/lessons">← Назад к карте курса</a><div class="final-intro"><span class="final-intro-icon">${icon("trophy")}</span><span class="eyebrow purple">ФИНАЛЬНЫЙ ЭТАП</span><h1>Итоговый тест</h1><p>${course.finalQuestions.length} вопросов по всем девяти темам. Для успешного прохождения нужно минимум ${Math.ceil(course.finalQuestions.length * .8)} правильных ответов — это не менее 80%.</p><div class="final-facts"><span>${icon("book")} ${course.finalQuestions.length} вопросов</span><span>${icon("clock")} около 15 минут</span><span>${icon("bolt")} +50 XP за успех</span></div>${progress.finalBest !== null ? `<div class="previous-result">Лучший результат: <strong>${progress.finalBest} из ${progress.finalTotal}</strong></div>` : ""}<button class="button button-primary" type="button" data-action="${progress.session?.kind === "final" ? "resume-quiz" : "start-final"}" data-id="final">${progress.session?.kind === "final" ? "Продолжить тест" : progress.finalBest === null ? "Начать тест" : "Пройти ещё раз"} ${icon("arrow")}</button></div>`, "final");
  }

  function renderResult(id) {
    const lesson = lessonById(id);
    if (!lesson || !Object.hasOwn(progress.scores, id)) return renderLessons();
    const score = progress.scores[id];
    const next = course.lessons[lesson.number];
    const target = next ? `#/lesson/${next.id}` : "#/final";
    const action = next ? "Следующий урок" : "К итоговому тесту";
    return shell(`<a class="back-link" href="#/lessons">← Назад к карте курса</a><div class="result-card">${nihiCompanion(score > 0 ? "cheer" : "support", score > 0 ? "Новый этап открыт! Горжусь тобой!" : "Урок пройден. Давай закрепим тему!", "result")}<span class="result-icon">${icon("check")}</span><span class="eyebrow purple">УРОК ЗАВЕРШЁН</span><h1>${escapeHtml(lesson.title)}</h1><p>Тема пройдена, следующая ступень открыта. Отличная работа!</p><div class="result-score"><strong>${score} / ${progress.scoreTotals[id]}</strong><span>правильных ответов · лучший результат</span></div><div class="result-actions"><a class="button button-primary" href="${target}">${action} ${icon("arrow")}</a><a class="button button-outline" href="#/lesson/${lesson.id}">Повторить урок</a></div></div>`, "lessons");
  }

  function renderFinalResult() {
    if (progress.finalBest === null) return renderFinal();
    const passed = progress.finalBest >= Math.ceil(progress.finalTotal * .8);
    return shell(`<a class="back-link" href="#/lessons">← Назад к карте курса</a><div class="result-card final-result">${nihiCompanion(passed ? "cheer" : "support", passed ? "Ты справился! Это большое достижение!" : "Я верю в тебя. Попробуем ещё раз?", "result")}<span class="result-icon ${passed ? "" : "retry"}">${icon(passed ? "trophy" : "book")}</span><span class="eyebrow purple">ИТОГИ КУРСА</span><h1>${passed ? "Курс успешно пройден!" : "Есть возможность улучшить результат"}</h1><p>${passed ? "Ты освоил основы мультимедийных технологий и успешно прошёл итоговую проверку." : "Повтори сложные темы и попробуй пройти тест ещё раз. Сохраняется лучший результат."}</p><div class="result-score"><strong>${progress.finalBest} / ${progress.finalTotal}</strong><span>лучший результат · ${Math.round(progress.finalBest / progress.finalTotal * 100)}% правильных ответов</span></div><div class="result-actions"><a class="button button-primary" href="#/final">Пройти тест ещё раз ${icon("arrow")}</a><a class="button button-outline" href="#/lessons">Открыть карту курса</a></div></div>`, "final");
  }

  function render() {
    if (cleanupMission) cleanupMission();
    cleanupMission = null;
    const parts = (location.hash || "#/home").replace(/^#\/?/, "").split("/");
    const page = parts[0];
    if (page === "lessons") root.innerHTML = renderLessons();
    else if (page === "media") root.innerHTML = shell(window.CourseMedia.library(), "media");
    else if (page === "handbook") {
      const lesson = lessonById(parts[1]);
      const content = parts[1] === "print" ? window.Handbook.printEdition()
        : lesson ? window.Handbook.chapter(lesson, lessonUnlocked(lesson.number - 1))
        : window.Handbook.catalog();
      root.innerHTML = shell(content, "handbook");
      window.Handbook.mount(root, lesson, parts[2]);
    }
    else if (page === "lesson") root.innerHTML = renderLesson(lessonById(parts[1]) || course.lessons[0], parts[2] === "overview");
    else if (page === "result") root.innerHTML = renderResult(parts[1]);
    else if (page === "final") root.innerHTML = renderFinal(parts[1] === "overview");
    else if (page === "final-result") root.innerHTML = renderFinalResult();
    else root.innerHTML = renderHome();
    if (root.querySelector("#answer-form")) (root.querySelector(".feedback") || root.querySelector(".quiz-card h1"))?.focus({ preventScroll: true });
    document.title = `${page === "lesson" ? (lessonById(parts[1])?.title || "Урок") + " — " : ""}МедиаЛаб`;
    if (page === "handbook") document.title = (lessonById(parts[1])?.title || "Учебный справочник") + " — МедиаЛаб";
    if (page === "lesson" && root.querySelector("#mission")) {
      const id = (lessonById(parts[1]) || course.lessons[0]).id;
      cleanupMission = window.MediaMissions.mount(root, id, progress.labs[id], state => {
        const newlyCompleted = state.completed && !progress.labs[id]?.completed;
        progress.labs[id] = state;
        save();
        if (newlyCompleted) render();
      });
    }
  }

  function startQuiz(kind, id) {
    if (kind === "final" && !finalUnlocked()) return;
    if (kind === "lesson" && (!lessonById(id) || !lessonUnlocked(lessonById(id).number - 1) || (!progress.labs[id]?.completed && !Object.hasOwn(progress.scores, id)))) return;
    progress.session = { version: course.version, kind, id, step: "quiz", questionIndex: 0, answers: [], feedback: null, selected: null };
    save();
    navigate(kind === "final" ? "#/final" : `#/lesson/${id}`);
    window.scrollTo(0, 0);
  }

  function submitAnswer() {
    const session = progress.session;
    if (!session || session.feedback) return;
    const questions = session.kind === "final" ? course.finalQuestions : lessonById(session.id).questions;
    const question = questions[session.questionIndex];
    const form = document.getElementById("answer-form");
    const message = document.getElementById("form-message");
    let selected;
    if (question.type === "choice") {
      const checked = form.querySelector('input[name="answer"]:checked');
      if (!checked) { message.textContent = "Выбери один ответ."; return; }
      selected = Number(checked.value);
    } else if (question.type === "multi") {
      selected = Array.from(form.querySelectorAll('input[name="answer"]:checked'), input => Number(input.value));
      if (!selected.length) { message.textContent = "Выбери хотя бы один ответ."; return; }
    } else {
      selected = Array.from(form.querySelectorAll("[data-match]"), (select) => select.value);
      if (selected.some((value) => !value)) { message.textContent = "Заполни все соответствия."; return; }
    }
    const correct = window.MediaProgress.isCorrect(question, selected);
    session.selected = selected;
    session.answers.push(correct ? 1 : 0);
    session.feedback = { correct };
    save();
    render();
  }

  function nextQuestion() {
    const session = progress.session;
    if (!session || !session.feedback) return;
    const questions = session.kind === "final" ? course.finalQuestions : lessonById(session.id).questions;
    if (session.questionIndex < questions.length - 1) {
      session.questionIndex += 1;
      session.feedback = null;
      session.selected = null;
      save();
      render();
      window.scrollTo(0, 0);
      return;
    }
    const score = session.answers.reduce((sum, value) => sum + value, 0);
    const kind = session.kind;
    const id = session.id;
    if (kind === "final") {
      if (window.MediaProgress.isBetter(score, questions.length, progress.finalBest, progress.finalTotal)) { progress.finalBest = score; progress.finalTotal = questions.length; }
    } else if (window.MediaProgress.isBetter(score, questions.length, progress.scores[id], progress.scoreTotals[id])) {
      progress.scores[id] = score; progress.scoreTotals[id] = questions.length;
    }
    progress.session = null;
    save();
    navigate(kind === "final" ? "#/final-result" : `#/result/${id}`);
    window.scrollTo(0, 0);
  }

  root.addEventListener("click", (event) => {
    const control = event.target.closest("[data-action]");
    if (!control) return;
    const action = control.dataset.action;
    if (action === "start-lesson") startQuiz("lesson", control.dataset.id);
    else if (action === "start-final") startQuiz("final", "final");
    else if (action === "resume-quiz") navigate(control.dataset.id === "final" ? "#/final" : `#/lesson/${control.dataset.id}`);
    else if (action === "next-question") nextQuestion();
    else if (action === "reset" && window.confirm("Удалить весь прогресс и результаты тестов в этом браузере?")) {
      progress = window.MediaProgress.normalize(null, course);
      save();
      navigate("#/home");
    }
  });

  root.addEventListener("submit", (event) => {
    if (event.target.id !== "answer-form") return;
    event.preventDefault();
    submitAnswer();
  });

  root.addEventListener("input", (event) => {
    if (event.target.closest("#answer-form")) {
      const message = document.getElementById("form-message");
      if (message) message.textContent = "";
      const session = progress.session;
      if (!session || session.feedback) return;
      const questions = session.kind === "final" ? course.finalQuestions : lessonById(session.id).questions;
      const question = questions[session.questionIndex];
      const form = document.getElementById("answer-form");
      if (question.type === "match") session.selected = Array.from(form.querySelectorAll("[data-match]"), select => select.value);
      else {
        const values = Array.from(form.querySelectorAll('input[name="answer"]:checked'), input => Number(input.value));
        session.selected = question.type === "multi" ? values : values[0] ?? null;
        form.querySelectorAll(".answer-option").forEach(label => {
          const checked = label.querySelector("input").checked;
          label.classList.toggle("selected", checked);
          if (question.type === "multi") label.querySelector(".option-letter").textContent = checked ? "✓" : "+";
        });
      }
      save();
    }
  });

  window.addEventListener("hashchange", () => { window.scrollTo(0, 0); render(); });
  save();
  render();
})();
