(() => {
  const C = window.ExamCore,
    $ = (id) => document.getElementById(id),
    key = 'ritm-exams-google-v1';
  let saved = [],
    loaded = false,
    busy = false,
    failed = false;
  try {
    const cached = localStorage.getItem(key);
    if (cached) {
      const data = JSON.parse(cached);
      if (Array.isArray(data) && data.every(C.valid)) {
        saved = data;
        loaded = true;
      }
    }
  } catch {}
  const group = () =>
    window.diaryOverrideGroup?.() || $('heroGroup')?.textContent || '';
  const own = () => saved.filter((e) => C.norm(e.group) === C.norm(group()));
  window.ritmExamsForDay = (d) => own().filter((e) => e.date === d);
  window.ritmExamStatus = () => {
    if (busy && !loaded) return 'Загрузка экзаменов…';
    if (failed && !loaded)
      return 'Не удалось загрузить экзамены. Обновите расписание.';
    if (!loaded) return 'Экзамены ещё не загружены';
    if (!own().length)
      return (
        'В таблице нет экзаменов для группы ' +
        group() +
        (failed ? ' (сохранённые данные)' : '')
      );
    return failed ? 'Экзамены: сохранённые данные' : '';
  };
  function refresh() {
    window.dispatchEvent(new Event('ritm-exams'));
  }
  async function sync() {
    if (busy) return;
    busy = true;
    refresh();
    try {
      const data = RitmDemo.exams();
      if (!Array.isArray(data.exams) || !data.exams.every(C.valid))
        throw Error('Invalid exams');
      saved = data.exams;
      loaded = true;
      failed = false;
      try {
        localStorage.setItem(key, JSON.stringify(saved));
      } catch {}
    } catch (e) {
      failed = true;
      console.warn('Exam sync failed', e);
    } finally {
      busy = false;
      refresh();
    }
  }
  window.ritmSyncExams = sync;
  sync();
  $('scheduleRefresh')?.addEventListener('click', sync);
  setInterval(() => {
    if (!document.hidden) sync();
  }, 300000);
  new MutationObserver(refresh).observe($('heroGroup'), {
    childList: true,
    subtree: true,
    characterData: true,
  });
})();
