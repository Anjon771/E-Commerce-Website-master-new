// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The parcel visits the neighbours and leaves a trail
  const K = [[0, 60, 520], [0.12, 214, 520], [0.24, 214, 520], [0.34, 266, 320], [0.42, 266, 320], [0.52, 416, 320], [0.58, 416, 320], [0.68, 266, 174], [0.76, 266, 174], [0.9, 300, 520], [1, 300, 520]];
  function at(p) { let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))), e = k * k * (3 - 2 * k); return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e - Math.sin(e * Math.PI) * 26]; }
  function scene(p) {
    const q = at(p); $("pk").setAttribute("transform", `translate(${q[0]} ${q[1]}) rotate(${Math.sin(p * 60) * 5}) scale(.92)`); let s = ""; for (let t = 0.12; t < p; t += 0.012) { const a = at(t); s += (s ? "L" : "M") + a[0].toFixed(0) + " " + a[1].toFixed(0); } $("tr").setAttribute("d", s || "M0 0");
    const on = [[1, 0.31, 0.46], [2, 0.49, 0.62], [3, 0.65, 0.8]]; on.forEach(([i, a, b]) => { $("w" + i).setAttribute("opacity", p > a && p < b ? 1 : 0); });
    $("va").setAttribute("transform", `translate(${40 - part(p, 0.18, 0.3) * 0 + part(p, 0.2, 0.36) * 700} 552)`); $("cr").style.opacity = p > 0.2 && p < 0.9 ? 1 : 0; $("yo").style.opacity = p < 0.9 ? 1 : 0;
  }
  const AT = [0, 0.27, 0.51, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
