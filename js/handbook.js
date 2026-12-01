/* Данные глав загружаются обычными script, в том числе при открытии через file://. */
(function () {
  "use strict";

  const lessons = window.COURSE_DATA.lessons;
  const chapters = window.HANDBOOK_CHAPTERS;
  const pdfPath = "assets/handbook/MediaLab-handbook.pdf";
  const bookmarkKey = "medialab.handbook.bookmarks.v1";
  const books = [
    { title: "Н. В. Майстренко, А. В. Майстренко. Мультимедийные технологии в САПР. Часть 1. Тамбов, ТГТУ, 2008.", url: "https://tstu.ru/book/elib/pdf/2008/majstrenko-l.pdf" },
    { title: "Н. В. Майстренко, А. В. Майстренко. Мультимедийные технологии в САПР. Часть 2. Тамбов, ТГТУ, 2009.", url: "https://www.tstu.ru/book/elib/pdf/2009/Maistren_c.pdf" }
  ];

  const escapes = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const html = value => String(value).replace(/[&<>"']/g, ch => escapes[ch]);
  const normalize = value => value.toLocaleLowerCase("ru").replace(/ё/g, "е");
  const route = (id, part = "") => "#/handbook/" + id + (part ? "/" + part : "");
  const number = lesson => String(lesson.number).padStart(2, "0");

})();
