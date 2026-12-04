/*!
 * QuizByt embed v1. Free quizzes and interactive lessons on any website.
 *
 *   <div class="quizbyt-embed" data-class="class-5" data-subject="mathematics"
 *        data-topic="decimals" data-type="quiz"></div>
 *   <script src="https://app.quizbyt.com/embed.js" async></script>
 *
 * data-type is "quiz" (default) or "lesson". data-quiz="<quiz id>" plays one
 * quiz by its id instead. Class, subject and topic ids are listed at
 * https://app.quizbyt.com/embed/catalog.json. No account, no cookies, no key.
 * Source and docs: https://github.com/drupalmind/quizbyt-embed
 */
(function () {
  'use strict';
  var me = document.currentScript;
  var HOST = 'https://app.quizbyt.com';
  try {
    if (me && me.src) { HOST = new URL(me.src).origin; }
  } catch (e) { /* keep the default */ }

  var slug = /^[a-z0-9-]{1,128}$/;
  var quizId = /^[A-Za-z0-9_-]{1,128}$/;

  function frameFor(el) {
    var host = (el.getAttribute('data-host') || HOST).replace(/\/+$/, '');
    var type = el.getAttribute('data-type') === 'lesson' ? 'lesson' : 'quiz';
    var quiz = el.getAttribute('data-quiz');
    var c = el.getAttribute('data-class'), s = el.getAttribute('data-subject'), t = el.getAttribute('data-topic');
    var src, page, label;
    if (quiz && quizId.test(quiz)) {
      src = host + '/embed/quiz/' + encodeURIComponent(quiz);
      page = host + '/';
      label = 'QuizByt quiz';
    } else if (slug.test(c || '') && slug.test(s || '') && slug.test(t || '')) {
      src = host + '/embed/topic/' + c + '/' + s + '/' + t + '/' + type;
      page = host + '/' + c + '/' + s + '/' + t;
      label = 'QuizByt ' + type + ': ' + t.replace(/-/g, ' ');
    } else {
      el.textContent = 'QuizByt: add data-class, data-subject and data-topic (see ' + host + '/embed/catalog.json).';
      return null;
    }
    var f = document.createElement('iframe');
    f.src = src;
    f.title = el.getAttribute('data-title') || label;
    f.loading = 'lazy';
    f.setAttribute('allow', 'autoplay; fullscreen');
    f.style.cssText = 'display:block;width:100%;border:0;border-radius:16px;max-width:' +
      (el.getAttribute('data-max-width') || (type === 'lesson' ? '880px' : '720px')) +
      ';height:' + (parseInt(el.getAttribute('data-height'), 10) || (type === 'lesson' ? 900 : 640)) + 'px';
    var credit = document.createElement('p');
    credit.style.cssText = 'font:14px/1.5 sans-serif;margin:6px 0 0';
    credit.innerHTML = (type === 'lesson' ? 'Lesson' : 'Quiz') + ' by <a href="' + page + '">QuizByt</a>: free lessons, quizzes and worksheets.';
    return [f, credit];
  }

  function render(root) {
    var list = (root || document).querySelectorAll('.quizbyt-embed:not([data-quizbyt-done]), [data-quizbyt]:not([data-quizbyt-done])');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      el.setAttribute('data-quizbyt-done', '1');
      var parts = frameFor(el);
      if (parts) {
        el.innerHTML = '';
        el.appendChild(parts[0]);
        el.appendChild(parts[1]);
      }
    }
  }

  // The players report their height; fit the frame that sent it.
  if (!window.__quizbytSizer) {
    window.__quizbytSizer = true;
    window.addEventListener('message', function (e) {
      if (!e.data || !e.data.quizbytHeight) { return; }
      var frames = document.querySelectorAll('iframe[src*="/embed/"]');
      for (var i = 0; i < frames.length; i++) {
        if (frames[i].contentWindow === e.source) {
          frames[i].style.height = Math.min(20000, Math.max(200, +e.data.quizbytHeight)) + 'px';
        }
      }
    });
  }

  window.QuizByt = window.QuizByt || {};
  window.QuizByt.render = render;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { render(); });
  } else {
    render();
  }
})();
