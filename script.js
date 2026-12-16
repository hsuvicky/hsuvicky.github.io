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

// Play the short lead-in once per visit, then hold the original jump still.
const jump = document.getElementById("contact-gallery");
if (jump && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const video = jump.querySelector("video");
  const link = jump.querySelector("a");
  const key = "about-jump-complete";
  let seen = false;
  try { seen = sessionStorage.getItem(key) === "1"; } catch {}

  function finish() {
    if (!jump.classList.contains("playing")) return;
    jump.classList.remove("playing");
    video.pause();
    video.removeAttribute("src");
    video.load();
    try { sessionStorage.setItem(key, "1"); } catch {}
    const text = link.textContent;
    link.setAttribute("aria-label", text);
    link.replaceChildren(...Array.from(text, (character, index) => {
      const letter = document.createElement("span");
      letter.textContent = character === " " ? "\u00a0" : character;
      letter.style.animation = "hop 500ms " + index * 22 + "ms ease-out";
      return letter;
    }));
  }

  function watch() {
    if (!jump.classList.contains("playing")) return;
    if (video.currentTime >= 8.05 || video.ended) finish();
    else requestAnimationFrame(watch);
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    jump.classList.add("playing");
    video.currentTime = 4.6;
    video.playbackRate = 1.25;
    video.play().then(watch).catch(finish);
    setTimeout(finish, 4800);
  }, { threshold: 0.32 });
  if (!seen) observer.observe(jump);
}
