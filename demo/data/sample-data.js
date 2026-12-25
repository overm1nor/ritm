window.ritmEntryMode = 'demo';
document.documentElement.dataset.entryMode = 'demo';
window.ritmSetEntryMode = () => {};
const RitmDemo = (() => {
  const groups = ['ДЕМО-101', 'ДЕМО-102', 'ДЕМО-103'];
  const scenarios = [
    'Обучение',
    'Производственная практика',
    'Учебная практика',
    'Каникулы',
    'Сессия',
    'Дистанционное обучение',
    'Занятия отменены',
    'Выходной',
  ];
  let current;
  try {
    current = localStorage.getItem('demo-scenario');
  } catch {}
  function scenario() {
    return scenarios.includes(current) ? current : scenarios[0];
  }
  function choose(value) {
    if (!scenarios.includes(value)) return;
    current = value;
    try {
      localStorage.setItem('demo-scenario', value);
    } catch {}
  }
  // Use the Moscow calendar even when the viewer is in another time zone.
  const calendar = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Moscow',
  });
  function date(offset = 0, now = new Date()) {
    const day = new Date(calendar.format(now) + 'T00:00:00Z');
    day.setUTCDate(day.getUTCDate() + offset);
    return day.toISOString().slice(0, 10);
  }
  const lessons = [
    ['Программирование', '09:00–10:30', 'Преподаватель А. А.'],
    ['Математика', '10:40–12:10', 'Преподаватель Б. Б.'],
    ['Сетевые технологии', '12:40–14:10', 'Преподаватель В. В.'],
  ];
  function schedule(now = new Date()) {
    const monday = -((new Date(date(0, now)).getUTCDay() + 6) % 7);
    const weeks = Array.from({ length: 9 }, (_, i) => {
      const days = Array.from({ length: 7 }, (_, j) =>
        date(monday + (i - 4) * 7 + j, now),
      );
      const rows = () =>
        days
          .slice(0, 5)
          .flatMap((day) =>
            lessons.map(([text, time, teacher], k) => ({
              date: day,
              number: k + 1,
              time,
              parts: [{ text, teacher, room: String(101 + k) }],
            })),
          );
      return {
        id: 'demo-' + i,
        days,
        type: 'Учебная неделя',
        status: 'ready',
        groups: Object.fromEntries(groups.map((g) => [g, rows()])),
      };
    });
    return { source: 'demo', updatedAt: now.toISOString(), weeks };
  }
  function statuses() {
    return groups.map((group) => ({
      group,
      status: scenario(),
      start: date(-7),
      end: date(14),
    }));
  }
  function exams() {
    return {
      exams: groups.map((group) => ({
        group,
        date: date(3),
        start: '10:00',
        end: '11:30',
        subject: lessons[0][0],
        room: '101',
      })),
    };
  }
  function marks(value) {
    const avg = Number(String(value || '').replace(',', '.'));
    const total = Math.round(avg * 10);
    return {
      marks: avg
        ? Array.from({ length: 10 }, (_, j) => ({
            value: String(Math.floor(total / 10) + (j < total % 10 ? 1 : 0)),
            title: 'Учебная работа ' + (j + 1),
            date: date(-j - 1),
            taskTypeName: 'Практическая работа',
          }))
        : [],
    };
  }
  return { scenarios, scenario, choose, schedule, statuses, exams, marks };
})();
