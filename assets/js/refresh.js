// Creative refresh: running timecode, phone section dots, swipe hint.
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Camera-style timecode next to the REC dot (25 fps)
  var tc = document.querySelector('.intro--hud .tc');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function format(frames) {
    var f = frames % 25,
        s = Math.floor(frames / 25) % 60,
        m = Math.floor(frames / 1500) % 60,
        h = Math.floor(frames / 90000);
    return pad(h) + ':' + pad(m) + ':' + pad(s) + ':' + pad(f);
  }
  if (tc) {
    if (reduceMotion) {
      tc.textContent = '00:00:12:08';
    } else {
      var start = performance.now();
      var tick = function (now) {
        tc.textContent = format(Math.floor((now - start) / 40));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  // Phone dots mirror the side navigation and jump to a section on tap
  var sideItems = document.querySelectorAll('.side-nav li');
  var dots = document.querySelectorAll('.mobile-dots li');
  function syncDots() {
    var active = 0;
    for (var i = 0; i < sideItems.length; i++) {
      if (sideItems[i].classList.contains('is-active')) { active = i; }
    }
    for (var j = 0; j < dots.length; j++) {
      dots[j].classList.toggle('is-active', j === active);
    }
    if (active !== 0) { document.body.classList.add('has-moved'); }
  }
  if (sideItems.length && window.MutationObserver) {
    var observer = new MutationObserver(syncDots);
    for (var k = 0; k < sideItems.length; k++) {
      observer.observe(sideItems[k], { attributes: true, attributeFilter: ['class'] });
    }
  }
  Array.prototype.forEach.call(dots, function (dot, index) {
    dot.querySelector('button').addEventListener('click', function () {
      if (window.jQuery) { window.jQuery(sideItems[index]).trigger('click'); }
    });
  });
})();
