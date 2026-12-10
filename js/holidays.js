/* =========================================================
   Новогодние каникулы — календарь и список покупок
   Общие эффекты (снег, гирлянда, салют, навигация) — в app.js
   ========================================================= */
(function () {
  'use strict';

  var NY = window.NY;
  var $ = NY.$, $$ = NY.$$, plural = NY.plural, copyText = NY.copyText, itemQty = NY.itemQty;

  /* ================= Какой сегодня день ================= */
  var START = new Date(2027, 0, 1), END = new Date(2027, 0, 9);

  function setupToday() {
    var box = $('#today');
    if (!box) return;
    var link = $('#today-link'), text = $('#today-text');
    var now = new Date(), day = (now >= START && now < END) ? now.getDate() : 0;
    if (day) {
      var sec = $('#d' + day);
      text.innerHTML = 'Сегодня ' + day + ' января — <b>' + (sec ? sec.getAttribute('data-title') : '') + '</b>.';
      link.href = '#d' + day;
      link.textContent = 'Меню на сегодня';
      var nav = $('.navlink[href="#d' + day + '"]');
      if (nav) nav.classList.add('is-today');
    } else if (now < START) {
      var left = Math.ceil((START - now) / 864e5);
      text.textContent = 'До каникул ' + left + ' ' + plural(left, ['день', 'дня', 'дней']) + '. Меню на все восемь дней уже составлено.';
      link.textContent = 'Начать с первого дня';
    } else {
      text.textContent = 'Каникулы 2027 года прошли — но рецептами можно пользоваться всю зиму.';
      link.textContent = 'Начать с первого дня';
    }
    box.hidden = false;
  }

  /* ================= Список покупок: две закупки ================= */
  var KEY = 'ny-holidays-2027';
  var state = { persons: 5, done: {} };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved) {
      if (saved.persons) state.persons = Math.min(12, Math.max(2, +saved.persons || 5));
      if (saved.done && typeof saved.done === 'object') state.done = saved.done;
    }
  } catch (e) { /* приватный режим — работаем без сохранения */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

  var TRIPS = [
    {
      title: 'Закупка № 1', when: '30 декабря, вместе с новогодней', covers: 'на 1–3 января',
      groups: [
        { title: 'Мясо и птица', items: [
          { name: 'Утиная грудка (филе на коже)', per: 0.8, step: 1, unit: 'шт.', note: 'заморозить, 1 января переложить в холодильник' },
          { name: 'Говяжий фарш (для мантов)', per: 140, step: 50, unit: 'г', note: 'заморозить, размораживать в холодильнике 1 января' },
          { name: 'Курдючный жир (для мантов)', fixed: '100 г', note: 'можно заменить сливочным маслом' }
        ] },
        { title: 'Молочное, яйца', items: [
          { name: 'Сметана', per: 80, step: 50, unit: 'г', note: 'к манты, в солянку и соусы' },
          { name: 'Сливки 20–33%', per: 40, step: 50, unit: 'мл', note: 'грибной суп' },
          { name: 'Масло сливочное', per: 50, step: 50, unit: 'г' },
          { name: 'Молоко', per: 40, step: 50, unit: 'мл', note: 'для пюре' },
          { name: 'Яйца', per: 0.6, step: 1, unit: 'шт.' }
        ] },
        { title: 'Овощи, фрукты, зелень', items: [
          { name: 'Картофель', per: 0.3, step: 0.1, unit: 'кг' },
          { name: 'Пекинская капуста', per: 0.2, step: 1, unit: 'кочан' },
          { name: 'Апельсины', per: 1, step: 1, unit: 'шт.' },
          { name: 'Морковь', per: 0.4, step: 1, unit: 'шт.' },
          { name: 'Лук репчатый', per: 1.4, step: 1, unit: 'шт.' },
          { name: 'Лук красный', per: 0.6, step: 1, unit: 'шт.' },
          { name: 'Тыква', per: 60, step: 50, unit: 'г', note: 'в начинку для мантов' },
          { name: 'Помидоры', per: 100, step: 100, unit: 'г', note: 'лучше «черри» или «сливки»' },
          { name: 'Шампиньоны', per: 100, step: 100, unit: 'г' },
          { name: 'Огурцы солёные', per: 40, step: 50, unit: 'г', note: 'для солянки, можно из новогодних запасов' },
          { name: 'Лимоны', per: 0.4, step: 1, unit: 'шт.' },
          { name: 'Перец острый', fixed: '1 шт.' },
          { name: 'Зелень: укроп, петрушка, кинза', per: 0.4, step: 1, unit: 'пучок' }
        ] },
        { title: 'Бакалея и специи', items: [
          { name: 'Мука', per: 140, step: 50, unit: 'г', note: 'тесто для мантов, суп и бефстроганов' },
          { name: 'Томатная паста', fixed: '1 маленькая банка' },
          { name: 'Помидоры в собственном соку', fixed: '2 банки', note: 'соус к мантам 2 и 8 января' },
          { name: 'Маслины без косточек', per: 0.2, step: 1, unit: 'банка' },
          { name: 'Сахар', per: 20, step: 50, unit: 'г' },
          { name: 'Мёд, горчица, соевый соус, уксус', fixed: 'по 1 шт.' },
          { name: 'Специи: зира, кориандр, острый перец, тимьян, тмин, лавровый лист', fixed: 'по 1 уп.' },
          { name: 'Батон', fixed: '1 шт.', note: 'гренки к супу' },
          { name: 'Хлеб ржаной', fixed: '1 буханка' },
          { name: 'Миндальные лепестки', fixed: '1 уп.', note: 'по желанию, в капустный салат' }
        ] }
      ]
    },
    {
      title: 'Закупка № 2', when: '3–4 января', covers: 'на 4–8 января',
      groups: [
        { title: 'Мясо и птица', items: [
          { name: 'Утка, тушка (2,4–3 кг)', calc: function (n) { return n <= 6 ? '1 шт.' : '2 шт.'; }, note: 'в морозилку; 5 января вечером — в холодильник' },
          { name: 'Говядина (вырезка или лопатка)', per: 140, step: 50, unit: 'г', note: 'бефстроганов' },
          { name: 'Копчёная утиная грудка', per: 100, step: 50, unit: 'г', note: 'поровну в суп и в салат' }
        ] },
        { title: 'Молочное, яйца', items: [
          { name: 'Сметана', per: 90, step: 50, unit: 'г', note: 'бефстроганов и салаты' },
          { name: 'Масло сливочное', per: 20, step: 50, unit: 'г' },
          { name: 'Яйца', per: 0.6, step: 1, unit: 'шт.', note: 'к лапше' }
        ] },
        { title: 'Овощи, фрукты, зелень', items: [
          { name: 'Морковь', per: 0.3, step: 0.1, unit: 'кг' },
          { name: 'Капуста белокочанная', per: 140, step: 50, unit: 'г', note: 'небольшой кочан' },
          { name: 'Яблоки', per: 1, step: 1, unit: 'шт.' },
          { name: 'Лук репчатый', per: 1, step: 1, unit: 'шт.' },
          { name: 'Лук красный', per: 0.2, step: 1, unit: 'шт.', note: 'в салат с уткой' },
          { name: 'Апельсины', per: 1, step: 1, unit: 'шт.' },
          { name: 'Руккола', per: 24, step: 50, unit: 'г' },
          { name: 'Свёкла', per: 100, step: 100, unit: 'г' },
          { name: 'Картофель', per: 80, step: 100, unit: 'г', note: 'в гороховый суп' },
          { name: 'Лимон', fixed: '1 шт.' },
          { name: 'Зелень', per: 0.2, step: 1, unit: 'пучок' }
        ] },
        { title: 'Бакалея', items: [
          { name: 'Лапша яичная', per: 50, step: 50, unit: 'г', note: 'или мука на домашнюю лапшу' },
          { name: 'Мука', per: 30, step: 50, unit: 'г' },
          { name: 'Чернослив', per: 20, step: 50, unit: 'г' },
          { name: 'Грецкие орехи', per: 30, step: 50, unit: 'г' },
          { name: 'Хлеб ржаной', fixed: '1 буханка', note: 'гренки к гороховому супу' },
          { name: 'Багет', fixed: '1 шт.' }
        ] }
      ]
    }
  ];

  function itemHtml(it, id) {
    return '<li><label class="chk' + (state.done[id] ? ' is-on' : '') + '">' +
      '<input type="checkbox" data-id="' + id + '"' + (state.done[id] ? ' checked' : '') + '>' +
      '<span class="chk__box"><svg class="ico"><use href="#i-check"/></svg></span>' +
      '<span class="chk__text">' + it.name + (it.note ? '<small>' + it.note + '</small>' : '') +
      '<span class="qty">' + itemQty(it, state.persons) + '</span></span></label></li>';
  }

  function renderShop() {
    var html = '';
    TRIPS.forEach(function (t, ti) {
      html += '<div class="trip"><div class="trip__head"><b>' + t.title + '</b><span>' + t.when + '</span>' +
        '<span class="trip__tag">' + t.covers + '</span></div><div class="shop-cols">';
      t.groups.forEach(function (g, gi) {
        html += '<section class="shop-group"><h3>' + g.title + '</h3><ul>' +
          g.items.map(function (it, ii) { return itemHtml(it, 'h' + ti + '-' + gi + '-' + ii); }).join('') + '</ul></section>';
      });
      html += '</div></div>';
    });
    $('#shop-list').innerHTML = html;
    updateProgress();
  }

  function updateProgress() {
    var all = $$('#shop-list input[type=checkbox]');
    var done = all.filter(function (i) { return i.checked; }).length;
    $('#shop-progress-text').textContent = 'Куплено ' + done + ' из ' + all.length;
    $('#shop-progress-bar').style.width = (all.length ? done / all.length * 100 : 0) + '%';
    var btn = $('#checkall-btn'), full = all.length > 0 && done === all.length;
    btn.innerHTML = '<svg class="ico"><use href="#i-' + (full ? 'reset' : 'check') + '"/></svg>' + (full ? 'Снять отметки' : 'Отметить всё');
  }

  function syncPersons() {
    $('#p-out').textContent = state.persons + ' ' + plural(state.persons, ['человек', 'человека', 'человек']);
    $('#p-minus').disabled = state.persons <= 2;
    $('#p-plus').disabled = state.persons >= 12;
  }

  function shopText() {
    var lines = ['Новогодние каникулы: список покупок на ' + state.persons + ' ' + plural(state.persons, ['человека', 'человек', 'человек']), ''];
    TRIPS.forEach(function (t) {
      lines.push(t.title + ' — ' + t.when + ' (' + t.covers + '):');
      t.groups.forEach(function (g) {
        lines.push('  ' + g.title + ':');
        g.items.forEach(function (it) { lines.push('  • ' + it.name + ' — ' + itemQty(it, state.persons)); });
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  function setupEvents() {
    $('#shop-list').addEventListener('change', function (e) {
      var id = e.target.dataset.id; if (!id) return;
      if (e.target.checked) state.done[id] = 1; else delete state.done[id];
      e.target.closest('.chk').classList.toggle('is-on', e.target.checked);
      save(); updateProgress();
    });
    $('#p-minus').addEventListener('click', function () { if (state.persons > 2) { state.persons--; save(); syncPersons(); renderShop(); } });
    $('#p-plus').addEventListener('click', function () { if (state.persons < 12) { state.persons++; save(); syncPersons(); renderShop(); } });
    $('#checkall-btn').addEventListener('click', function () {
      var all = $$('#shop-list input[type=checkbox]'), full = all.every(function (i) { return i.checked; });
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

  function init() {
    renderShop(); syncPersons(); setupToday(); setupEvents();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
