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

const printButton = document.querySelector("#print");
if (printButton) {
  printButton.hidden = false;
  printButton.onclick = () => window.print();
}

function revealProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches("#achievements details")) target.open = true;
}
window.addEventListener("hashchange", revealProject);
revealProject();

const demo = document.querySelector(".demo");
if (demo) {
  const shipping = demo.querySelector("#shipping");
  const result = demo.querySelector("output");
  function explain() {
    result.textContent = shipping.checked
      ? "$515 exceeds the $500 limit, so the order needs 2 approvals."
      : "$490 falls below the $500 limit, so the order needs 1 approval.";
  }
  shipping.addEventListener("change", explain);
  explain();
  demo.hidden = false;
}

// Keep the still loaded behind the full clip so the handoff never reloads media.
const jump = document.getElementById("contact-gallery");
if (jump && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const video = jump.querySelector("video");
  const link = jump.querySelector("a");
  const still = jump.querySelector("img");
  const apex = 8.05;
  const label = link.textContent;
  let frame;
  let playing = false;
  let started = false;
  let stallTimer;
  function checkBuffering() {
    clearTimeout(stallTimer);
    stallTimer = setTimeout(finish, 6000);
  }

  function finish() {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(frame);
    clearTimeout(stallTimer);
    video.pause();
    jump.classList.remove("pending");
    // If the still is late, retain the paused frame until it is ready.
    if (still.naturalWidth || video.readyState < 2) jump.classList.remove("playing");
    link.setAttribute("aria-label", label);
    link.replaceChildren(...Array.from(label, (character, index) => {
      const letter = document.createElement("span");
      letter.textContent = character === " " ? "\u00a0" : character;
      letter.style.animation = "hop 600ms " + index * 28 + "ms ease-out";
      return letter;
    }));
  }

  function watch() {
    if (!playing) return;
    if (video.currentTime >= apex || video.ended) finish();
    else frame = requestAnimationFrame(watch);
  }

  still.addEventListener("load", () => {
    if (!playing) jump.classList.remove("playing");
  });
  video.addEventListener("waiting", checkBuffering);
  video.addEventListener("playing", () => {
    clearTimeout(stallTimer);
    if (playing) jump.classList.add("playing");
  });
  video.addEventListener("error", finish);
  video.addEventListener("ended", finish);
  link.addEventListener("focus", finish);

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      started = false;
      playing = false;
      clearTimeout(stallTimer);
      cancelAnimationFrame(frame);
      video.pause();
      jump.classList.remove("playing");
      jump.classList.add("pending");
      return;
    }
    if (entry.intersectionRatio < 0.4 || started) return;
    started = true;
    playing = true;
    jump.classList.add("pending");
    checkBuffering();
    video.muted = true;
    video.playbackRate = 1.75;
    if (video.currentTime > 0) video.currentTime = 0;
    video.play().then(watch).catch(finish);
  }, { threshold: [0, 0.4] });
  observer.observe(jump);
}
