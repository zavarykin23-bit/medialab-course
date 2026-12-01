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
})();
