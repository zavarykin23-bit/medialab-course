/* Локальные иллюстрации и видео: доступны независимо от прогресса курса. */
(function () {
  'use strict';
  const base = 'assets/course-media/';
  const entries = {
    cover: { title: 'Мультимедийные технологии', stem: 'cover', alt: 'Заставка МедиаЛаб: графика, звуковая дорожка, видео и шкала анимации в единой цифровой студии.', note: 'Несколько видов медиа объединяются в одном продукте: изображение, текст, звук и движение.' },
    graphics: { title: 'Растр и вектор', stem: 'raster-vector', alt: 'Увеличенный пейзаж: слева видны пиксельные ступеньки растра, справа — чёткие векторные контуры.', note: 'Растр хранит сетку пикселей; вектор — контуры. Увеличение растрового исходника не добавляет в него новых деталей.', video: 'raster-vector-zoom', poster: 'raster-vector-poster', videoNote: 'За 6 секунд масштаб увеличивается от 1× до 5×. У растра становятся видны крупные пиксели, а векторные края остаются чёткими.' },
    animation: { title: 'Ключевые кадры и интерполяция', stem: 'keyframes', alt: 'Три ключевых состояния звезды: 10% в нулевую секунду, 50% через секунду и 90% через две секунды.', note: 'Ключевые кадры задают положение в определённые моменты. При линейной интерполяции объект равномерно движется между ними.', video: 'keyframes-motion', poster: 'keyframes-poster', videoNote: 'Шестисекундный ролик: после начальной паузы звезда за 2 секунды перемещается от левого ключевого кадра через центр к правому. Маркер времени показывает текущую позицию.' }
  };
  function picture(item, downloads=false) {
    return `<figure class="course-picture"><a href="${base+item.stem}.svg" target="_blank" rel="noopener" aria-label="Открыть изображение: ${item.title}"><img src="${base+item.stem}.svg" alt="${item.alt}" loading="lazy" width="${item.stem === 'cover' ? 1920 : 1600}" height="${item.stem === 'cover' ? 1080 : 900}"></a><figcaption>${item.note}</figcaption>${downloads ? `<div class="media-downloads"><a href="${base+item.stem}.svg" download>Скачать SVG</a><a href="${base+item.stem}.png" download>Скачать PNG</a></div>` : ''}</figure>`;
  }
  function video(item, downloads=false) {
    return `<figure class="course-video"><video controls playsinline preload="none" poster="${base+item.poster}.png" width="1280" height="720" aria-label="${item.title} — учебная анимация, 6 секунд"><source src="${base+item.video}.mp4" type="video/mp4">Ваш браузер не воспроизводит это видео. <a href="${base+item.video}.mp4">Скачать MP4</a></video><figcaption><strong>Анимация · 6 секунд · без звука</strong>${item.videoNote}</figcaption>${downloads ? `<div class="media-downloads"><a href="${base+item.video}.mp4" download>Скачать MP4 · 720p</a></div>` : ''}</figure>`;
  }
  function lesson(id) {
    const item = id === 'intro' ? entries.cover : entries[id];
    if (!item) return '';
    return `<section class="lesson-media" aria-label="Иллюстрации и анимации к теории"><h3>Посмотри, как это устроено</h3>${picture(item)}${item.video ? video(item) : ''}<a class="text-link" href="#/media">Открыть всю медиатеку →</a></section>`;
  }
  function library() {
    return `<div class="page-intro"><span class="eyebrow purple">УЧЕБНЫЕ МАТЕРИАЛЫ</span><h1>Медиатека</h1><p>Смотри, сравнивай и возвращайся к важным идеям.</p></div><div class="media-library-intro"><span>3 иллюстрации · 2 короткие анимации</span><a class="button button-primary" href="${base}MediaLab-media.zip" download>Скачать весь комплект ↓</a></div>
      <section class="media-library-section"><h2>Заставка курса</h2>${picture(entries.cover,true)}</section>
      ${[entries.graphics, entries.animation].map(item=>`<section class="media-library-section"><h2>${item.title}</h2><div class="media-library-grid">${picture(item,true)}${video(item,true)}</div></section>`).join('')}`;
  }
  window.CourseMedia = { lesson, library };
})();
