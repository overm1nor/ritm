const sharedSubjects = [
  'Физическая защита линий связи информационно-телекоммуникационных систем и сетей',
  'Технология выполнения работ по профессии 16199 «Оператор электронно-вычислительных и вычислительных машин»',
  'Физическая культура',
  'Информационные технологии в профессиональной деятельности',
  'Защита информации в информационно-телекоммуникационных системах и сетях с использованием программных и программно-аппаратных средств защиты',
  'Иностранный язык в профессиональной деятельности',
  'Основы технического перевода',
  'Психология общения',
  'Экономика и управление',
];

const profiles = {
  alexey: {
    firstName: 'Алексей',
    group: 'ДЕМО-101',
    current: ['4,3', '5,0', '', '4,5', '', '', '', '', ''],
    previous: ['4,1', '4,8', '5,0', '4,4', '4,2', '4,0', '4,6', '4,7', '4,3'],
  },
  maria: {
    firstName: 'Мария',
    group: 'ДЕМО-102',
    current: ['4,8', '4,7', '5,0', '4,9', '4,6', '4,8', '', '5,0', '4,5'],
    previous: ['4,6', '4,5', '5,0', '4,7', '4,4', '4,8', '4,9', '4,7', '4,6'],
  },
  kirill: {
    firstName: 'Кирилл',
    group: 'ДЕМО-103',
    current: ['3,9', '4,2', '', '4,6', '4,0', '3,8', '4,4', '', '4,1'],
    previous: ['4,0', '4,1', '4,8', '4,5', '3,9', '4,0', '4,2', '4,3', '4,0'],
  },
};

const list = document.querySelector('#subjectList');
const emptyState = document.querySelector('#emptyState');
const searchInput = document.querySelector('#searchInput');
const studentSelect = document.querySelector('#studentSelect');
const semesterSelect = document.querySelector('#semesterSelect');
const greetingPrefix = document.querySelector('#greetingPrefix');
const greetingName = document.querySelector('#greetingName');
const heroGroup = document.querySelector('#heroGroup');
const subjectCount = document.querySelector('#subjectCount');
const overallAverage = document.querySelector('#overallAverage');
const excellentCount = document.querySelector('#excellentCount');
const pendingCount = document.querySelector('#pendingCount');
const connectButton = document.querySelector('#connectButton');
const connectionStatus = document.querySelector('#connectionStatus');
const loginDialog = document.querySelector('#loginDialog');
const loginForm = document.querySelector('#loginForm');
const loginError = document.querySelector('#loginError');
const loginSubmit = document.querySelector('#loginSubmit');
const groupInput = document.querySelector('#groupInput');
const userInput = document.querySelector('#userInput');
const marksDialog = document.querySelector('#marksDialog');
const marksTitle = document.querySelector('#marksTitle');
const marksAverage = document.querySelector('#marksAverage');
const marksStatus = document.querySelector('#marksStatus');
const marksList = document.querySelector('#marksList');
const marksEmpty = document.querySelector('#marksEmpty');
let liveSubjects = null;
let liveGroup = '';
let liveStudentName = '';
let liveMode = false;
window.diaryVerifiedGroup = () => (liveMode && liveSubjects ? liveGroup : '');
let marksRequest = 0;

