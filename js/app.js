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

})();
