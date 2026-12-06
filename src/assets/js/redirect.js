// Root redirect: saved language -> browser language (kk/ru/en) -> kk. Loaded by /index.html.
(function () {
  var LANGS = ['kk', 'ru', 'en'];
  var lang = null;
  try {
    var saved = localStorage.getItem('lang');
    if (LANGS.indexOf(saved) !== -1) lang = saved;
  } catch (e) {
    /* storage unavailable */
  }
  if (!lang) {
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < prefs.length && !lang; i++) {
      var code = String(prefs[i]).toLowerCase().slice(0, 2);
      if (LANGS.indexOf(code) !== -1) lang = code;
    }
  }
  window.location.replace((lang || 'kk') + '/index.html'); // relative: works at a root or in a sub-folder
})();
