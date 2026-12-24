// 버뮤다픽쳐스 홈페이지: 영상 창, 홈 대표작 차례 재생, 제작과정 장면 칸, 교육 시리즈, 작업 목록과 분류
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 영상 창: 유튜브를 화면 가득 연다
  const box = $(".player"), frame = $(".frame", box);
  let resume = () => {};
  function play(b) {
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.play + "?autoplay=1&rel=0";
    f.title = b.dataset.title; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
    frame.replaceChildren(f);
    $("strong", box).textContent = b.dataset.title; $(".bar span", box).textContent = b.dataset.sub;
    box.showModal(); $(".bar button", box).focus();
  }
  $(".bar button", box).onclick = () => box.close();
  box.addEventListener("close", () => { frame.replaceChildren(); resume(); });

  // 홈: 대표작을 차례로 튼다. 넘어갈 때 겹치지 않고 컷으로 바뀐다
  const strip = $(".strip");
  if (strip) {
    const vids = $$(".screen video"), segs = $$("li:not(.head)", strip), head = $(".head", strip), pause = $(".pause");
    const dur = segs.map(s => +s.dataset.d);
    let at = 0, stopped = matchMedia("(prefers-reduced-motion: reduce)").matches, drag = false;
    segs.forEach((s, i) => { s.style.flexGrow = dur[i]; });
    const from = i => stopped ? dur[i] * .7 : 0;   // 멈춰 있을 때는 그 작품이 잘 보이는 자리에서 선다
    const run = () => { if (!stopped && !box.open && !drag) vids[at].play().catch(() => {}); };
    function go(i, t) {
      i = (i + vids.length) % vids.length;
      if (i !== at) { vids[at].pause(); delete vids[at].dataset.on; vids[i].dataset.on = ""; at = i; segs.forEach((s, k) => k === i ? $("button", s).setAttribute("aria-current", "true") : $("button", s).removeAttribute("aria-current")); }
      const v = vids[i]; v.preload = "auto"; vids[(i + 1) % vids.length].preload = "auto";
      if (v.readyState) v.currentTime = t; else v.addEventListener("loadedmetadata", () => { v.currentTime = t; }, { once: true });
      run();
    }
    const label = () => { pause.textContent = stopped ? "이어 보기" : "멈춤"; };
    pause.onclick = () => { stopped = !stopped; label(); stopped ? vids[at].pause() : run(); };
    vids.forEach((v, i) => v.addEventListener("ended", () => { if (i === at && !drag) go(i + 1, 0); }));
    (function tick() {
      const s = segs[at], p = Math.min(1, vids[at].currentTime / dur[at] || 0);
      head.style.transform = "translateX(" + (s.offsetLeft + p * (s.offsetWidth - 3)) + "px)";
      s.style.setProperty("--p", p.toFixed(4));
      requestAnimationFrame(tick);
    })();
    // 줄을 누르거나 끌면 그 자리로 간다
    const seek = x => {
      let i = segs.findIndex(s => x < s.getBoundingClientRect().right); if (i < 0) i = segs.length - 1;
      const r = segs[i].getBoundingClientRect(); go(i, Math.max(0, Math.min(.98, (x - r.left) / r.width)) * dur[i]);
    };
    const wide = matchMedia("(min-width: 961px)");
    strip.addEventListener("pointerdown", e => { if (!wide.matches || e.button) return; drag = true; strip.setPointerCapture(e.pointerId); vids[at].pause(); seek(e.clientX); });
    strip.addEventListener("pointermove", e => { if (drag) seek(e.clientX); });
    ["pointerup", "pointercancel"].forEach(n => strip.addEventListener(n, () => { if (drag) { drag = false; run(); } }));
    segs.forEach((s, i) => { $("button", s).onclick = e => { if (e.detail === 0 || !wide.matches) go(i, from(i)); }; });
    const open = () => { vids[at].pause(); play($("button", segs[at])); };
    $(".screen").onclick = open; $(".full").onclick = open;
    resume = run; label();
    document.addEventListener("visibilitychange", () => document.hidden ? vids[at].pause() : run());
    new IntersectionObserver(([e]) => e.isIntersecting ? run() : vids[at].pause()).observe($(".screen"));
    go(0, from(0));
  }

  // 제작과정: 장면 칸에 올리면 큰 그림이 바뀐다. 칸을 누르면 매뉴얼로 가고, 큰 그림을 누르면 영상이 열린다
  $$(".film").forEach(b => { b.onclick = () => play(b); });
  const reel = $(".reel");
  if (reel) {
    const cells = $$(".scenes a", reel), big = $(".film img", reel), name = $(".now strong", reel);
    const on = a => { cells.forEach(x => x === a ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current")); big.src = a.dataset.still; name.textContent = $("span", a).textContent; };
    cells.forEach(a => { a.parentNode.style.flexGrow = a.parentNode.dataset.d; a.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") on(a); }); a.addEventListener("focus", () => on(a)); });
    $(".full", reel).onclick = () => play($(".film", reel));
    addEventListener("load", () => { if (matchMedia("(min-width: 961px)").matches) cells.forEach(a => { new Image().src = a.dataset.still; }); });
  }

  // 교육: 시리즈 줄에 올리면 그 강의 화면이 뜬다
  const series = $(".series");
  if (series) {
    const rows = $$("a", series), stage = $(".stage"), on = a => {
      rows.forEach(r => r === a ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current"));
      $("img", stage).src = a.dataset.still; stage.href = a.href; stage.setAttribute("aria-label", $("strong", a).textContent + " 유튜브에서 보기");
    };
    rows.forEach(a => { a.addEventListener("pointerenter", () => on(a)); a.addEventListener("focus", () => on(a)); }); on(rows[0]);
  }

  // 작업: 줄에 올리면 장면이 바뀌고, 누르면 영상이 열린다
  const list = $(".works:not(.series)");
  if (list) {
    const rows = $$("button", list), stage = $(".stage"), img = $("img", stage), cap = $("span", stage);
    let now = rows[0];
    const on = b => {
      rows.forEach(r => r === b ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current")); now = b;
      img.src = b.dataset.still; img.width = b.dataset.w; img.height = b.dataset.h; cap.textContent = "영상 보기, " + b.dataset.sub.split(", ")[1];
    };
    rows.forEach(b => { b.addEventListener("pointerenter", () => on(b)); b.addEventListener("focus", () => on(b)); b.onclick = () => play(b); $(".k", b).dataset.y = b.parentNode.dataset.y; });
    stage.onclick = () => play(now); on(rows[0]);
    addEventListener("load", () => rows.forEach(b => { new Image().src = b.dataset.still; }));
    $$(".cats button").forEach(f => f.onclick = () => {
      const k = f.dataset.f, hit = e => k === "전체" || e.dataset.cat === k;
      $$(".cats button").forEach(x => x.setAttribute("aria-pressed", x === f));
      let y = null; $$("li", list).forEach(li => { li.hidden = !hit(li); if (!li.hidden) { $(".y", li).textContent = li.dataset.y === y ? "" : li.dataset.y; y = li.dataset.y; } });
      $$(".more dd").forEach(dd => { const s = $$("span", dd); s.forEach(x => { x.hidden = !hit(x); }); dd.hidden = dd.previousElementSibling.hidden = !s.some(hit); });
      $(".more").hidden = !$$(".more dd").some(d => !d.hidden);
      on(rows.find(b => !b.parentNode.hidden));
    });
  }
})();
