/* =========================================================
   Новогодний стол 2027 — интерактив и анимации
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var num = function (v) { return String(Math.round(v * 100) / 100).replace('.', ','); };

  function plural(n, forms) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return forms[0];
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
    return forms[2];
  }
  function hm(s) { return +s.slice(0, 2) * 60 + +s.slice(3, 5); }
  function fmtHM(m) { m = ((m % 1440) + 1440) % 1440; return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); }
  function dur(m) {
    var h = Math.floor(m / 60), r = m % 60;
    if (!h) return r + ' мин';
    if (!r) return h + ' ч';
    return h + ' ч ' + r + ' мин';
  }

  /* ================= Состояние ================= */
  var KEY = 'ny-menu-2027-b';
  var state = { persons: 5, weight: 4, serve: '21:00', snow: true, done: {} };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved) {
      if (saved.persons) state.persons = Math.min(10, Math.max(3, +saved.persons || 5));
      if (saved.weight) state.weight = Math.min(6, Math.max(2.5, +saved.weight || 4));
      if (saved.serve && /^\d\d:\d\d$/.test(saved.serve)) state.serve = saved.serve;
      if (typeof saved.snow === 'boolean') state.snow = saved.snow;
      if (saved.done && typeof saved.done === 'object') state.done = saved.done;
    }
  } catch (e) { /* приватный режим — работаем без сохранения */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

  /* ================= Калькулятор гуся ================= */
  var STAGE1 = 15, STAGE3 = 15, REST = 20;
  function calc(w, serveMin) {
    var stage2 = Math.round(40 * w);
    var oven = STAGE1 + stage2 + STAGE3;
    return {
      portions: Math.max(3, Math.round(w / 0.6)),
      saltTsp: num(w),
      saltG: Math.round(w * 6),
      stage2: stage2,
      oven: oven,
      start: serveMin - oven - REST
    };
  }

  function renderCalc() {
    var S = hm(state.serve), c = calc(state.weight, S);
    $('[data-c="weight"]').textContent = num(state.weight);
    $$('[data-c="portions"]').forEach(function (el) { el.textContent = '≈ ' + c.portions; });
    $('[data-c="salt"]').textContent = c.saltTsp + ' ч. л.';
    $('[data-c="salt-note"]').textContent = '≈ ' + c.saltG + ' г · 1 ч. л. на кг';
    $$('[data-c="oven"]').forEach(function (el) { el.textContent = dur(c.oven); });
    $('[data-c="stuff"]').textContent = fmtHM(c.start - 30);
    $('[data-c="start"]').textContent = fmtHM(c.start);
    $('[data-c="start-note"]').textContent = 'чтобы подать к ' + state.serve;
    $$('[data-c="stage2"]').forEach(function (el) { el.textContent = dur(c.stage2); });

    var total = c.oven + REST, parts = [STAGE1, c.stage2, STAGE3, REST];
    $$('#roast-bar .roast__seg').forEach(function (el, i) { el.style.width = (parts[i] / total * 100).toFixed(2) + '%'; });

    var range = $('#w-range');
    range.value = state.weight;
    range.style.setProperty('--fill', ((state.weight - 2.5) / 3.5 * 100).toFixed(1) + '%');
    $$('.serve-select').forEach(function (el) { el.value = state.serve; });
    $('#w-out').textContent = num(state.weight) + ' кг';
    $('#w-minus').disabled = state.weight <= 2.5;
    $('#w-plus').disabled = state.weight >= 6;
  }

  // варианты подачи: с 14:00 до 23:30 с шагом 30 минут
  function buildServeOptions() {
    var html = '';
    for (var m = 14 * 60; m <= 23 * 60 + 30; m += 30) html += '<option value="' + fmtHM(m) + '">' + fmtHM(m) + '</option>';
    $$('.serve-select').forEach(function (el) { el.innerHTML = html; });
  }

  /* ================= План на 31 декабря ================= */
  var BEFORE = [
    { k: 'a1', d: '28–29 дек', part: 'закупки', text: 'Купить гуся и продукты по списку. Замороженного гуся — на нижнюю полку холодильника: тушка 3,5–4 кг размораживается около полутора-двух суток.' },
    { k: 'a2', d: '30 дек', part: 'утро', text: 'Гусь: наколоть кожу, ошпарить кипятком, обсушить и натереть солью с перцем. Убрать в холодильник мариноваться.' },
    { k: 'a3', d: '30 дек', part: 'день', text: 'Сварить брусничный соус и морс, запечь свёклу. Подсушить крутоны для «Цезаря».' },
    { k: 'a4', d: '30 дек', part: 'вечер', text: 'Собрать чизкейк и убрать в холодильник на ночь. Замесить тесто для пряников и нарисовать шаблон козлика. Креветки, осьминога и осьминожков переложить из морозилки в холодильник — за ночь они оттают медленно, как и нужно.' },
    { k: 'a5', d: '31 дек', part: '9:00', text: 'Шампанское и безалкогольное игристое — в холодильник: им нужно 3–4 часа.' }
  ];

  function planSteps() {
    var S = hm(state.serve), c = calc(state.weight, S), list = [
      { k: 'salads', t: 10 * 60, text: 'Заготовки для салатов: промыть и высушить романо, рукколу и зелень, смешать заправку для «Цезаря» и айоли к осьминожкам — всё убрать в холодильник.' },
      { k: 'stuff', t: c.start - 30, text: 'Гусь: достать из холодильника, нафаршировать яблоками с черносливом, сколоть брюшко и связать ножки. Кончики крыльев — в фольгу.' },
      { k: 'oven', t: c.start, hot: 1, text: 'Духовка на 220 °C: гусь грудкой вниз на решётке над противнем с горячей водой — на ' + STAGE1 + ' минут.' },
      { k: 'flip', t: c.start + STAGE1, hot: 1, text: 'Перевернуть грудкой вверх, снизить до 160 °C и запекать ещё ' + dur(c.stage2) + ' — по 40 минут на каждый килограмм. Каждые 20 минут поливать жиром, лишний жир сливать в миску.' },
      { k: 'kasha', t: S - 110, text: 'Гречка: прокалить крупу на сухой сковороде и сварить в подсоленной воде. Укутать кастрюлю.' },
      { k: 'board', t: S - 100, text: 'Нарезка-«ёлочка» и канапе: достать продукты из холодильника и заняться сборкой. Осьминожков обсушить и запанировать в муке, яйце и сухарях.' },
      { k: 'apple', t: S - 65, text: 'Дольки яблок — вокруг гуся. Картофель очистить, отварить 8–10 минут и отправить на нижний уровень — с гусиным жиром, чесноком и розмарином.' },
      { k: 'octo', t: S - 55, hot: 1, text: 'Осьминожки: разогреть масло для фритюра до 180 °C и обжарить порциями по 5–6 штук — около 2 минут на порцию. Накрыть фольгой.' },
      { k: 'potato', t: S - 45, text: 'Картофель бэби для тёплого салата: отварить 15 минут и подрумянить с чесноком на оливковом масле. Накрыть — он ждёт осьминога.' },
      { k: 'crust', t: S - 35, hot: 1, text: 'Поднять температуру до 200–220 °C на 10–15 минут — румяная корочка. Следите, чтобы кожа не подгорела!' },
      { k: 'rest', t: S - REST, hot: 1, text: 'Гусь готов: сок из ножки прозрачный. Накрыть фольгой и дать отдохнуть 15–20 минут. Картофель — ещё на 15 минут на верхний уровень.' },
      { k: 'mush', t: S - REST, text: 'Гречка: обжарить лук и грибы на гусином жире, соединить с крупой и потомить под крышкой. Прогреть брусничный соус.' },
      { k: 'sea', t: S - 25, hot: 1, text: 'Морепродукты на плиту: креветки — в чесночном масле по 2 минуты с каждой стороны, осьминог — к картофелю ещё на 2–3 минуты с паприкой. Подать горячими, пока гусь отдыхает.' },
      { k: 'table', t: S - 15, text: 'Соленья — в вазочки, осьминожки — с айоли и лимоном. Морс разлить, глинтвейн прогреть. Стол: скатерть, свечи, мандарины.' },
      { k: 'dress', t: S - 8, text: 'Заправить «Цезарь» и свёклу с козьим сыром. В тёплый салат добавить рукколу, оливки, лук и лимон — и сразу на стол.' },
      { k: 'champ', t: S - 5, text: 'Шампанское — в ведёрко со льдом. Чизкейк достать из холодильника: ему нужно 20–30 минут.' },
      { k: 'serve', t: S, main: 1, text: 'Подача! Гусь — на большое блюдо с печёными яблоками и картофелем, брусничный соус — в соуснике. Горячие закуски с морепродуктами уже на столе.' }
    ];
    if (S < 23 * 60 + 55) list.push({ k: 'chimes', t: 23 * 60 + 55, main: 1, text: 'Бой курантов: наполнить бокалы и загадать желание. С Новым годом!' });
    list.sort(function (a, b) { return a.t - b.t; });
    return list;
  }

  function tlItem(it) {
    var cls = 'tl__item' + (state.done[it.k] ? ' is-done' : '') + (it.hot ? ' is-hot' : '') + (it.main ? ' is-main' : '');
    return '<li class="' + cls + '">' +
      '<div class="tl__time">' + it.time + '</div><div class="tl__dot"></div>' +
      '<label class="chk tl__card"><input type="checkbox" data-k="' + it.k + '"' + (state.done[it.k] ? ' checked' : '') + '>' +
      '<span class="chk__box"><svg class="ico"><use href="#i-check"/></svg></span>' +
      '<span class="chk__text">' + it.text + '</span></label></li>';
  }

  function renderPlan() {
    var el = $('#timeline'), html = '<div class="tl__group">Заранее</div><ul>';
    BEFORE.forEach(function (it) {
      html += tlItem({ k: it.k, time: it.d + '<small>' + it.part + '</small>', text: it.text });
    });
    html += '</ul><div class="tl__group">31 декабря</div><ul>';
    planSteps().forEach(function (it) { html += tlItem({ k: it.k, time: fmtHM(it.t), text: it.text, hot: it.hot, main: it.main }); });
    el.innerHTML = html + '</ul>';
  }

  function setDone(k, on) {
    if (on) state.done[k] = 1; else delete state.done[k];
    save();
    $$('[data-k="' + k + '"]').forEach(function (input) {
      input.checked = on;
      input.closest('.tl__item').classList.toggle('is-done', on);
    });
  }

  /* ================= Список покупок ================= */
  var SHOP = [
    { title: 'Птица, мясо и морепродукты', items: [
      { name: 'Гусь, тушка (потрошёная, 3,5–4 кг)', calc: function (n) { return n <= 6 ? '1 шт.' : '2 шт. (или одна 5–6 кг)'; } },
      { name: 'Креветки тигровые, сыро-мороженые (16/20)', per: 0.26, step: 0.1, unit: 'кг', note: '800 г в панцире — закуска, из остальных очистить 350 г для «Цезаря»' },
      { name: 'Осьминог, щупальца варёно-мороженые', per: 100, step: 50, unit: 'г', note: 'для тёплого салата' },
      { name: 'Осьминожки мини, варёно-мороженые', per: 80, step: 50, unit: 'г', note: 'для хрустящей закуски' },
      { name: 'Сёмга или форель слабосолёная', per: 40, step: 50, unit: 'г' },
      { name: 'Мясная нарезка: буженина, салями', per: 90, step: 50, unit: 'г' },
      { name: 'Икра красная', per: 28, step: 10, unit: 'г', note: '1 банка 140 г' }
    ] },
    { title: 'Молочное, яйца, сыр', items: [
      { name: 'Сыр для нарезки, 3–4 вида', per: 80, step: 50, unit: 'г' },
      { name: 'Пармезан', per: 16, step: 10, unit: 'г', note: 'для «Цезаря»' },
      { name: 'Козий сыр мягкий', per: 30, step: 50, unit: 'г' },
      { name: 'Сливочный сыр', per: 150, step: 50, unit: 'г', note: 'канапе и чизкейк' },
      { name: 'Йогурт греческий', per: 10, step: 50, unit: 'г', note: 'заправка для «Цезаря»' },
      { name: 'Сливки 33–35%', per: 40, step: 50, unit: 'мл' },
      { name: 'Масло сливочное', per: 80, step: 50, unit: 'г' },
      { name: 'Яйца', per: 0.8, step: 1, unit: 'шт.' },
      { name: 'Майонез', per: 35, step: 50, unit: 'г', note: 'немного: заправка для «Цезаря» и айоли' }
    ] },
    { title: 'Овощи, фрукты, зелень', items: [
      { name: 'Картофель', per: 0.24, step: 0.1, unit: 'кг', note: 'гарнир к гусю' },
      { name: 'Картофель молодой (бэби)', per: 120, step: 50, unit: 'г', note: 'для тёплого салата' },
      { name: 'Свёкла', per: 100, step: 100, unit: 'г' },
      { name: 'Салат романо', per: 0.4, step: 1, unit: 'шт.', note: 'для «Цезаря»' },
      { name: 'Руккола', per: 50, step: 50, unit: 'г' },
      { name: 'Помидоры черри', per: 100, step: 100, unit: 'г' },
      { name: 'Оливки каламата', per: 20, step: 50, unit: 'г', note: 'без косточек' },
      { name: 'Лук красный', per: 0.4, step: 1, unit: 'шт.' },
      { name: 'Перец болгарский (жёлтый)', per: 0.4, step: 1, unit: 'шт.', note: 'звёзды для нарезки и «ёлочки»' },
      { name: 'Укроп и петрушка', per: 0.8, step: 1, unit: 'пучок' },
      { name: 'Чеснок', per: 0.5, step: 1, unit: 'головка' },
      { name: 'Лимоны', per: 1.2, step: 1, unit: 'шт.' },
      { name: 'Яблоки', per: 0.3, step: 0.5, unit: 'кг', note: 'из них 5–6 кислых — для гуся' },
      { name: 'Мандарины', per: 0.4, step: 0.5, unit: 'кг' },
      { name: 'Апельсины', per: 1.2, step: 1, unit: 'шт.' },
      { name: 'Виноград', per: 160, step: 100, unit: 'г' },
      { name: 'Брусника или клюква (свежая или замороженная)', per: 120, step: 50, unit: 'г', note: 'соус, яблоки и морс' },
      { name: 'Грибы для гречки: шампиньоны или лесные', per: 80, step: 50, unit: 'г' },
      { name: 'Корнишоны маринованные', per: 0.2, step: 1, unit: 'банка' },
      { name: 'Грибы маринованные', per: 0.2, step: 1, unit: 'банка' },
      { name: 'Капуста квашеная', per: 100, step: 100, unit: 'г' },
      { name: 'Яблоки мочёные', per: 0.8, step: 1, unit: 'шт.' },
      { name: 'Имбирь свежий (для глинтвейна)', per: 4, step: 10, unit: 'г' }
    ] },
    { title: 'Бакалея и специи', items: [
      { name: 'Гречка', per: 60, step: 50, unit: 'г' },
      { name: 'Чернослив', per: 20, step: 50, unit: 'г' },
      { name: 'Грецкие орехи', per: 30, step: 50, unit: 'г' },
      { name: 'Мёд', per: 50, step: 50, unit: 'г' },
      { name: 'Сахар', per: 60, step: 50, unit: 'г' },
      { name: 'Сахарная пудра', per: 40, step: 50, unit: 'г' },
      { name: 'Мука', per: 100, step: 100, unit: 'г', note: 'пряники и панировка' },
      { name: 'Сухари панировочные (панко)', per: 24, step: 20, unit: 'г', note: 'для осьминожков' },
      { name: 'Печенье песочное (для чизкейка)', per: 50, step: 50, unit: 'г' },
      { name: 'Желатин', per: 4, step: 5, unit: 'г' },
      { name: 'Багет', per: 0.4, step: 1, unit: 'шт.', note: 'канапе и крутоны для «Цезаря»' },
      { name: 'Крекеры или хлебцы', per: 0.2, step: 1, unit: 'уп.' },
      { name: 'Масло оливковое', per: 40, step: 50, unit: 'мл' },
      { name: 'Масло растительное (для фритюра)', per: 80, step: 100, unit: 'мл', note: 'для осьминожков' },
      { name: 'Уксус бальзамический', per: 0.2, step: 1, unit: 'бут.' },
      { name: 'Вустерский соус', fixed: '1 фл.', note: 'несколько капель в «Цезарь»' },
      { name: 'Корица (палочки)', per: 0.8, step: 1, unit: 'шт.' },
      { name: 'Паприка копчёная и хлопья чили', fixed: 'по 1 уп.' },
      { name: 'Пряности: гвоздика, бадьян, имбирь и корица молотые, сода', fixed: 'по 1 уп.' },
      { name: 'Розмарин, тимьян или майоран', per: 0.2, step: 1, unit: 'уп.' },
      { name: 'Лавровый лист, горчица (для глазури)', fixed: 'по 1 шт.' }
    ] },
    { title: 'Напитки', items: [
      { name: 'Шампанское или игристое', per: 0.4, step: 1, unit: 'бут. 0,75 л' },
      { name: 'Игристое безалкогольное (для детей)', per: 0.4, step: 1, unit: 'бут.' },
      { name: 'Вино красное сухое (для глинтвейна)', per: 0.15, step: 1, unit: 'бут.' },
      { name: 'Сок мандариновый или апельсиновый (для желе)', per: 100, step: 250, unit: 'мл' },
      { name: 'Вода минеральная, с газом и без', per: 0.4, step: 1, unit: 'л' }
    ] },
    // необязательный блок: в общий прогресс не входит
    { title: 'Классика по желанию', opt: 1, note: 'Понадобится, только если раскроете блок «Классика по желанию» в разделе салатов.', items: [
      { name: 'Картофель', per: 0.22, step: 0.1, unit: 'кг' },
      { name: 'Морковь', per: 100, step: 100, unit: 'г' },
      { name: 'Свёкла', per: 120, step: 100, unit: 'г' },
      { name: 'Лук репчатый', per: 0.4, step: 1, unit: 'шт.' },
      { name: 'Зелёный лук', per: 0.2, step: 1, unit: 'пучок' },
      { name: 'Зелёный горошек (консервы)', per: 0.2, step: 1, unit: 'банка' },
      { name: 'Огурцы солёные', per: 70, step: 50, unit: 'г' },
      { name: 'Яйца', per: 2.4, step: 1, unit: 'шт.' },
      { name: 'Куриное филе', per: 120, step: 50, unit: 'г', note: 'для оливье можно взять докторскую колбасу' },
      { name: 'Сельдь слабосолёная, филе', per: 70, step: 50, unit: 'г' },
      { name: 'Грецкие орехи', per: 14, step: 10, unit: 'г' },
      { name: 'Гранат', per: 0.4, step: 1, unit: 'шт.' },
      { name: 'Майонез', per: 100, step: 50, unit: 'г' }
    ] }
  ];

  function itemQty(it, n) {
    if (it.fixed) return it.fixed;
    if (it.calc) return it.calc(n);
    var step = it.step || 1, v = Math.ceil(it.per * n / step - 1e-9) * step;
    if (v < step) v = step;
    return num(v) + ' ' + it.unit;
  }

  function shopItemHtml(it, id) {
    return '<li><label class="chk' + (state.done[id] ? ' is-on' : '') + '">' +
      '<input type="checkbox" data-id="' + id + '"' + (state.done[id] ? ' checked' : '') + '>' +
      '<span class="chk__box"><svg class="ico"><use href="#i-check"/></svg></span>' +
      '<span class="chk__text">' + it.name + (it.note ? '<small>' + it.note + '</small>' : '') +
      '<span class="qty">' + itemQty(it, state.persons) + '</span></span></label></li>';
  }

  function renderShop() {
    var el = $('#shop-list'), html = '';
    SHOP.forEach(function (g, gi) {
      html += '<section class="shop-group' + (g.opt ? ' shop-group--opt" data-opt="' : '') + '"><h3>' + g.title + '</h3>' +
        (g.note ? '<p class="shop-group__note">' + g.note + '</p>' : '') + '<ul>' +
        g.items.map(function (it, ii) { return shopItemHtml(it, 's' + gi + '-' + ii); }).join('') + '</ul></section>';
    });
    el.innerHTML = html;
    updateProgress();
  }

  // необязательная «классика» в общий прогресс не входит
  function mainInputs() {
    return $$('#shop-list input[type=checkbox]').filter(function (i) { return !i.closest('[data-opt]'); });
  }

  function updateProgress() {
    var all = mainInputs();
    var done = all.filter(function (i) { return i.checked; }).length;
    $('#shop-progress-text').textContent = 'Куплено ' + done + ' из ' + all.length;
    $('#shop-progress-bar').style.width = (all.length ? done / all.length * 100 : 0) + '%';
    var btn = $('#checkall-btn'), full = all.length > 0 && done === all.length;
    btn.innerHTML = '<svg class="ico"><use href="#i-' + (full ? 'reset' : 'check') + '"/></svg>' + (full ? 'Снять отметки' : 'Отметить всё');
  }

  function syncPersons() {
    $('#p-out').textContent = state.persons + ' ' + plural(state.persons, ['человек', 'человека', 'человек']);
    $('#p-minus').disabled = state.persons <= 3;
    $('#p-plus').disabled = state.persons >= 10;
  }

  function shopText() {
    var lines = ['Новогодний стол на ' + state.persons + ' ' + plural(state.persons, ['человека', 'человек', 'человек']) + ' — список покупок', ''];
    SHOP.forEach(function (g) {
      lines.push(g.title + (g.opt ? ' (только если будете готовить классические салаты):' : ':'));
      g.items.forEach(function (it) { lines.push('• ' + it.name + ' — ' + itemQty(it, state.persons)); });
      lines.push('');
    });
    return lines.join('\n');
  }

  function copyText(text, ok) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      document.body.removeChild(ta); ok();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback);
    else fallback();
  }

  /* ================= Звёзды, снег и салют ================= */
  var bgC = document.getElementById('bg'), fxC = document.getElementById('fx');
  var bctx = bgC.getContext('2d'), fctx = fxC.getContext('2d');
  var W = 0, H = 0, flakes = [], stars = [], rockets = [], sparks = [];
  var rafId = 0, tPrev = 0, nextLaunch = 0, heroVisible = true, looping = false;
  var snowOn = !!state.snow && !reduceMotion;
  var HUES = [44, 352, 146, 206, 28, 322];
  var snowBtn = $('#snow-btn');

  function makeFlake(anyY) {
    var r = Math.random();
    return { x: Math.random() * W, y: anyY ? Math.random() * H : -8, r: 0.9 + r * r * 3, v: 0.35 + r * 1.1, w: Math.random() * 6.28, a: 0.35 + r * 0.55 };
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), i;
    W = document.documentElement.clientWidth; H = window.innerHeight;
    [bgC, fxC].forEach(function (c) {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      c.style.width = W + 'px'; c.style.height = H + 'px';
    });
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = [];
    for (i = 0; i < Math.min(150, Math.round(W * H / 14000)); i++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, r: 0.4 + Math.random() * 1.1, p: Math.random() * 6.28, s: 0.6 + Math.random() * 1.6, gold: Math.random() < 0.22 });
    }
    flakes = [];
    for (i = 0; i < Math.min(240, Math.round(W * H / 8500)); i++) flakes.push(makeFlake(true));
    drawStars(performance.now());
  }

  function drawStars(t) {
    bctx.clearRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      bctx.globalAlpha = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.s + s.p));
      bctx.fillStyle = s.gold ? '#ffe9a6' : '#ffffff';
      bctx.beginPath(); bctx.arc(s.x, s.y, s.r, 0, 6.283); bctx.fill();
    }
    bctx.globalAlpha = 1;
  }

  function drawSnow(dt, t) {
    var wind = Math.sin(t * 0.35) * 0.35;
    fctx.fillStyle = '#ffffff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.w += 0.012 * dt;
      f.x += (Math.sin(f.w) * 0.38 + wind) * dt;
      if (f.y > H + 8) { flakes[i] = makeFlake(false); continue; }
      if (f.x < -10) f.x = W + 8; else if (f.x > W + 10) f.x = -8;
      fctx.globalAlpha = f.a;
      fctx.beginPath(); fctx.arc(f.x, f.y, f.r, 0, 6.283); fctx.fill();
    }
    fctx.globalAlpha = 1;
  }

  // форма: 0 — сфера, 1 — кольцо, 2 — «ива»
  function explode(x, y, hue, big, shape) {
    var n = big ? 120 : 70 + ((Math.random() * 40) | 0);
    if (sparks.length > 1100) return;
    if (shape == null) shape = Math.random() < 0.22 ? 1 : (Math.random() < 0.18 ? 2 : 0);
    for (var i = 0; i < n; i++) {
      var ang = shape === 1 ? i / n * 6.283 : Math.random() * 6.283;
      var sp = shape === 1 ? 3.4 + Math.random() * 0.25 : (shape === 2 ? 1 + Math.random() * 2.6 : 0.8 + Math.sqrt(Math.random()) * 4.6);
      if (big) sp *= 1.15;
      var life = shape === 2 ? 120 + Math.random() * 60 : 60 + Math.random() * 40;
      sparks.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: life, max: life,
        hue: shape === 2 ? 42 + Math.random() * 8 : hue + (Math.random() * 26 - 13),
        light: Math.random() < 0.2 ? 92 : 55 + Math.random() * 15, w: Math.random() < 0.3 ? 2.4 : 1.5,
        fl: Math.random() < 0.5, g: shape === 2 ? 0.028 : 0.045 });
    }
  }

  function launch(x, ty, big, hue) {
    rockets.push({ x: x, y: H + 6, vx: (Math.random() - 0.5) * 1.6, vy: -(Math.sqrt(H) * 0.5) - 2, ty: ty,
      hue: hue == null ? HUES[(Math.random() * HUES.length) | 0] : hue, big: !!big });
    ensureLoop();
  }

  function drawFireworks(dt) {
    if (!rockets.length && !sparks.length) return;
    var i, p, r, fr = Math.pow(0.984, dt);
    fctx.globalCompositeOperation = 'lighter';
    fctx.lineCap = 'round';
    for (i = rockets.length - 1; i >= 0; i--) {
      r = rockets[i];
      r.vy += 0.05 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      fctx.strokeStyle = 'rgba(255,226,160,.95)'; fctx.lineWidth = 2;
      fctx.beginPath(); fctx.moveTo(r.x - r.vx * dt * 2.5, r.y - r.vy * dt * 2.5); fctx.lineTo(r.x, r.y); fctx.stroke();
      if (Math.random() < 0.45 * dt) sparks.push({ x: r.x, y: r.y, vx: (Math.random() - 0.5) * 0.6, vy: Math.random() * 0.6, life: 14 + Math.random() * 10, max: 24, hue: 44, light: 80, w: 1.2, fl: false, g: 0.02 });
      if (r.vy > -2 || r.y <= r.ty) { explode(r.x, r.y, r.hue, r.big); rockets.splice(i, 1); }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      p = sparks[i];
      p.vx *= fr; p.vy = p.vy * fr + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      var a = Math.min(1, p.life / (p.max * 0.35)) * (p.fl ? 0.5 + 0.5 * Math.random() : 1);
      fctx.strokeStyle = 'hsla(' + p.hue + ',100%,' + p.light + '%,' + a.toFixed(3) + ')';
      fctx.lineWidth = p.w;
      fctx.beginPath(); fctx.moveTo(p.x - p.vx * dt * 2.6, p.y - p.vy * dt * 2.6); fctx.lineTo(p.x, p.y); fctx.stroke();
    }
    fctx.globalCompositeOperation = 'source-over';
  }

  function frame(t) {
    rafId = 0;
    var dt = Math.min(3, (t - tPrev) / 16.667) || 1;
    tPrev = t;
    drawStars(t);
    fctx.clearRect(0, 0, W, H);
    if (snowOn) drawSnow(dt, t * 0.001);
    drawFireworks(dt);
    if (heroVisible && t > nextLaunch) {
      launch(W * (0.12 + Math.random() * 0.76), H * (0.08 + Math.random() * 0.3), Math.random() < 0.3);
      nextLaunch = t + 2400 + Math.random() * 2800;
    }
    looping = false;
    ensureLoop();
  }

  function ensureLoop() {
    if (looping || rafId || reduceMotion || document.hidden) return;
    if (!(snowOn || rockets.length || sparks.length || heroVisible)) return;
    looping = true;
    rafId = requestAnimationFrame(frame);
  }

  function burst(x, y) { launch(x - 30 - Math.random() * 60, Math.max(60, y - 20 - Math.random() * 80), true); }

  function volley() {
    for (var i = 0; i < 6; i++) {
      (function (i) {
        setTimeout(function () { launch(W * (0.12 + Math.random() * 0.76), H * (0.08 + Math.random() * 0.32), i % 2 === 0); }, i * 240);
      })(i);
    }
  }

  function setSnow(on) {
    state.snow = on; save();
    snowOn = on && !reduceMotion;
    snowBtn.classList.toggle('is-on', on);
    snowBtn.setAttribute('aria-pressed', String(on));
    snowBtn.dataset.tip = on ? 'Снег: включён' : 'Снег: выключен';
    if (!snowOn && !sparks.length && !rockets.length) fctx.clearRect(0, 0, W, H);
    ensureLoop();
  }

  /* ================= Гирлянда ================= */
  function buildGarland() {
    var g = $('#garland');
    var w = g.clientWidth || window.innerWidth, h = 96, seg = Math.max(2, Math.round(w / 230)), sw = w / seg, sag = 44;
    var d = 'M0 6', bulbs = '', colors = ['#ff5a6e', '#ffe08a', '#7cc7ff', '#5ee0a0'];
    for (var i = 0; i < seg; i++) {
      var x1 = (i + 0.5) * sw, x2 = (i + 1) * sw, cy = 6 + 2 * sag;
      d += 'Q' + x1.toFixed(1) + ' ' + cy + ' ' + x2.toFixed(1) + ' 6';
      for (var k = 1; k <= 4; k++) {
        var t = k / 5, mt = 1 - t, n = i * 4 + k, c = colors[n % colors.length];
        var bx = mt * mt * (i * sw) + 2 * mt * t * x1 + t * t * x2;
        var by = mt * mt * 6 + 2 * mt * t * cy + t * t * 6;
        bulbs += '<g class="bulb" style="--d:' + ((n % 6) * 0.4).toFixed(1) + 's;color:' + c + '">' +
          '<line x1="' + bx.toFixed(1) + '" y1="' + by.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + (by + 7).toFixed(1) + '" stroke="#2b3a4d" stroke-width="1.6"/>' +
          '<rect x="' + (bx - 3.5).toFixed(1) + '" y="' + (by + 6).toFixed(1) + '" width="7" height="6" rx="1.5" fill="#3a4a5e"/>' +
          '<circle class="glow" cx="' + bx.toFixed(1) + '" cy="' + (by + 19).toFixed(1) + '" r="11" fill="' + c + '" filter="url(#g-blur)"/>' +
          '<ellipse cx="' + bx.toFixed(1) + '" cy="' + (by + 19).toFixed(1) + '" rx="6" ry="8" fill="' + c + '"/></g>';
      }
    }
    g.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    g.innerHTML = '<defs><filter id="g-blur" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="5"/></filter></defs>' +
      '<path d="' + d + '" fill="none" stroke="#3a4a5e" stroke-width="2"/>' + bulbs;
  }

  /* ================= Отсчёт до Нового года ================= */
  var cd = $('#countdown'), cdTarget;
  function tickCountdown() {
    var diff = cdTarget - Date.now();
    if (diff <= 0) { cd.classList.add('is-over'); return; }
    var s = Math.floor(diff / 1000);
    var vals = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    $$('.count__num', cd).forEach(function (el) {
      var v = vals[el.dataset.u], txt = (el.dataset.u !== 'd' && v < 10 ? '0' : '') + v;
      if (el.textContent === txt) return;
      el.textContent = txt;
      el.parentNode.classList.remove('is-tick'); void el.parentNode.offsetWidth;
      el.parentNode.classList.add('is-tick');
    });
  }

  /* ================= Бой курантов ================= */
  var chimesEl = $('#chimes'), chNum = $('#chimes-num'), chTitle = $('#chimes-title');
  var chTimers = [], audio = null, chRunning = false;

  function drawTicks() {
    var html = '';
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, r1 = i % 3 === 0 ? 70 : 77, r2 = 84;
      html += '<line x1="' + (100 + Math.sin(a) * r1).toFixed(1) + '" y1="' + (100 - Math.cos(a) * r1).toFixed(1) +
        '" x2="' + (100 + Math.sin(a) * r2).toFixed(1) + '" y2="' + (100 - Math.cos(a) * r2).toFixed(1) + '" stroke-width="' + (i % 3 === 0 ? 4 : 2) + '"/>';
    }
    $('#clock-ticks').innerHTML = html;
  }

  // колокол: несколько затухающих синусоид с негармоничными частотами
  function bellSound(ac, t, f, dur, vol) {
    var partials = [[0.5, 0.5], [1, 1], [1.19, 0.32], [1.56, 0.26], [2, 0.2], [2.51, 0.1], [2.66, 0.08], [3.01, 0.05]];
    for (var i = 0; i < partials.length; i++) {
      var m = partials[i][0], a = partials[i][1], end = Math.max(t + 0.05, t + dur * (1.3 - m * 0.2));
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol * a, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(end + 0.05);
    }
  }

  function strike(n) {
    return function () {
      if (!chRunning) return;
      chNum.textContent = n;
      chNum.classList.remove('is-pop'); void chNum.offsetWidth; chNum.classList.add('is-pop');
      if (!reduceMotion) { explode(W * (0.2 + Math.random() * 0.6), H * (0.1 + Math.random() * 0.3), HUES[(Math.random() * HUES.length) | 0], false); ensureLoop(); }
    };
  }

  function closeChimes() {
    chTimers.forEach(clearTimeout); chTimers = []; chRunning = false;
    chimesEl.classList.remove('is-open', 'is-run');
    document.body.classList.remove('no-scroll');
    if (audio && audio.state === 'running') { try { audio.suspend(); } catch (e) { /* ignore */ } }
  }

  function openChimes() {
    closeChimes();
    chimesEl.classList.add('is-open'); document.body.classList.add('no-scroll');
    void chimesEl.offsetWidth; chimesEl.classList.add('is-run');
    chNum.innerHTML = '&nbsp;'; chTitle.textContent = 'Бой курантов'; chTitle.classList.remove('is-final');
    chRunning = true;

    var AC = window.AudioContext || window.webkitAudioContext, ac = null;
    if (AC) { try { ac = audio || (audio = new AC()); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } }
    var now = ac ? ac.currentTime + 0.12 : 0;
    [0.5, 1.8, 3.1, 4.4].forEach(function (d) { if (ac) bellSound(ac, now + d, 174.6, 3.4, 0.5); });
    for (var i = 0; i < 12; i++) {
      if (ac) bellSound(ac, now + 6.1 + i * 0.95, 523.3, 2.3, 0.3);
      chTimers.push(setTimeout(strike(i + 1), 6100 + i * 950));
    }
    chTimers.push(setTimeout(function () {
      if (!chRunning) return;
      chNum.innerHTML = '&nbsp;';
      chTitle.textContent = 'С Новым 2027 годом!'; chTitle.classList.add('is-final');
      for (var j = 0; j < 7; j++) {
        (function (j) { setTimeout(function () { if (chRunning) launch(W * (0.1 + Math.random() * 0.8), H * (0.06 + Math.random() * 0.4), true); }, j * 180); })(j);
      }
    }, 17800));
    chTimers.push(setTimeout(closeChimes, 24500));
  }

  /* ================= Появление, навигация, события ================= */
  function setupReveal() {
    $$('.grid, .stats, .rules, .trad, .gallery, .overview, .facts, .serving__list, .week, .day__menu').forEach(function (box) {
      $$('.reveal', box).forEach(function (el, i) { el.style.setProperty('--i', i % 8); });
    });
    var items = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  function setupNav() {
    var nav = $('#topnav'), hero = $('#top'), bar = $('#progress'), queued = false;
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop, doc = document.documentElement;
      nav.classList.toggle('is-show', y > hero.offsetHeight - 90);
      var max = doc.scrollHeight - doc.clientHeight;
      bar.style.width = (max > 0 ? Math.min(100, y / max * 100) : 0) + '%';
      queued = false;
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    var links = $$('.navlink'), sections = links.map(function (a) { return $(a.getAttribute('href')); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(function (s) { if (s) io.observe(s); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { heroVisible = entries[0].isIntersecting; if (heroVisible) ensureLoop(); }, { threshold: 0.03 }).observe(hero);
    }
  }

  function setServe(v) {
    if (!/^\d\d:\d\d$/.test(v)) { renderCalc(); return; }
    var m = hm(v);
    m = Math.min(23 * 60 + 30, Math.max(14 * 60, m));
    state.serve = fmtHM(m);
    save(); renderCalc(); renderPlan();
  }

  function changeWeight(delta) {
    var w = Math.round((state.weight + delta) * 10) / 10;
    state.weight = Math.min(6, Math.max(2.5, w));
    save(); renderCalc(); renderPlan();
  }

  function setupMenuEvents() {
    $('#w-range').addEventListener('input', function (e) {
      state.weight = +e.target.value || 4; save(); renderCalc(); renderPlan();
    });
    $$('.serve-select').forEach(function (el) { el.addEventListener('change', function () { setServe(el.value); }); });
    $('#w-minus').addEventListener('click', function () { changeWeight(-0.5); });
    $('#w-plus').addEventListener('click', function () { changeWeight(0.5); });

    $('#timeline').addEventListener('change', function (e) { if (e.target.dataset.k) setDone(e.target.dataset.k, e.target.checked); });

    $('#shop-list').addEventListener('change', function (e) {
      var id = e.target.dataset.id; if (!id) return;
      if (e.target.checked) state.done[id] = 1; else delete state.done[id];
      e.target.closest('.chk').classList.toggle('is-on', e.target.checked);
      save(); updateProgress();
    });
    $('#p-minus').addEventListener('click', function () { if (state.persons > 3) { state.persons--; save(); syncPersons(); renderShop(); } });
    $('#p-plus').addEventListener('click', function () { if (state.persons < 10) { state.persons++; save(); syncPersons(); renderShop(); } });
    $('#checkall-btn').addEventListener('click', function () {
      var all = mainInputs(), full = all.every(function (i) { return i.checked; });
      all.forEach(function (i) { if (!full) state.done[i.dataset.id] = 1; else delete state.done[i.dataset.id]; });
      save(); renderShop();
    });
    $('#copy-btn').addEventListener('click', function () {
      var btn = this;
      copyText(shopText(), function () {
        var old = btn.innerHTML;
        btn.innerHTML = '<svg class="ico"><use href="#i-check"/></svg>Скопировано';
        btn.disabled = true;
        setTimeout(function () { btn.innerHTML = old; btn.disabled = false; }, 2200);
      });
    });

  }

  // общее для обеих страниц: плавающие кнопки, печать и клик по первому экрану
  function setupEvents() {
    if ($('#timeline')) setupMenuEvents();
    snowBtn.addEventListener('click', function () { setSnow(!state.snow); });
    $('#fw-btn').addEventListener('click', function () { if (!reduceMotion) volley(); });
    if ($('#chimes')) {
      $('#chimes-btn').addEventListener('click', openChimes);
      $('#chimes-close').addEventListener('click', closeChimes);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && chRunning) closeChimes(); });
    }
    $('#print-btn').addEventListener('click', function () {
      var closed = $$('details:not([open])');
      closed.forEach(function (d) { d.open = true; });
      window.print();
      setTimeout(function () { closed.forEach(function (d) { d.open = false; }); }, 800);
    });

    $('#top').addEventListener('click', function (e) {
      if (reduceMotion || e.target.closest('a,button,input,label,summary')) return;
      burst(e.clientX, e.clientY);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; looping = false; }
      else { tPrev = performance.now(); ensureLoop(); }
    });

    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () { resize(); buildGarland(); }, 160); });

    if (reduceMotion) { var hint = $('.hero__hint'); if (hint) hint.hidden = true; }
  }

  /* ================= Запуск ================= */
  function init() {
    // первые три дня января показываем «уже наступил», дальше считаем до следующего года
    var y = new Date().getFullYear();
    cdTarget = new Date(y, 0, 1).getTime();
    if (Date.now() > cdTarget + 3 * 864e5) cdTarget = new Date(y + 1, 0, 1).getTime();

    if ($('#clock-ticks')) drawTicks();
    buildGarland(); resize();
    if ($('#timeline')) { buildServeOptions(); renderCalc(); renderPlan(); renderShop(); syncPersons(); }
    snowBtn.classList.toggle('is-on', state.snow);
    snowBtn.setAttribute('aria-pressed', String(state.snow));
    snowBtn.dataset.tip = state.snow ? 'Снег: включён' : 'Снег: выключен';
    if (cd) { tickCountdown(); setInterval(tickCountdown, 1000); }
    setupReveal(); setupNav(); setupEvents();
    ensureLoop();
  }

  // помощники для страницы каникул (js/holidays.js)
  window.NY = { $: $, $$: $$, num: num, plural: plural, pad2: pad2, hm: hm, fmtHM: fmtHM, dur: dur, itemQty: itemQty, copyText: copyText };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
