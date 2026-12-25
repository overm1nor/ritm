(() => {
  const $ = (id) => document.getElementById(id),
    group = $('scheduleGroup'),
    week = $('scheduleWeek'),
    day = $('scheduleDay'),
    status = $('scheduleStatus'),
    list = $('scheduleList');
  let data,
    manual = false,
    busy = false;
  const core = window.DiaryDashboard;
  const today = () =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' }).format(
      new Date(),
    );
  const label = (d) =>
    new Date(d + 'T12:00:00Z').toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      weekday: 'short',
      timeZone: 'UTC',
    });
  const norm = (s) => s.toUpperCase().replace(/\s/g, '').replace(/[–—]/g, '-');
  function opts(el, items, preferred) {
    el.replaceChildren(...items.map(([v, t]) => new Option(t, v)));
    if (items.some(([v]) => v === preferred)) el.value = preferred;
  }
  function render() {
    const w = data?.weeks.find((x) => x.id === week.value);
    if (!w) return;
    const old = group.value;
    const profile = window.diaryOverrideGroup() || $('heroGroup').textContent;
    const names = Object.keys(w.groups);
    const match = names.find((g) => norm(g) === norm(profile));
    window.ritmGroupOptions(
      group,
      names,
      manual ? old : match || old,
      w.days[0],
    );
    const previous = day.value;
    opts(
      day,
      w.days.map((d) => [d, label(d)]),
      w.days.includes(previous) ? previous : today(),
    );
    $('scheduleNotice').textContent = [
      w.type,
      w.status === 'draft'
        ? 'Предварительное расписание — возможны изменения'
        : w.status === 'ready'
          ? 'Готово'
          : 'Статус не указан',
      !manual && !match ? 'Выберите свою группу вручную' : '',
    ]
      .filter(Boolean)
      .join(' · ');
    draw();
  }
  const search = $('separatedSearch'),
    style = $('separatedStyle');
  try {
    style.checked = localStorage.getItem('ritm-separated') === '1';
  } catch {}
  style.onchange = () => {
    localStorage.setItem('ritm-separated', style.checked ? '1' : '0');
    draw();
  };
  search.oninput = draw;
  function draw() {
    if (window.diaryScheduleMode() === 'practice') return;
    const w = data?.weeks.find((x) => x.id === week.value);
    if (!w) return;
    list.replaceChildren();
    list.classList.toggle('separated-list', style.checked);
    const entries = (w.groups[group.value] || [])
      .filter((p) => p.date === day.value)
      .map((p) => ({
        ...p,
        parts: p.parts.filter((part) =>
          RitmSeparated.matches(part, search.value),
        ),
      }))
      .filter((p) => p.parts.length);
    if (!entries.length) {
      list.textContent = search.value.trim()
        ? 'Ничего не найдено.'
        : 'На этот день занятий в таблице нет.';
      return;
    }
    for (const p of entries) {
      const card = document.createElement('article');
      card.className = 'schedule-lesson';
      const time = document.createElement('div');
      time.className = 'schedule-time';
      time.textContent = p.number + ' пара\n' + p.time;
      const content = document.createElement('div');
      for (const part of p.parts) {
        if (style.checked) {
          const f = RitmSeparated.fields(part),
            block = document.createElement('section');
          block.className = 'separated-part';
          const badge = document.createElement('strong');
          badge.className = 'separated-type';
          badge.dataset.type = f.type;
          badge.textContent =
            f.type + (part.change === 'replacement' ? ' · Замена' : '');
          block.append(badge);
          if (part.previous) {
            const old = document.createElement('s');
            old.className = 'lesson-previous';
            old.textContent = part.previous;
            block.append(old);
          }
          for (const [label, value] of [
            ['Предмет', f.subject],
            ['Преподаватель', f.teacher],
            ['Место', f.place],
          ]) {
            const row = document.createElement('div'),
              caption = document.createElement('small'),
              val = document.createElement('div');
            row.className = 'separated-field';
            caption.textContent = label;
            val.textContent = value || 'Не указано';
            row.append(caption, val);
            block.append(row);
          }
          content.append(block);
          continue;
        }
        const text = document.createElement('div');
        text.className = 'schedule-subject';
        if (part.change) {
          const badge = document.createElement('small');
          badge.className = 'lesson-change ' + part.change;
          badge.textContent =
            part.change === 'replacement' ? 'Замена занятия' : 'Отменено';
          content.append(badge);
          card.classList.add('has-' + part.change);
          if (part.previous) {
            const old = document.createElement('s');
            old.className = 'lesson-previous';
            old.textContent = part.previous;
            content.append(old);
          }
          if (part.change === 'cancelled')
            text.classList.add('lesson-previous');
        }
        text.textContent = part.text;
        content.append(text);
        if (part.change !== 'cancelled' && core.isRemote(part)) {
          const remote = document.createElement('small');
          remote.className = 'lesson-remote';
          remote.textContent = '▣ Дистант · дистанционное занятие';
          content.append(remote);
        } else if (part.room) {
          const room = document.createElement('small');
          room.textContent = 'Аудитория: ' + part.room;
          content.append(room);
        }
      }
      card.append(time, content);
      list.append(card);
    }
    updateRest();
  }
  function updateRest() {
    if (window.diaryScheduleMode() === 'practice') return;
    const w = data?.weeks.find((x) => x.id === week.value),
      entries = (w?.groups[group.value] || []).filter(
        (p) => p.date === day.value,
      );
    const [h, m] = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Moscow',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .format(new Date())
      .split(':')
      .map(Number);
    const show = day.value === today() && core.dayFinished(entries, h * 60 + m);
    const old = list.querySelector('.schedule-rest');
    if (!show) {
      old?.remove();
      return;
    }
    if (old) return;
    const card = document.createElement('section');
    card.className = 'schedule-rest';
    card.innerHTML =
      '<svg viewBox="0 0 100 90" width="84" height="76" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M30 26q-8-8 0-16 M47 26q-8-8 0-16 M64 26q-8-8 0-16 M74 37h9a11 11 0 0 1 0 22H72 M20 77h60"/><path d="M23 34h51v19a25 25 0 0 1-51 0z" fill="currentColor"/></g></svg><strong>На сегодня всё!</strong><p>Все пары закончились. Можно выдохнуть и немного отдохнуть.</p><small>Хорошего отдыха ♡</small>';
    list.append(card);
  }
  setInterval(() => {
    if (
      !document.hidden &&
      !window.ritmScrolling &&
      list.getClientRects().length
    )
      updateRest();
  }, 30000);
  function publishDemoLoadState(phase) {
    if (window.ritmEntryMode !== 'demo') return;
    window.diaryDemoScheduleLoadState = phase;
    window.dispatchEvent(new Event('diary-demo-schedule-load'));
  }
  async function load(manualRefresh = false) {
    if (busy) return;
    busy = true;
    status.textContent = 'Обновление…';
    publishDemoLoadState('loading');
    try {
      data = RitmDemo.schedule();
      window.diarySchedule = data;
      window.dispatchEvent(new Event('diary-schedule'));
      const old = week.value,
        t = today();
      const current =
        data.weeks.find((w) => w.days[0] <= t && w.days.at(-1) >= t) ||
        data.weeks.find((w) => w.days[0] > t) ||
        data.weeks.at(-1);
      opts(
        week,
        data.weeks.map((w) => [
          w.id,
          `${label(w.days[0])} — ${label(w.days.at(-1))}${w.status === 'draft' ? ' · черновик' : ''}`,
        ]),
        old || current.id,
      );
      status.textContent =
        data.source === 'demo'
          ? 'Демонстрационное расписание'
          : data.source === 'live'
            ? 'Google Таблицы · обновлено ' +
              new Date(data.updatedAt).toLocaleTimeString('ru-RU')
            : data.source === 'snapshot'
              ? 'Резервная копия из загруженного файла · онлайн недоступен'
              : 'Нет связи с Google · показаны сохранённые данные';
      render();
      publishDemoLoadState(manualRefresh ? 'refreshed' : 'ready');
    } catch (e) {
      status.textContent = 'Не удалось загрузить расписание: ' + e.message;
      publishDemoLoadState('error');
    } finally {
      busy = false;
    }
  }
  window.addEventListener('diary-college-view', () => {
    manual = false;
    render();
  });
  week.addEventListener('change', render);
  group.addEventListener('change', () => {
    manual = true;
    draw();
  });
  day.addEventListener('change', draw);
  $('scheduleRefresh').addEventListener('click', () => load(true));
  new MutationObserver(() => {
    manual = false;
    if (data) render();
  }).observe($('heroGroup'), {
    childList: true,
    characterData: true,
    subtree: true,
  });
  load();
  setInterval(() => {
    if (!document.hidden) load();
  }, 300000);
})();
