(function () {
  var base = document.documentElement.getAttribute('data-base') || '';
  var grid = document.getElementById('video-grid');
  var sourcesList = document.getElementById('sources-list');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function playSvg() {
    return '<span class="video-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>';
  }

  function card(v, lang) {
    var thumb = 'https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg';
    var date = v.published ? new Date(v.published + 'T00:00:00') : null;
    var dateText = '';
    if (date && !isNaN(date)) {
      try {
        dateText = date.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
      } catch (e) { dateText = v.published; }
    }
    var article = (lang !== 'en' && v.article)
      ? '<div class="video-meta"><a href="' + esc(base + v.article) + '">اقرا الحلقة مكتوبة ←</a></div>'
      : '';
    var el = document.createElement('article');
    el.className = 'video';
    el.innerHTML =
      '<div class="video-frame">' +
      '<button type="button" class="video-poster" data-video="' + esc(v.id) + '" aria-label="' + esc((lang === 'en' ? 'Play: ' : 'شغّل: ') + v.title) + '">' +
      '<img src="' + esc(thumb) + '" alt="" loading="lazy" width="480" height="360">' + playSvg() +
      '</button></div>' +
      '<div class="video-body"><h3>' + esc(v.title) + '</h3>' +
      (v.summary ? '<p>' + esc(v.summary) + '</p>' : '') +
      (dateText ? '<div class="video-meta">' + esc(dateText) + '</div>' : '') +
      article +
      '</div>';
    return el;
  }

  function renderVideos(data, lang) {
    var empty = document.getElementById('video-empty');
    var vids = (data.videos || []).slice(0, 3);
    if (!vids.length) return;
    grid.innerHTML = '';
    vids.forEach(function (v) { grid.appendChild(card(v, lang)); });
    grid.hidden = false;
    if (empty) empty.hidden = true;
  }

  function renderSources(data, lang) {
    var empty = document.getElementById('sources-empty');
    var vids = (data.videos || []).filter(function (v) { return v.sources && v.sources.length; });
    if (!vids.length) return;
    sourcesList.innerHTML = '';
    vids.forEach(function (v) {
      var el = document.createElement('div');
      el.className = 'source-item';
      var items = v.sources.map(function (s) {
        var label = esc(s.name);
        var link = s.url ? '<a href="' + esc(s.url) + '" rel="noopener nofollow">' + label + '</a>' : label;
        var acc = s.accessed ? (lang === 'en' ? ' — checked ' + esc(s.accessed) : ' — اتأكدنا منه ' + esc(s.accessed)) : '';
        var note = s.note ? (lang === 'en' ? ': ' + esc(s.note) : ': ' + esc(s.note)) : '';
        return '<li>' + link + note + acc + '</li>';
      }).join('');
      var post = (lang !== 'en' && v.article)
        ? '<p class="src-more"><a href="' + esc(base + v.article) + '">الحلقة مكتوبة بالأرقام ومصادرها ←</a></p>'
        : '';
      el.innerHTML =
        '<h3>' + esc(v.title) + '</h3>' +
        (v.published ? '<div class="src-date">' + esc(v.published) + '</div>' : '') +
        '<ol>' + items + '</ol>' +
        post;
      sourcesList.appendChild(el);
    });
    sourcesList.hidden = false;
    if (empty) empty.hidden = true;
  }

  if (grid || sourcesList) {
    fetch(base + 'assets/data/videos.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (data) {
        var lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
        if (grid) renderVideos(data, lang);
        if (sourcesList) renderSources(data, lang);
      })
      .catch(function () { /* keep the static empty state */ });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.video-poster') : null;
    if (!btn) return;
    var id = btn.getAttribute('data-video');
    if (!id) return;
    var frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
    frame.title = btn.getAttribute('aria-label') || 'YouTube';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    btn.parentNode.replaceChild(frame, btn);
  });
})();
