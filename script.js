// Keep bookmarks to explicit index files working without exposing the filename.
if (location.protocol.startsWith("http") && location.pathname.endsWith("/index.html")) {
  history.replaceState(history.state, "", "./" + location.search + location.hash);
}

const theme = document.querySelector("#theme");
function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  theme.setAttribute("aria-pressed", String(dark));
}
try {
  setTheme(localStorage.getItem("theme") === "dark");
} catch { /* Storage is optional. */ }
theme.hidden = false;
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  setTheme(dark);
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
};

function revealProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches("#achievements details")) target.open = true;
}
window.addEventListener("hashchange", revealProject);
revealProject();

const demo = document.querySelector(".demo");
if (demo) {
  const method = demo.querySelector("#method");
  const shipping = demo.querySelector("#shipping");
  const graph = demo.querySelector(".graph");
  const comparison = demo.querySelector("#comparison");
  const fee = demo.querySelector("#fee");
  const math = demo.querySelector("#math");
  const decision = demo.querySelector("#decision");
  const subtotal = 490;
  const limit = 500;

  function explain(event) {
    const cost = Number(method.value);
    const total = subtotal + (shipping.checked ? cost : 0);
    graph.classList.toggle("excluded", !shipping.checked);
    fee.textContent = "$" + cost;
    math.textContent = shipping.checked
      ? "$" + subtotal + " + $" + cost + " = $" + total
      : "$" + subtotal + " excluding shipping";
    comparison.textContent = total > limit ? "over $500" : total === limit ? "at the $500 limit" : "under $500";
    decision.textContent = total > limit ? "2 approvals" : "1 approval";

    if (!event || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const part of graph.querySelectorAll("[data-step]")) {
      part.getAnimations().forEach(animation => animation.cancel());
      if (!shipping.checked && (part.id === "shipping-edge" || part.hasAttribute("data-shipping"))) continue;
      const pulse = part.matches("path")
        ? { stroke: "var(--pulse)", strokeWidth: "3.5px" }
        : { boxShadow: "0 0 0 3px var(--pulse)" };
      part.animate([{}, pulse, {}], {
        duration: 520, delay: Number(part.dataset.step) * 110, easing: "ease-in-out"
      });
    }
  }

  const project = demo.closest("details");
  project.addEventListener("toggle", event => {
    if (project.open) explain(event);
  });
  demo.addEventListener("change", explain);
  explain();
  demo.hidden = false;
}

// Keep the still loaded behind the full clip so the handoff never reloads media.
const jump = document.getElementById("contact-gallery");
if (jump && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const video = jump.querySelector("video");
  const link = jump.querySelector("a");
  const still = jump.querySelector("img");
  // In jump-short.mp4 the arms lift at 3s and the jump peaks at 3.16s.
  const lift = 3;
  const apex = 3.16;
  let frame;
  let playing = false;
  let started = false;
  let visit = 0;

  function finish() {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(frame);
    video.pause();
    jump.classList.remove("pending");
    // If the still is late, retain the paused frame until it is ready.
    if (still.naturalWidth || video.readyState < 2) jump.classList.remove("playing");
    jump.classList.add("landed");
  }

  function watch() {
    if (!playing) return;
    if (video.currentTime >= lift && !jump.classList.contains("landed")) {
      jump.classList.remove("pending");
      jump.classList.add("landed");
    }
    if (video.currentTime >= apex || video.ended) finish();
    else frame = requestAnimationFrame(watch);
  }

  still.addEventListener("load", () => {
    if (!playing) jump.classList.remove("playing");
  });
  // Keep the link usable while the network buffers. A slow load must never
  // cancel the video or mark the animation as completed.
  video.addEventListener("waiting", () => jump.classList.remove("pending"));
  video.addEventListener("playing", () => {
    if (playing) {
      jump.classList.add("playing");
      jump.classList.toggle("pending", video.currentTime < lift);
    }
  });
  video.addEventListener("error", finish);
  video.addEventListener("ended", finish);
  link.addEventListener("focus", finish);

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      visit++;
      started = false;
      playing = false;
      cancelAnimationFrame(frame);
      video.pause();
      jump.classList.remove("playing", "pending", "landed");
      return;
    }
    if (entry.intersectionRatio < 0.4 || started) return;
    started = true;
    playing = true;
    const currentVisit = visit;
    video.muted = true;
    if (video.currentTime > 0) video.currentTime = 0;
    video.play().then(() => {
      if (visit === currentVisit) watch();
    }).catch(() => {
      if (visit === currentVisit) finish();
    });
  }, { threshold: [0, 0.4] });
  observer.observe(jump);
}
