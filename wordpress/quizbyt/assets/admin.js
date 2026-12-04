/* Settings > QuizByt: class, subject and topic pickers that write the
   shortcode and the plain HTML, with a live preview. */
(function () {
	'use strict';
	var host = (window.QUIZBYT && QUIZBYT.host) || 'https://app.quizbyt.com';
	var $ = function (id) { return document.getElementById(id); };
	var cls = $('quizbyt-class'), sub = $('quizbyt-subject'), top = $('quizbyt-topic');
	var data = null, frameSrc = '';

	function fill(sel, items, label) {
		sel.innerHTML = '';
		items.forEach(function (it) {
			var o = document.createElement('option');
			o.value = it.id;
			o.textContent = label ? label(it) : it.name;
			sel.appendChild(o);
		});
		sel.disabled = !items.length;
	}
	function type() {
		var r = document.querySelector('input[name="quizbyt-type"]:checked');
		return r ? r.value : 'quiz';
	}
	function current() {
		var c = data.classes.filter(function (x) { return x.id === cls.value; })[0];
		var s = c && c.subjects.filter(function (x) { return x.id === sub.value; })[0];
		var t = s && s.topics.filter(function (x) { return x.id === top.value; })[0];
		return { c: c, s: s, t: t };
	}
	function subjects() {
		var c = current().c;
		fill(sub, c ? c.subjects : []);
		topics();
	}
	function topics() {
		var s = current().s, want = type();
		var list = s ? s.topics.filter(function (t) { return t[want]; }) : [];
		fill(top, list);
		show();
	}
	function show() {
		var cur = current(), want = type();
		if (!cur.t) {
			$('quizbyt-shortcode').value = '';
			$('quizbyt-html').value = '';
			$('quizbyt-preview').innerHTML = '<p>' + (want === 'lesson' ? 'No lesson to embed for this subject yet. Try Quiz.' : 'Nothing to embed here yet.') + '</p>';
			frameSrc = '';
			return;
		}
		var a = 'class="' + cur.c.id + '" subject="' + cur.s.id + '" topic="' + cur.t.id + '" type="' + want + '"';
		$('quizbyt-shortcode').value = '[quizbyt ' + a + ']';
		$('quizbyt-html').value = '<div class="quizbyt-embed" data-class="' + cur.c.id + '" data-subject="' + cur.s.id + '" data-topic="' + cur.t.id + '" data-type="' + want + '"></div>\n<script src="' + host + '/embed.js" async></script>';
		var src = host + '/embed/topic/' + cur.c.id + '/' + cur.s.id + '/' + cur.t.id + '/' + want;
		if (src !== frameSrc) {
			frameSrc = src;
			$('quizbyt-preview').innerHTML = '<iframe src="' + src + '" title="QuizByt preview" style="display:block;width:100%;border:0;border-radius:16px;height:' + (want === 'lesson' ? 900 : 640) + 'px"></iframe>';
		}
	}

	cls.addEventListener('change', subjects);
	sub.addEventListener('change', topics);
	top.addEventListener('change', show);
	document.querySelectorAll('input[name="quizbyt-type"]').forEach(function (r) { r.addEventListener('change', topics); });
	document.querySelectorAll('[data-copy]').forEach(function (b) {
		b.addEventListener('click', function () {
			var f = $(b.getAttribute('data-copy'));
			f.select();
			(navigator.clipboard ? navigator.clipboard.writeText(f.value) : Promise.resolve(document.execCommand('copy'))).then(function () {
				var t = b.textContent;
				b.textContent = 'Copied';
				setTimeout(function () { b.textContent = t; }, 1500);
			});
		});
	});

	wp.apiFetch({ path: '/quizbyt/v1/catalog' }).then(function (d) {
		data = d;
		fill(cls, d.classes);
		subjects();
	}).catch(function (e) {
		var p = $('quizbyt-error');
		p.textContent = (e && e.message) || 'Could not load the QuizByt topic list.';
		p.hidden = false;
	});
})();
