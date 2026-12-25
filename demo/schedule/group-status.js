(() => {
  const key = 'ritm-group-status-v1';
  let rows = [],
    ready = false,
    busy = false;
  const valid = (a) =>
    Array.isArray(a) &&
    a.every(
      (r) =>
        r &&
        ['group', 'status', 'start', 'end'].every(
          (k) => typeof r[k] === 'string',
        ) &&
        /^\d{4}-\d{2}-\d{2}$/.test(r.start) &&
        /^\d{4}-\d{2}-\d{2}$/.test(r.end) &&
        r.start <= r.end,
    );
  try {
    const a = JSON.parse(localStorage.getItem(key));
    if (valid(a)) {
      rows = a;
      ready = true;
    }
  } catch {}
  const norm = (s) =>
    String(s || '')
      .trim()
      .toUpperCase()
      .replace(/[\s–—]/g, (c) => (c.trim() ? '-' : ''));
  window.ritmGroupStatus = (d) => {
    const g = norm(
      window.diaryOverrideGroup?.() ||
        document.getElementById('heroGroup')?.textContent,
    );
    return ready
      ? rows.find((r) => norm(r.group) === g && r.start <= d && d <= r.end) ||
          null
      : null;
  };
  window.ritmGroupStatusReady = () => ready;
  async function sync() {
    if (busy) return;
    busy = true;
    try {
      const a = RitmDemo.statuses();
      if (!valid(a)) throw Error('Invalid status data');
      rows = a;
      ready = true;
      try {
        localStorage.setItem(key, JSON.stringify(a));
      } catch {}
      window.dispatchEvent(new Event('ritm-group-status'));
    } catch (e) {
      console.warn('Group status sync failed', e);
    } finally {
      busy = false;
    }
  }
  window.ritmSyncGroupStatus = sync;
  document.getElementById('scheduleRefresh')?.addEventListener('click', sync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync();
  });
  sync();
})();