function wordForm(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function firstNameFromFullName(value) {
  const parts = String(value || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 3) return parts[1];
  return parts.length === 2 ? parts[1] : parts[0] || '';
}

function greetingForHour(hour) {
  if (hour >= 5 && hour < 12) return 'Доброе утро';
  if (hour >= 12 && hour < 18) return 'Добрый день';
  if (hour >= 18 && hour < 23) return 'Добрый вечер';
  return 'Доброй ночи';
}

function updateTimeGreeting() {
  greetingPrefix.textContent = greetingForHour(new Date().getHours());
}

function activeSubjects() {
  if (liveMode && liveSubjects) return liveSubjects;
  const profile = profiles[studentSelect.value];
  return sharedSubjects.map((name, index) => ({
    name,
    id: String(index),
    average: profile[semesterSelect.value][index],
  }));
}

function updateSummary(subjects) {
  const values = subjects
    .filter((item) => item.average)
    .map((item) => Number(item.average.replace(',', '.')))
    .filter(Number.isFinite);
  const average = values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : 0;
  const excellent = values.filter((value) => value >= 4.8).length;
  const pending = subjects.length - values.length;
  overallAverage.textContent = average
    ? average.toFixed(1).replace('.', ',')
    : '—';
  excellentCount.textContent = `${excellent} ${wordForm(excellent, 'предмет', 'предмета', 'предметов')}`;
  pendingCount.textContent = `${pending} ${wordForm(pending, 'предмет', 'предмета', 'предметов')}`;
}

function render() {
  const profile = liveMode
    ? { firstName: liveStudentName, group: liveGroup || 'Demo Edition' }
    : profiles[studentSelect.value];
  const subjects = activeSubjects();
  const normalized = searchInput.value.trim().toLocaleLowerCase('ru');
  const filtered = subjects.filter((subject) =>
    subject.name.toLocaleLowerCase('ru').includes(normalized),
  );
  greetingName.textContent = profile.firstName ? `, ${profile.firstName}` : '';
  heroGroup.textContent = profile.group;
  subjectCount.textContent = `${subjects.length} ${wordForm(subjects.length, 'дисциплина', 'дисциплины', 'дисциплин')}`;
  updateSummary(subjects);
  const period =
    semesterSelect.options[semesterSelect.selectedIndex]?.text ||
    'текущий период';
  list.replaceChildren(
    ...filtered.map((subject, index) => {
      const article = document.createElement('button');
      article.type = 'button';
      article.className = 'subject-card';
      article.setAttribute(
        'aria-label',
        `${subject.name}: показать все оценки`,
      );
      const number = document.createElement('div');
      number.className = 'subject-index';
      number.textContent = String(index + 1).padStart(2, '0');
      const info = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'subject-name';
      name.textContent = subject.name;
      const meta = document.createElement('div');
      meta.className = 'subject-meta';
      meta.textContent = `${profile.group} · ${period}`;
      info.append(name, meta);
      const mark = document.createElement('div');
      mark.className = `mark${subject.average ? '' : ' empty'}`;
      const value = document.createElement('strong');
      value.textContent = subject.average || '—';
      const label = document.createElement('span');
      label.textContent = subject.average ? 'средний балл' : 'нет среднего';
      mark.append(value, label);
      const chevron = document.createElement('span');
      chevron.className = 'subject-chevron';
      chevron.textContent = '›';
      chevron.setAttribute('aria-hidden', 'true');
      article.append(number, info, mark, chevron);
      article.addEventListener('click', () => openMarks(subject));
      return article;
    }),
  );
  emptyState.hidden = filtered.length !== 0;
}

function renderMark(item) {
  const row = document.createElement('li');
  row.className = 'mark-row';
  const badge = document.createElement('span');
  badge.className = `mark-value${/^\d{1,3}$/.test(String(item.value)) ? '' : ' text'}`;
  badge.textContent = item.value || '—';
  const body = document.createElement('div');
  body.className = 'mark-body';
  const title = document.createElement('strong');
  title.textContent =
    item.title ||
    item.detail ||
    item.taskTypeName ||
    'Название работы не указано';
  const meta = document.createElement('span');
  meta.className = 'mark-meta';
  meta.textContent =
    [item.date, item.typeName || item.taskTypeName]
      .filter(Boolean)
      .join(' · ') || 'Дата не указана';
  body.append(title, meta);
  if (item.detail) {
    const detail = document.createElement('span');
    detail.className = 'mark-detail';
    detail.textContent = item.detail;
    body.append(detail);
  }
  if (item.comment) {
    const comment = document.createElement('span');
    comment.className = 'mark-comment';
    comment.textContent = item.comment;
    body.append(comment);
  }
  badge.dataset.grade = window.RitmLiving?.grade(item.value) || 'other';
  const details = document.createElement('details');
  details.className = 'living-mark-details';
  const summary = document.createElement('summary');
  summary.textContent = 'Подробнее';
  details.append(summary);
  for (const [label, value] of [
    ['Дата', item.date],
    ['Тип работы', item.taskTypeName],
    ['Тип оценки', item.typeName],
    ['Вес', item.weight],
    ['Описание', item.detail],
    ['Комментарий', item.comment],
  ]) {
    if (value === null || value === undefined || value === '') continue;
    const line = document.createElement('p');
    line.textContent = label + ': ' + value;
    details.append(line);
  }
  if (details.children.length === 1) {
    const line = document.createElement('p');
    line.textContent = 'Дополнительные сведения не переданы журналом.';
    details.append(line);
  }
  body.querySelectorAll('.mark-detail,.mark-comment').forEach((n) => {
    if (n.textContent === title.textContent) n.remove();
  });
  body.append(details);
  row.append(badge, body);
  return row;
}

async function openMarks(subject) {
  const request = ++marksRequest;
  marksDialog.showModal();
  window.dispatchEvent(
    new CustomEvent('diary-marks', { detail: { subject, rows: [] } }),
  );
  marksTitle.textContent = subject.name;
  marksAverage.textContent = subject.average
    ? `Средний балл: ${subject.average}`
    : 'Средний балл пока не выставлен';
  marksList.replaceChildren();
  window.ritmGradeRows?.([]);
  marksEmpty.hidden = true;
  marksStatus.hidden = false;
  marksStatus.classList.remove('error');

  if (!subject.id) {
    marksStatus.hidden = !window.ritmOffline;
    if (window.ritmOffline)
      marksStatus.textContent = 'Офлайн · сохранённые оценки';
    marksEmpty.hidden = false;
    marksEmpty.textContent =
      'Нет данных об отдельных оценках. Подключитесь к журналу деможурнал.';
    return;
  }
  if (!semesterSelect.value) return;
  marksStatus.textContent = 'Загрузка оценок…';

  try {
    const data = RitmDemo.marks(
      profiles[studentSelect.value][semesterSelect.value][subject.id],
    );
    if (request !== marksRequest) return;
    marksStatus.hidden = !window.ritmOffline;
    if (window.ritmOffline)
      marksStatus.textContent = 'Офлайн · сохранённые оценки';
    window.dispatchEvent(
      new CustomEvent('diary-marks', {
        detail: { subject, rows: data.marks, loaded: true },
      }),
    );
    if (!data.marks.length) {
      marksEmpty.hidden = false;
      marksEmpty.textContent =
        'По этой дисциплине пока нет выставленных оценок.';
      return;
    }
    marksList.replaceChildren(...data.marks.map(renderMark));
    window.ritmGradeRows?.(data.marks);
  } catch (error) {
    if (request !== marksRequest) return;
    marksStatus.textContent = error.message;
    marksStatus.classList.add('error');
  }
}

searchInput.addEventListener('input', render);
studentSelect.addEventListener('change', render);
semesterSelect.addEventListener('change', () =>
  liveMode ? loadJournal() : render(),
);

function setConnection(text, state = 'loading') {
  connectionStatus.lastChild.textContent = ` ${text}`;
  connectionStatus.dataset.connectionState = state;
  connectionStatus.classList.toggle('connected', state === 'connected');
  connectionStatus.classList.toggle('error', state === 'error');
}

connectButton.hidden = true;
document
  .querySelector('#marksClose')
  .addEventListener('click', () => marksDialog.close());
marksDialog.addEventListener('close', () => {
  marksRequest += 1;
});
marksDialog.addEventListener('click', (event) => {
  if (event.target === marksDialog) marksDialog.close();
});

const THEME_KEY = 'ritm-demo-theme';
const themeToggle = document.querySelector('#themeToggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const darkScheme = window.matchMedia('(prefers-color-scheme: dark)');
const STYLE_KEY = 'ritm-demo-style';
const styles = [
  'nothing',
  'expressive',
  'minimal',
  'classic',
  'christmas',
  'winter',
  'amoled',
  'cyberpunk',
  'retro',
  'spring',
  'seasonal',
  'oledred',
  'nord',
  'paper',
  'synthwave',
  'terminal',
  'redline',
  'vice',
  'formula1',
];
const styleChoice = document.querySelector('#styleChoice');
const themeChoice = document.querySelector('#themeChoice');
const appearanceDialog = document.querySelector('#appearanceDialog');
function stored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
let style = styles.includes(stored(STYLE_KEY)) ? stored(STYLE_KEY) : 'nothing';
let preference = ['light', 'dark', 'system'].includes(stored(THEME_KEY))
  ? stored(THEME_KEY)
  : 'system';
function applyAppearance() {
  const dark =
    preference === 'dark' || (preference === 'system' && darkScheme.matches);
  document.documentElement.dataset.style = style;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  styleChoice.value = style;
  themeChoice.value = preference;
  if (themeMeta)
    themeMeta.content =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--page')
        .trim() || (dark ? '#0b1424' : '#183b8f');
  themeToggle.textContent = dark ? '☀' : '☾';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', dark ? 'Светлая тема' : 'Тёмная тема');
}
applyAppearance();
styleChoice.addEventListener('change', () => {
  style = styleChoice.value;
  save(STYLE_KEY, style);
  applyAppearance();
});
themeChoice.addEventListener('change', () => {
  preference = themeChoice.value;
  save(THEME_KEY, preference);
  applyAppearance();
});
themeToggle.addEventListener('click', () => {
  preference =
    document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  save(THEME_KEY, preference);
  applyAppearance();
});
darkScheme.addEventListener?.('change', applyAppearance);
document
  .querySelector('#appearanceButton')
  .addEventListener('click', () => appearanceDialog.showModal());

const menuButton = document.querySelector('#menuButton');
const sidebar = document.querySelector('.sidebar');
const overlay = document.querySelector('#overlay');
function toggleMenu(open) {
  sidebar.classList.toggle('open', open);
  overlay.classList.toggle('show', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () =>
  toggleMenu(!sidebar.classList.contains('open')),
);
overlay.addEventListener('click', () => toggleMenu(false));
document
  .querySelectorAll('.nav-link')
  .forEach((link) => link.addEventListener('click', () => toggleMenu(false)));
updateTimeGreeting();
setInterval(updateTimeGreeting, 60_000);
render();
