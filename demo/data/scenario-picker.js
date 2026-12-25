(() => {
  const box = document.createElement('section');
  box.className = 'demo-controls';
  box.innerHTML =
    '<strong>Web Demo · вымышленные данные</strong><label>Сценарий обучения<select id="demoScenario"></select></label>';
  const select = box.querySelector('select');
  for (const s of RitmDemo.scenarios) select.add(new Option(s, s));
  select.value = RitmDemo.scenario();
  select.onchange = () => {
    RitmDemo.choose(select.value);
    window.ritmSyncGroupStatus?.();
  };
  document.querySelector('#about').prepend(box);
})();
