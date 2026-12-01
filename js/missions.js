/* Игровые лаборатории: управление, наблюдение, объяснение и проверка. */
(function () {
  "use strict";
  const definitions = {
    intro: { icon: "✦", title: "Открытка, которая отвечает", role: "Режиссёр впечатлений", brief: "Собери открытку о путешествии: добавь заголовок, пейзаж и кнопку смены времени суток. Испытай кнопку в превью.", insight: "Текст рассказывает, графика показывает, а управление позволяет зрителю изменить происходящее. Так получается интерактивное мультимедиа.", defaults: { text: false, image: false, control: false, night: false, tried: false } },
    graphics: { icon: "◈", title: "Пиксельный детектив", role: "Исследователь графики", brief: "Увеличь два пейзажа минимум до 300%. Найди изображение из пикселей и изображение из геометрических контуров.", insight: "В растровом образце всего 24 × 24 пикселя. Вектор заново строит контуры при каждом масштабе. Это различие помогает выбрать графику для фотографии или логотипа.", defaults: { zoom: 100, left: "", right: "" } },
    images: { icon: "▧", title: "Бюро экспорта", role: "Дизайнер файлов", brief: "Выполни три заказа. Подбери каждому изображению формат по условиям, а не только по расширению.", insight: "JPEG экономит место на фотографиях, PNG хранит растровую прозрачность без потерь, SVG сохраняет масштабируемые контуры. Единственного лучшего формата для всего нет.", defaults: { photo: "", sticker: "", logo: "" } },
    sound: { icon: "♫", title: "Поймай сигнал", role: "Звуковой инженер", brief: "Настрой синтезатор: частота 440 Гц (±20), амплитуда 30% (±5). Сопоставь свою фиолетовую волну с пунктирным образцом. Звук включается только кнопкой.", insight: "Частота меняет высоту тона, амплитуда — размах волны и уровень сигнала. Это не частота дискретизации: она описывает количество измерений за секунду.", defaults: { frequency: 220, amplitude: 70 } },
    "audio-formats": { icon: "◉", title: "Подкаст в кармане", role: "Продюсер аудио", brief: "Упакуй 60 секунд речи в 1 000 КБ. Для этого заказа нужен MP3 или AAC с битрейтом не ниже 96 кбит/с. Найди настройку, которая помещается в бюджет.", insight: "При постоянном битрейте размер ≈ битрейт × длительность / 8. Длительность фиксирована, поэтому уменьшение битрейта экономит место. Допустимое качество зависит от записи и цели.", defaults: { format: "wav", bitrate: 192 } },
    video: { icon: "▶", title: "Режиссёр движения", role: "Видеооператор", brief: "Сделай трёхсекундный ролик: не меньше 24 FPS, но не больше 90 кадров всего. Запусти предпросмотр и найди баланс.", insight: "Количество кадров = FPS × секунды. Для трёх секунд при 24 FPS нужно 72 кадра. Чем больше FPS, тем чаще обновляется положение объекта, но данных обычно становится больше.", defaults: { fps: 8 } },
    codecs: { icon: "▣", title: "Собери медиапосылку", role: "Архитектор видео", brief: "Плеер заказчика принимает файл MP4 с видео H.264 и звуком AAC. Разложи названия по трём отсекам посылки.", insight: "Контейнер — оболочка для дорожек, а кодеки — способы кодирования их содержимого. Одинаковое расширение файла ещё не гарантирует одинаковые кодеки внутри.", defaults: { container: "", video: "", audio: "" } },
    compression: { icon: "◇", title: "Лишние килобайты", role: "Мастер оптимизации", brief: "Экспортируй картинку в JPEG в пределах бюджета. Заказчик просит качество не ниже 40%. Сравни исходник и результат, подстрой качество и проверь файл.", insight: "Здесь браузер действительно кодирует JPEG. Параметр качества влияет на артефакты и размер, но не равен проценту сохранённых деталей. Размер зависит и от самого изображения.", defaults: { quality: 95 } },
    animation: { icon: "✳", title: "Оживи звезду", role: "Аниматор", brief: "Поставь звезду слева (10%) в начале, по центру (50%) через секунду и справа (90%) через две секунды. Допуск — 5%. Прокрути время или запусти движение.", insight: "Ты задаёшь три ключевых состояния. Между ними программа вычисляет промежуточные положения — это интерполяция. Изменение времени и расстояний меняет характер движения.", defaults: { start: 50, middle: 20, end: 50, time: 0 } }
  };
  const ranges = { zoom: [100, 500], frequency: [110, 880], amplitude: [5, 90], bitrate: [64, 256], fps: [4, 60], quality: [5, 95], start: [0, 100], middle: [0, 100], end: [0, 100], time: [0, 2000] };
  const choices = { left: ["", "raster", "vector"], right: ["", "raster", "vector"], photo: ["", "JPEG", "PNG", "GIF", "SVG"], sticker: ["", "JPEG", "PNG", "GIF", "SVG"], logo: ["", "JPEG", "PNG", "GIF", "SVG"], format: ["wav", "flac", "mp3", "aac"], container: ["", "MP4", "H.264", "AAC"], video: ["", "MP4", "H.264", "AAC"], audio: ["", "MP4", "H.264", "AAC"] };
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function normalize(id, saved) {
    const d = definitions[id];
    if (!d) return null;
    const state = { ...d.defaults, completed: saved?.completed === true };
    for (const [key, fallback] of Object.entries(d.defaults)) {
      const value = saved?.[key];
      if (typeof fallback === "boolean" && typeof value === "boolean") state[key] = value;
      else if (typeof fallback === "number" && Number.isFinite(value) && value >= ranges[key][0] && value <= ranges[key][1]) state[key] = Math.round(value);
      else if (typeof fallback === "string" && choices[key].includes(value)) state[key] = value;
    }
    return state;
  }
  function audioSize(s) {
    if (s.format === "wav") return 44100 * 16 * 2 * 60 / 8000;
    if (s.format === "flac") return 44100 * 16 * 2 * 60 / 8000 * .6;
    return s.bitrate * 60 / 8;
  }
  function criteria(id, s) {
    const item = (ok, text) => ({ ok: Boolean(ok), text });
    switch (id) {
      case "intro": return [item(s.text, "Есть текстовый заголовок"), item(s.image, "Добавлен пейзаж"), item(s.control && s.tried, "Кнопка переключения испытана в превью")];
      case "graphics": return [item(s.zoom >= 300, "Масштаб не меньше 300%"), item(s.left === "raster", "Образец A — пиксели (растр)"), item(s.right === "vector", "Образец B — контуры (вектор)")];
      case "images": return [item(s.photo === "JPEG", "Фото для публикации: JPEG"), item(s.sticker === "PNG", "Растровый стикер без потерь: PNG"), item(s.logo === "SVG", "Масштабируемый логотип: SVG")];
      case "sound": return [item(Math.abs(s.frequency - 440) <= 20, "Частота от 420 до 460 Гц"), item(Math.abs(s.amplitude - 30) <= 5, "Амплитуда от 25 до 35%")];
      case "audio-formats": return [item(["mp3", "aac"].includes(s.format), "Формат доставки MP3 или AAC"), item(s.bitrate >= 96, "Битрейт не ниже 96 кбит/с"), item(audioSize(s) <= 1000, "Размер не больше 1 000 КБ")];
      case "video": return [item(s.fps >= 24, "Частота не меньше 24 FPS"), item(s.fps * 3 <= 90, "Всего не больше 90 кадров")];
      case "codecs": return [item(s.container === "MP4", "MP4 — контейнер"), item(s.video === "H.264", "H.264 — видеокодек"), item(s.audio === "AAC", "AAC — аудиокодек")];
      case "compression": return [item(s.quality >= 40, "Качество не ниже 40%"), item(jpegBytes(s.quality) <= jpegBytes(60), "JPEG укладывается в бюджет")];
      case "animation": return [item(Math.abs(s.start - 10) <= 5, "В 0 с звезда слева: 5–15%"), item(Math.abs(s.middle - 50) <= 5, "В 1 с звезда по центру: 45–55%"), item(Math.abs(s.end - 90) <= 5, "В 2 с звезда справа: 85–95%")];
      default: return [];
    }
  }
  function range(key, label, min, max, step, value, unit) {
    return `<label class="lab-range" for="lab-${key}"><span>${label}</span><output data-output="${key}">${value}${unit}</output></label><input id="lab-${key}" data-field="${key}" data-unit="${unit}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
  }
  function select(key, label, options, value) {
    return `<label class="lab-select"><span>${label}</span><select data-field="${key}" aria-label="${label}">${options.map(([v, text]) => `<option value="${esc(v)}" ${value === v ? "selected" : ""}>${esc(text)}</option>`).join("")}</select></label>`;
  }
  const empty = [["", "Выбери…"]];
  function controls(id, s) {
    if (id === "intro") return `<div class="lab-toolbox">${[["text", "T", "Заголовок"], ["image", "◈", "Пейзаж"], ["control", "☀", "Переключатель"]].map(([key, icon, label]) => `<button type="button" class="lab-tool" data-toggle="${key}" aria-pressed="${s[key]}"><b>${icon}</b>${label}<small>${s[key] ? "Добавлено ✓" : "Добавить +"}</small></button>`).join("")}</div>`;
    if (id === "graphics") return `${range("zoom", "Масштаб лупы", 100, 500, 25, s.zoom, "%")}<div class="lab-control-grid">${select("left", "Образец A", [...empty, ["raster", "Растр"], ["vector", "Вектор"]], s.left)}${select("right", "Образец B", [...empty, ["raster", "Растр"], ["vector", "Вектор"]], s.right)}</div>`;
    if (id === "images") return `<div class="lab-orders">${[["photo", "01 · Фотография", "Компактное фото с множеством оттенков. Потери допустимы."], ["sticker", "02 · Стикер", "Растровый рисунок с полупрозрачными краями, без потерь."], ["logo", "03 · Логотип", "Геометрический знак для визитки и большого плаката."]].map(([k, title, desc]) => `<div class="lab-order"><strong>${title}</strong><p>${desc}</p>${select(k, `Формат: ${title.slice(5)}`, [...empty, ...["JPEG", "PNG", "GIF", "SVG"].map(v => [v, v])], s[k])}</div>`).join("")}</div>`;
    if (id === "sound") return `${range("frequency", "Частота", 110, 880, 10, s.frequency, " Гц")}${range("amplitude", "Амплитуда", 5, 90, 5, s.amplitude, "%")}<div class="lab-inline"><button class="button button-outline" data-command="reference">♫ Образец</button><button class="button button-outline" data-command="tone">♫ Мой сигнал</button></div>`;
    if (id === "audio-formats") return `${select("format", "Формат подкаста", [["wav", "WAV · PCM"], ["flac", "FLAC · без потерь"], ["mp3", "MP3"], ["aac", "AAC"]], s.format)}${range("bitrate", "Битрейт MP3 / AAC", 64, 256, 16, s.bitrate, " кбит/с")}`;
    if (id === "video") return `${range("fps", "Частота кадров", 4, 60, 1, s.fps, " FPS")}<button class="button button-outline" data-command="play">▶ Посмотреть 3 секунды</button>`;
    if (id === "codecs") return `<div class="lab-control-grid three">${["container", "video", "audio"].map((k, i) => select(k, ["Оболочка", "Видеодорожка", "Аудиодорожка"][i], [...empty, ...["MP4", "H.264", "AAC"].map(v => [v, v])], s[k])).join("")}</div>`;
    if (id === "compression") return range("quality", "Качество JPEG", 5, 95, 5, s.quality, "%");
    return `<div class="lab-keyframes">${[["start", "◆ 0 секунд"], ["middle", "◆ 1 секунда"], ["end", "◆ 2 секунды"]].map(([k, label]) => `<div>${range(k, label, 0, 100, 5, s[k], "%")}</div>`).join("")}</div>${range("time", "Просмотр времени", 0, 2000, 100, s.time, " мс")}<button class="button button-outline" data-command="play">▶ Оживить звезду</button>`;
  }
  function landscape(night = false) {
    return `<svg viewBox="0 0 240 150" role="img" aria-label="Пейзаж ${night ? "ночью" : "днём"}"><rect width="240" height="150" fill="${night ? "#272b60" : "#c8eaf3"}"/><circle cx="180" cy="35" r="19" fill="${night ? "#f3efff" : "#ffcd77"}"/><path d="M0 150 78 38 160 150Z" fill="#a991e3"/><path d="M70 150 163 67 240 150Z" fill="#6d5abd"/><path d="M52 75 78 38 105 75 78 64Z" fill="#fff7ee"/></svg>`;
  }
  let jpegSource;
  const jpegCache = new Map();
  function jpeg(quality) {
    if (jpegCache.has(quality)) return jpegCache.get(quality);
    if (!jpegSource) {
      jpegSource = document.createElement("canvas"); jpegSource.width = 360; jpegSource.height = 210;
      const c = jpegSource.getContext("2d");
      const pixels = c.createImageData(360, 210);
      for (let y = 0; y < 210; y++) for (let x = 0; x < 360; x++) {
        const i = (y * 360 + x) * 4, noise = ((x * 73 + y * 131) % 31) - 15;
        pixels.data[i] = 90 + x / 3 + noise; pixels.data[i + 1] = 120 + y / 3 + noise; pixels.data[i + 2] = 210 - y / 4 + noise; pixels.data[i + 3] = 255;
      }
      c.putImageData(pixels, 0, 0); c.fillStyle = "#ffe1a6"; c.beginPath(); c.arc(280, 52, 28, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#6652a8"; c.beginPath(); c.moveTo(0, 210); c.lineTo(124, 62); c.lineTo(270, 210); c.fill();
      c.fillStyle = "#fbf6ff"; c.font = "bold 23px sans-serif"; c.fillText("MEDIA / 2026", 20, 38);
      for (let x = 20; x < 180; x += 5) { c.fillStyle = x % 10 ? "#fff" : "#3c3163"; c.fillRect(x, 168, 2, 22); }
    }
    const url = jpegSource.toDataURL("image/jpeg", quality / 100);
    const base64 = url.split(",")[1];
    const bytes = base64.length * .75 - (base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0);
    const result = { url, bytes }; jpegCache.set(quality, result); return result;
  }
  function jpegBytes(q) { return jpeg(q).bytes; }
  function wave(frequency, amplitude, reference = false) {
    const points = Array.from({ length: 240 }, (_, i) => `${i * 2},${65 - Math.sin(i / 239 * Math.PI * 2 * frequency / 110) * amplitude * .6}`).join(" ");
    return `<polyline points="${points}" fill="none" stroke="${reference ? "#b4aaca" : "#7956d8"}" stroke-width="${reference ? 2 : 3}" ${reference ? 'stroke-dasharray="5 6"' : ""}/>`;
  }
  function preview(id, s) {
    if (id === "intro") return `<div class="lab-postcard ${s.night ? "night" : ""}">${s.image ? landscape(s.night) : '<div class="lab-placeholder">◈<span>Твой пейзаж появится здесь</span></div>'}<div class="postcard-caption">${s.text ? '<strong>Маленькое путешествие</strong><span>Горы ближе, чем кажется</span>' : '<span>Добавь историю к картинке…</span>'}${s.control ? `<button class="button button-light" data-command="scene">${s.night ? "☀ Вернуть день" : "☾ Включить ночь"}</button>` : ""}</div></div>`;
    if (id === "graphics") return `<div class="lab-comparison"><figure><figcaption>Образец A</figcaption><div class="lab-zoom"><canvas id="lab-raster" width="24" height="24" style="width:${s.zoom * .48}px;height:${s.zoom * .3}px" aria-label="Пейзаж из 24 на 24 пикселей"></canvas></div></figure><figure><figcaption>Образец B</figcaption><div class="lab-zoom"><div style="width:${s.zoom * .48}px;flex:none">${landscape()}</div></div></figure></div>`;
    if (id === "images") {
      const note = { "": "ожидает экспорта", JPEG: "потери · без альфа", PNG: "без потерь · альфа", GIF: "до 256 цветов", SVG: "векторные контуры" };
      return `<div class="lab-export-preview"><span>▧<b>Фото ${s.photo ? "." + s.photo.toLowerCase() : ""}</b><small>${note[s.photo]}</small></span><span class="checker"><i class="lab-sticker ${s.sticker === "JPEG" ? "opaque" : ""}">✿</i><b>Стикер ${s.sticker ? "." + s.sticker.toLowerCase() : ""}</b><small>${note[s.sticker]}</small></span><span>✦<b>Лого ${s.logo ? "." + s.logo.toLowerCase() : ""}</b><small>${note[s.logo]}</small></span></div>`;
    }
    if (id === "sound") return `<div class="lab-wave"><div class="lab-display-label">ОСЦИЛЛОГРАФ <span>${s.frequency} Гц · ${s.amplitude}%</span></div><svg viewBox="0 0 480 130" role="img" aria-label="Сравнение целевой и настроенной волн"><path d="M0 65H480" stroke="#e0d8ec"/>${wave(440, 30, true)}${wave(s.frequency, s.amplitude)}</svg><small>Пунктир — цель · Фиолетовый — твой сигнал</small></div>`;
    if (id === "audio-formats") {
      const size = audioSize(s), ratio = Math.min(size / 1000 * 100, 100);
      return `<div class="lab-file"><span class="lab-file-icon">♫</span><div><b>nihi-podcast.${s.format}</b><span>60 секунд · ${Math.round(size).toLocaleString("ru-RU")} КБ</span></div></div><div class="lab-meter ${size > 1000 ? "over" : ""}"><span style="width:${ratio}%"></span></div><div class="lab-meter-label"><span>${size > 1000 ? "Не помещается" : "В пределах лимита"}</span><span>1 000 КБ</span></div><p class="lab-caption">${s.format === "wav" ? "PCM: 44 100 Гц, 16 бит, стерео." : s.format === "flac" ? "Примерная оценка FLAC: 60% от PCM; реальное сжатие зависит от записи." : "Расчёт для постоянного битрейта без служебных данных."}</p>`;
    }
    if (id === "video") return `<div class="lab-film"><span>REC <b>${s.fps} FPS</b></span><div class="lab-motion-track"><span class="lab-moving-object" id="lab-moving">◆</span></div><div class="lab-frame-strip">${Array.from({ length: 6 }, (_, i) => `<span style="--frame:${i}">◆</span>`).join("")}</div></div><p class="lab-caption"><strong>${s.fps} × 3 = ${s.fps * 3} кадров</strong> · бюджет 90 кадров. Это бюджет кадров, а не размер файла.</p>`;
    if (id === "codecs") return `<div class="lab-package"><div class="lab-package-top">▣ НИХИ / МЕДИАПОСЫЛКА</div>${[["container", "ОБОЛОЧКА", "▣"], ["video", "ВИДЕО", "▶"], ["audio", "АУДИО", "♫"]].map(([k, label, symbol]) => `<div class="lab-package-slot"><span>${symbol} ${label}</span><strong>${s[k] || "пусто"}</strong></div>`).join("")}</div>`;
    if (id === "compression") {
      const encoded = jpeg(s.quality), budget = jpegBytes(60);
      return `<div class="lab-comparison"><figure><figcaption>Исходная графика</figcaption><img src="${jpegSource.toDataURL("image/png")}" alt="Исходный пейзаж с надписью и тонкими линиями"></figure><figure><figcaption>JPEG · ${s.quality}%</figcaption><img src="${encoded.url}" alt="Пейзаж после JPEG-сжатия"></figure></div><div class="lab-size-readout"><strong>${(encoded.bytes / 1000).toFixed(2)} КБ</strong><span>Бюджет: ${(budget / 1000).toFixed(2)} КБ</span><b>${encoded.bytes <= budget ? "Влезает ✓" : "Нужно уменьшить"}</b></div>`;
    }
    const t = s.time / 1000, x = t <= 1 ? s.start + (s.middle - s.start) * t : s.middle + (s.end - s.middle) * (t - 1);
    return `<div class="lab-animation-stage"><div class="lab-position-labels"><span>ЛЕВО</span><span>ЦЕНТР</span><span>ПРАВО</span></div><div class="lab-motion-track"><span class="lab-ghost" style="left:${s.start}%">✦</span><span class="lab-ghost" style="left:${s.middle}%">✦</span><span class="lab-ghost" style="left:${s.end}%">✦</span><span class="lab-moving-object star" id="lab-moving" style="left:${x}%">✦</span></div><div class="lab-timeline"><span>◆ 0 с</span><span>◆ 1 с</span><span>◆ 2 с</span></div><p class="lab-caption" id="lab-playhead">${(s.time / 1000).toFixed(1)} с · позиция ${Math.round(x)}%</p></div>`;
  }
  function render(id, saved) {
    const d = definitions[id], s = normalize(id, saved);
    return `<section class="lab" id="mission" aria-labelledby="mission-title"><div class="lab-topline"><span>МИССИЯ ${String(Object.keys(definitions).indexOf(id) + 1).padStart(2, "0")} / 09</span><span class="lab-reward">${s.completed ? "✓ Получено 30 XP" : "+30 XP за открытие"}</span></div><div class="lab-heading"><span class="lab-emblem">${d.icon}</span><div><span class="eyebrow purple">${d.role}</span><h2 id="mission-title">${d.title}</h2></div></div><div class="lab-brief"><img src="assets/nihi/think.png" alt="Нихи" width="60" height="70"><p><strong>Задание от Нихи</strong>${d.brief}</p></div><div class="lab-workbench"><div class="lab-preview" id="lab-preview">${preview(id, s)}</div><div class="lab-controls">${controls(id, s)}</div></div><div class="lab-observation" id="lab-observation">Меняй параметры и наблюдай, что происходит. Здесь можно экспериментировать!</div><div class="lab-feedback ${s.completed ? "success" : ""}" id="mission-feedback" role="status" tabindex="-1">${s.completed ? `<strong>✦ Открытие в твоей коллекции · +30 XP</strong><p>${d.insight}</p>` : ""}</div><div class="lab-actions"><span>Без таймера и штрафов<br><small>Можно пробовать сколько угодно</small></span><button class="button button-primary" type="button" data-command="check">${s.completed ? "Проверить эксперимент" : "Проверить миссию"} →</button></div></section>`;
  }
  function mount(host, id, saved, onChange) {
    let s = normalize(id, saved), frame = 0, audio = null, stopped = false;
    const lab = host.querySelector("#mission");
    if (!lab) return () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function stop() { cancelAnimationFrame(frame); frame = 0; }
    function drawPixels() {
      const canvas = lab.querySelector("#lab-raster");
      if (!canvas) return;
      const c = canvas.getContext("2d"); c.fillStyle = "#c8eaf3"; c.fillRect(0, 0, 24, 24); c.fillStyle = "#ffcd77"; c.beginPath(); c.arc(18, 6, 3, 0, 7); c.fill(); c.fillStyle = "#a991e3"; c.beginPath(); c.moveTo(0, 24); c.lineTo(8, 6); c.lineTo(22, 24); c.fill(); c.fillStyle = "#6d5abd"; c.beginPath(); c.moveTo(6, 24); c.lineTo(16, 12); c.lineTo(24, 24); c.fill();
    }
    function observation() {
      const messages = {
        intro: `${[s.text, s.image, s.control].filter(Boolean).length} из 3 компонентов добавлено. ${s.tried ? "Ты изменил открытку действием — это интерактивность." : "Попробуй переключить день и ночь в самой открытке."}`,
        graphics: `Масштаб ${s.zoom}%. ${s.zoom >= 300 ? "Посмотри на ступеньки по краям образца A и гладкие контуры B." : "Подвинь лупу дальше: при сильном увеличении разница заметнее."}`,
        images: "Условия заказов важнее привычки выбирать один и тот же формат. Сравни прозрачность, потери и масштабирование.",
        sound: `${s.frequency > 440 ? "Твой тон выше" : s.frequency < 440 ? "Твой тон ниже" : "Частота совпала"} образца. ${s.amplitude > 30 ? "Размах волны пока больше." : s.amplitude < 30 ? "Размах волны пока меньше." : "Амплитуда совпала."}`,
        "audio-formats": s.format === "wav" || s.format === "flac" ? "В этой модели ползунок битрейта действует только для MP3/AAC. Выбери формат доставки." : `Каждые 16 кбит/с добавляют 120 КБ к минутному файлу. Сейчас: ${Math.round(audioSize(s))} КБ.`,
        video: `При ${s.fps} FPS новый кадр появляется примерно каждые ${Math.round(1000 / s.fps)} мс. ${s.fps * 3 > 90 ? "Кадров больше бюджета — уменьши FPS." : s.fps < 24 ? "Бюджет есть, но частота ниже задания." : "Оба ограничения соблюдены."}`,
        codecs: "Сначала выбери оболочку файла, затем способы кодирования изображения и звука. Контейнер не заменяет кодек.",
        compression: "Смотри на тонкие полоски, края букв и переходы цветов. Снижение параметра качества уменьшает файл, но может портить детали.",
        animation: "Серые звёзды — ключевые состояния, цветная — текущее. Ползунок времени позволяет увидеть любой промежуточный момент."
      };
      lab.querySelector("#lab-observation").textContent = messages[id];
    }
    function update() {
      lab.querySelector("#mission-feedback").innerHTML = "";
      lab.querySelector("#mission-feedback").className = "lab-feedback";
      stop(); lab.querySelector("#lab-preview").innerHTML = preview(id, s); drawPixels(); observation();
      lab.querySelectorAll("[data-output]").forEach(o => { const input = lab.querySelector(`[data-field="${o.dataset.output}"]`); o.textContent = `${s[o.dataset.output]}${input.dataset.unit}`; });
      lab.querySelectorAll("[data-toggle]").forEach(b => { b.setAttribute("aria-pressed", String(s[b.dataset.toggle])); b.querySelector("small").textContent = s[b.dataset.toggle] ? "Добавлено ✓" : "Добавить +"; });
      onChange({ ...s });
    }
    function onInput(event) {
      const input = event.target.closest("[data-field]"); if (!input) return;
      s[input.dataset.field] = input.type === "range" ? Number(input.value) : input.value;
      update();
    }
    async function tone(reference) {
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) throw new Error("unsupported");
        audio ||= new Audio(); await audio.resume(); if (stopped) return;
        const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
        osc.frequency.value = reference ? 440 : s.frequency; gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime((reference ? 30 : s.amplitude) / 100 * .12, now + .04); gain.gain.linearRampToValueAtTime(0, now + .7);
        osc.connect(gain).connect(audio.destination); osc.start(); osc.stop(now + .72);
      } catch { lab.querySelector("#lab-observation").textContent = "Браузер не включил звук. Волна и значения показывают тот же сигнал — миссию можно выполнить визуально."; }
    }
    function play() {
      stop();
      if (reduced.matches) { lab.querySelector("#lab-observation").textContent = id === "animation" ? "Уменьшение движения включено. Исследуй кадры ползунком времени." : "Уменьшение движения включено. Сравни количество кадров и интервал обновления в подписи."; return; }
      const duration = id === "video" ? 3000 : 2000, start = performance.now();
      let last = -Infinity;
      function tick(now) {
        if (stopped || !lab.isConnected) return;
        const elapsed = Math.min(now - start, duration);
        if (now - last >= (id === "video" ? 1000 / s.fps : 16) || elapsed === duration) {
          const t = elapsed / 1000;
          const x = id === "video" ? 5 + elapsed / duration * 90 : t <= 1 ? s.start + (s.middle - s.start) * t : s.middle + (s.end - s.middle) * (t - 1);
          lab.querySelector("#lab-moving").style.left = `${x}%`;
          if (id === "animation") { lab.querySelector("#lab-playhead").textContent = `${t.toFixed(1)} с · позиция ${Math.round(x)}%`; lab.querySelector('[data-field="time"]').value = String(Math.round(elapsed)); lab.querySelector('[data-output="time"]').textContent = `${Math.round(elapsed)} мс`; }
          last = now;
        }
        if (elapsed < duration) frame = requestAnimationFrame(tick);
        else if (id === "animation") { s.time = duration; onChange({ ...s }); }
      }
      frame = requestAnimationFrame(tick);
    }
    function onClick(event) {
      const toggle = event.target.closest("[data-toggle]");
      if (toggle) { s[toggle.dataset.toggle] = !s[toggle.dataset.toggle]; update(); return; }
      const button = event.target.closest("[data-command]"); if (!button) return;
      const command = button.dataset.command;
      if (command === "scene") { s.night = !s.night; s.tried = true; update(); lab.querySelector('[data-command="scene"]').focus(); }
      if (command === "tone" || command === "reference") tone(command === "reference");
      if (command === "play") play();
      if (command === "check") {
        const checks = criteria(id, s), passed = checks.every(c => c.ok), feedback = lab.querySelector("#mission-feedback");
        feedback.className = `lab-feedback ${passed ? "success" : "retry"}`;
        feedback.innerHTML = `<strong>${passed ? "✦ Получилось! Ты освоил новый инструмент." : "Почти! Вот что можно настроить:"}</strong><ul>${checks.map(c => `<li>${c.ok ? "✓" : "○"} ${c.text}</li>`).join("")}</ul><p>${definitions[id].insight}</p>`;
        if (passed) { s.completed = true; onChange({ ...s }); }
        host.querySelector("#mission-feedback")?.focus({ preventScroll: true });
      }
    }
    lab.addEventListener("input", onInput); lab.addEventListener("click", onClick);
    reduced.addEventListener("change", stop); drawPixels(); observation();
    return () => { stopped = true; stop(); if (audio) audio.close().catch(() => {}); reduced.removeEventListener("change", stop); lab.removeEventListener("input", onInput); lab.removeEventListener("click", onClick); };
  }
  window.MediaMissions = { definitions, normalize, criteria, render, mount, audioSize };
})();
