/* QuizByt: fit each embed's height to its content. The players send
   {quizbytHeight: n} to the page they sit in. */
(function () {
	if (window.__quizbytSizer) { return; }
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
})();
