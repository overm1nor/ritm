
    (function () {
      try {
        var stored = localStorage.getItem('ritm-demo-theme');
        var style = localStorage.getItem('ritm-demo-style');
        document.documentElement.dataset.style = ['nothing','expressive','minimal','classic','christmas','winter','amoled','cyberpunk','retro','spring','seasonal','oledred','nord','paper','synthwave','terminal','redline','vice','formula1'].includes(style) ? style : 'nothing';
        var dark = stored && stored !== 'system' ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (dark) {
          document.documentElement.dataset.theme = 'dark';
          var meta = document.querySelector('meta[name="theme-color"]');
          if (meta) meta.content = '#0b1424';
        }
      } catch (error) {}
    })();
  