(function () {
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll reveals
  var items = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Starfield (cached viewport size avoids per-frame reflow; pauses when tab is hidden)
  var canvas = document.getElementById("stars");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  var stars = [];
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var viewW = 0;
  var viewH = 0;
  var rafId = 0;

  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.min(180, Math.round((viewW * viewH) / 9000));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: Math.random() * 1.1 + 0.2,
        a: Math.random() * 0.5 + 0.15,
        p: Math.random() * Math.PI * 2,
        s: Math.random() * 0.6 + 0.2,
        gold: Math.random() < 0.12
      });
    }
    draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, viewW, viewH);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = reduceMotion ? s.a : s.a * (0.7 + 0.3 * Math.sin(t * 0.0006 * s.s + s.p));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.gold ? "rgba(229,193,123," + tw + ")" : "rgba(214,220,255," + tw + ")";
      ctx.fill();
    }
  }

  function loop(t) {
    if (document.hidden) {
      rafId = 0;
      return;
    }
    draw(t);
    rafId = requestAnimationFrame(loop);
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && !reduceMotion && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }, { passive: true });

  resize();
  if (!reduceMotion) rafId = requestAnimationFrame(loop);
})();
