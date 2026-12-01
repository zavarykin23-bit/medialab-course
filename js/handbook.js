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

  function sources(items) {
    return '<ul class="hb-sources">' + items.map(item =>
      `<li><a href="${html(item.url)}" target="_blank" rel="noopener noreferrer">${html(item.title)}</a></li>`
    ).join("") + "</ul>";
  }

  // Ключи закладок проверяются по действующему оглавлению при каждом чтении.
  function anchors(lesson) {
    const data = chapters[lesson.id];
    return [
      ...data.sections.map((s, i) => ({ key: "s" + (i + 1), title: s.title, texts: s.paragraphs })),
      ...data.examples.map((e, i) => ({ key: "e" + (i + 1), title: e.title, texts: e.steps })),
      ...data.review.map((r, i) => ({ key: "q" + (i + 1), title: r.q, texts: [r.a] }))
    ];
  }
  const entries = lessons.flatMap(lesson => anchors(lesson).map(section => ({
    ...section, lesson, path: route(lesson.id, section.key)
  })));
  const byPath = new Map(entries.map(row => [row.path, row]));
  const related = {
    intro: ["graphics/s1", "sound/s1"],
    graphics: ["images/s5", "video/s2"],
    images: ["graphics/s4", "compression/s3"],
    sound: ["audio-formats/s2", "video/s6"],
    "audio-formats": ["sound/s5", "compression/s4"],
    video: ["codecs/s3", "animation/s2"],
    codecs: ["video/s6", "audio-formats/s5"],
    compression: ["images/s2", "audio-formats/s3"],
    animation: ["video/s3", "graphics/s5"]
  };
  let saved = [];
  try {
    const list = JSON.parse(localStorage.getItem(bookmarkKey) || "[]");
    if (Array.isArray(list)) saved = [...new Set(list.filter(path => byPath.has(path)))];
  } catch { /* Закладки можно использовать в памяти, если хранилище недоступно. */ }

  function bookmarkButton(path) {
    const active = saved.includes(path);
    return `<button type="button" class="hb-save" data-save="${path}" aria-pressed="${active}"
      aria-label="Закладка: ${html(byPath.get(path).title)}">${active ? "В закладках" : "В закладки"}</button>`;
  }

  function savedList(order) {
    let rows = saved.map(path => byPath.get(path));
    if (order === "course") rows = entries.filter(row => saved.includes(row.path));
    if (!rows.length) return "<p>Открой главу и нажми «В закладки» рядом с нужным разделом.</p>";
    return rows.map(row => `<div class="hb-saved-row"><a href="${row.path}"><small>${html(row.lesson.title)}</small>${html(row.title)}</a>
      <button type="button" data-remove="${row.path}" aria-label="Удалить закладку: ${html(row.title)}">Убрать</button></div>`).join("");
  }

  function cards() {
    return `<div class="hb-cards">${lessons.map(lesson =>
      `<a class="hb-card" href="${route(lesson.id)}"><span class="hb-card-top"><span class="lesson-icon ${lesson.accent}" aria-hidden="true">${lesson.icon}</span>
        <small>Глава ${number(lesson)}</small></span><strong>${html(lesson.title)}</strong><span>${html(lesson.subtitle)}</span></a>`
    ).join("")}</div>`;
  }

  function catalog() {
    return `<div class="hb">
      <header class="hb-hero"><div><h1>Учебный справочник</h1><p>От пикселя до видеоролика. Девять глав с опытами, расчётами и вопросами для самопроверки.</p>
        <a class="hb-download" href="${pdfPath}" download>Скачать справочник в PDF ↓</a></div>
        <img src="assets/nihi/think.png" alt="" width="180" height="210"></header>
      <section class="hb-library"><h2>Оглавление</h2>
        <label class="hb-search">Поиск по тексту <input type="search" id="hb-query" placeholder="Например, прозрачность или битрейт"></label>
        <p id="hb-search-status" role="status" class="hb-meta"></p>
        <div id="hb-results">${cards()}</div></section>
      <details class="hb-panel"><summary>Мои закладки <span id="hb-count">${saved.length}</span></summary>
        <label>Порядок <select id="hb-order"><option value="recent">Сначала новые</option><option value="course">По порядку глав</option></select></label>
        <div id="hb-saved">${savedList("recent")}</div></details>
      <details class="hb-panel"><summary>Рекомендуемая литература</summary>${sources(books)}</details></div>`;
  }

  function search(query) {
    const tokens = normalize(query.trim()).split(/\s+/).filter(Boolean);
    if (!tokens.length) return { markup: cards(), status: "" };
    const results = [];
    for (const lesson of lessons) {
      const introduction = normalize([lesson.title, lesson.subtitle, chapters[lesson.id].lead].join(" "));
      if (tokens.every(t => introduction.includes(t))) {
        results.push({ path: route(lesson.id), label: "Глава " + number(lesson), title: lesson.title, snippet: lesson.subtitle });
      }
    }
    for (const row of entries) {
      const text = normalize([row.title, ...row.texts].join(" "));
      if (!tokens.every(t => text.includes(t))) continue;
      const paragraph = row.texts.find(p => tokens.some(t => normalize(p).includes(t))) || row.texts[0];
      const firstWord = tokens.find(t => normalize(paragraph).includes(t));
      const offset = firstWord ? normalize(paragraph).indexOf(firstWord) : 0;
      const start = Math.max(0, paragraph.lastIndexOf(" ", Math.max(0, offset - 55)));
      const snippet = (start ? "…" : "") + paragraph.slice(start, start + 165).trim() + (start + 165 < paragraph.length ? "…" : "");
      results.push({ path: row.path, label: row.lesson.title, title: row.title, snippet });
    }
    return {
      status: results.length ? "Найдено: " + results.length : "Совпадений нет. Попробуй другое слово или его начало.",
      markup: results.map(row => `<a class="hb-result" href="${row.path}"><small>${html(row.label)}</small>
        <strong>${html(row.title)}</strong><span>${html(row.snippet)}</span></a>`).join("")
    };
  }

  function chapterBody(lesson, print = false) {
    const data = chapters[lesson.id];
    const mark = key => print ? "" : bookmarkButton(route(lesson.id, key));
    const heading = (title, key) => `<div class="hb-section-heading"><h3 tabindex="-1" id="${lesson.id}-${key}">${html(title)}</h3>${mark(key)}</div>`;
    const sections = data.sections.map((section, i) => `<section class="hb-section">
      ${heading(section.title, "s" + (i + 1))}${section.paragraphs.map(p => "<p>" + html(p) + "</p>").join("")}</section>`).join("");
    const examples = data.examples.map((example, i) => `<section class="hb-example">
      ${heading(example.title, "e" + (i + 1))}<ol>${example.steps.map(step => "<li>" + html(step) + "</li>").join("")}</ol></section>`).join("");
    const review = data.review.map((item, i) => {
      const key = "q" + (i + 1);
      if (print) return `<div class="hb-printed-qa"><h3>${html(item.q)}</h3><p>${html(item.a)}</p></div>`;
      return `<div class="hb-qa"><details><summary id="${lesson.id}-${key}">${html(item.q)}</summary><p>${html(item.a)}</p></details>${mark(key)}</div>`;
    }).join("");
    return sections + figure(lesson.id) + '<h2>Разбор примеров</h2>' + examples +
      '<h2>Проверь себя</h2>' + review + '<h2>Источники главы</h2>' + sources(data.sources);
  }

  function figure(id) {
    const illustrations = {
      graphics: ["raster-vector", "При увеличении пейзажа сравни диагональные границы гор на левом и правом образцах."],
      animation: ["keyframes", "Сопоставь положение звезды с метками времени на шкале."]
    };
    const image = illustrations[id];
    if (!image) return "";
    return `<figure class="hb-figure"><img src="assets/course-media/${image[0]}.svg" alt="${html(image[1])}" width="1600" height="900">
      <figcaption>${html(image[1])}</figcaption></figure>`;
  }

  function chapter(lesson, unlocked) {
    const data = chapters[lesson.id];
    const index = lessons.indexOf(lesson);
    const next = lessons[index + 1];
    const links = anchors(lesson).filter(row => row.key.startsWith("s")).map(row =>
      `<li><a href="${route(lesson.id, row.key)}">${html(row.title)}</a></li>`).join("");
    const furtherReading = related[lesson.id].map(key => {
      const row = byPath.get("#/handbook/" + key);
      return `<li><a href="${row.path}">${html(row.title)}</a> · ${html(row.lesson.title)}</li>`;
    }).join("");
    return `<div class="hb"><a class="back-link" href="#/handbook">← Оглавление</a>
      <header class="hb-reader-header"><small>Глава ${number(lesson)} из ${lessons.length}</small><h1>${html(lesson.title)}</h1><p>${html(data.lead)}</p></header>
      <div class="hb-layout"><aside class="hb-toc"><strong>В этой главе</strong><ol>${links}</ol>
        <a href="${route(lesson.id, "e1")}">Разбор примеров</a><a href="${route(lesson.id, "q1")}">Самопроверка</a></aside>
      <article class="hb-reading">${chapterBody(lesson)}
        <h2>Связанные темы</h2><ul class="hb-sources">${furtherReading}</ul>
        <nav class="hb-reader-end" aria-label="Продолжить обучение">
          ${unlocked ? `<a href="#/lesson/${lesson.id}/overview">К миссии урока →</a>` : '<a href="#/lessons">К учебному маршруту →</a>'}
          ${next ? `<a href="${route(next.id)}">Следующая глава: ${html(next.title)} →</a>` : '<a href="#/handbook">Вернуться к оглавлению →</a>'}
        </nav></article></div></div>`;
  }

  function printEdition() {
    return `<div class="hb hb-edition"><header class="hb-print-title"><h1>Мультимедийные технологии</h1><p>Учебный справочник МедиаЛаб</p></header>
      <section class="hb-print-index"><h2>Оглавление</h2><ol>${lessons.map(l => `<li><a href="#print-${l.id}">${html(l.title)}</a> <span>· ${html(l.subtitle)}</span></li>`).join("")}</ol>
      <h2>Рекомендуемая литература</h2>${sources(books)}</section>
      ${lessons.map(l => `<article class="hb-print-chapter hb-reading" id="print-${l.id}"><small>Глава ${number(l)}</small><h2 class="hb-print-name">${html(l.title)}</h2>
        <p class="hb-print-lead">${html(chapters[l.id].lead)}</p>${chapterBody(l, true)}</article>`).join("")}</div>`;
  }

  function mount(root, lesson, sectionKey) {
    const page = root.querySelector(".hb");
    if (!page) return;
    if (lesson && byPath.has(route(lesson.id, sectionKey))) {
      const target = document.getElementById(lesson.id + "-" + sectionKey);
      const disclosure = target?.closest("details");
      if (disclosure) disclosure.open = true;
      if (target) { target.focus({preventScroll:true}); target.scrollIntoView({block:"start"}); }
    }
    const field = page.querySelector("#hb-query");
    field?.addEventListener("input", () => {
      const result = search(field.value);
      page.querySelector("#hb-results").innerHTML = result.markup;
      page.querySelector("#hb-search-status").textContent = result.status;
    });
    const order = page.querySelector("#hb-order");
    function refreshSaved() {
      page.querySelector("#hb-count").textContent = saved.length;
      page.querySelector("#hb-saved").innerHTML = savedList(order.value);
    }
    order?.addEventListener("change", refreshSaved);
    page.addEventListener("click", event => {
      const button = event.target.closest("[data-save], [data-remove]");
      if (!button) return;
      const path = button.dataset.save || button.dataset.remove;
      const adding = !saved.includes(path) && !button.dataset.remove;
      saved = saved.filter(item => item !== path);
      if (adding) saved.unshift(path);
      try { localStorage.setItem(bookmarkKey, JSON.stringify(saved)); } catch { /* Сохраняем в памяти вкладки. */ }
      if (order) {
        refreshSaved();
        (page.querySelector("[data-remove]") || order).focus();
      } else {
        button.textContent = adding ? "В закладках" : "В закладки";
        button.setAttribute("aria-pressed", String(adding));
      }
    });
  }
  window.Handbook = { catalog, chapter, mount, printEdition };
})();
