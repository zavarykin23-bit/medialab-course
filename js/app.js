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

})();
