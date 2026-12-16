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
    decision.textContent = total > limit ? "2 approvals" : "1 approval";

    if (!event || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const part of graph.querySelectorAll("[data-step]")) {
      part.getAnimations().forEach(animation => animation.cancel());
      if (!shipping.checked && (part.id === "shipping-edge" || part.hasAttribute("data-shipping"))) continue;
      const pulse = part.matches("path")
        ? { stroke: "var(--pulse)", strokeWidth: "2.8px" }
        : { color: "var(--pulse)", backgroundColor: "var(--wash)" };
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

// Each sector is a complete path from the employee to a related record.
const personMap = document.querySelector(".person-map");
if (personMap) {
  const svg = personMap.querySelector("svg");
  const description = personMap.querySelector("p");
  const paths = [
    { labels: ["Boston", "Massachusetts", "Northeast"], color: "#94b7a2",
      text: "Maya works in Boston, Massachusetts. Her office belongs to the Northeast region." },
    { labels: ["Tableau", "Creator"], color: "#e3b482",
      text: "Maya has a Creator license for Tableau." },
    { labels: ["Figma", "Full seat"], color: "#dca890",
      text: "Maya has a full seat in Figma." },
    { labels: ["Payments", "Operations", "Juniper Group"], color: "#a6b9df",
      text: "Maya’s Payments team is part of the Operations department at Juniper Group." }
  ];

  function element(parent, tag, attributes) {
    const el = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
    parent.append(el);
    return el;
  }

  function point(radius, degrees) {
    const angle = degrees * Math.PI / 180;
    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  }

  function arc(radius, start, end) {
    return "A " + radius + " " + radius + " 0 0 " + (end > start ? 1 : 0) + " " + point(radius, end);
  }

  function select(group) {
    for (const item of svg.querySelectorAll("g")) {
      item.setAttribute("aria-pressed", String(item === group));
    }
    description.textContent = group.getAttribute("aria-label");
  }

  paths.forEach(({labels, color, text}, index) => {
    const group = element(svg, "g", {role: "button", tabindex: 0, "aria-label": text, fill: color});
    const start = -150 + index * 90;
    const end = start + 90;
    const step = 114 / labels.length;
    labels.forEach((label, ring) => {
      const inner = 42 + ring * step;
      const outer = inner + step;
      const d = "M " + point(inner, start) + arc(inner, start, end) +
        " L " + point(outer, end) + arc(outer, end, start) + " Z";
      element(group, "path", {d, class: "slice"});

      // Reverse lower arcs to keep the text upright.
      const reverse = point(1, start + 45)[1] > 0;
      const radius = (inner + outer) / 2 + (reverse ? 5 : -5);
      const [from, to] = reverse ? [end, start] : [start, end];
      const id = "record-" + index + "-" + ring;
      element(svg.querySelector("defs"), "path", {id, d: "M " + point(radius, from) + arc(radius, from, to)});
      const title = element(group, "text", {});
      element(title, "textPath", {href: "#" + id, startOffset: "50%"}).textContent = label;
    });
    group.addEventListener("click", () => select(group));
    group.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") select(group);
    });
    group.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(group);
      }
    });
    if (index === 0) select(group);
  });
  personMap.hidden = false;
}

// The example lender holds a quarter of each facility.
const views = document.querySelector(".loan-views");
if (views) {
  const table = document.querySelector(".loans");
  const buttons = views.querySelectorAll("button");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const lender = button.dataset.view === "lender";
      for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
      for (const cell of table.querySelectorAll("[data-facility]")) {
        const amount = Number(cell.dataset.facility) * (lender ? 0.25 : 1);
        cell.textContent = "$" + amount + "M";
      }
      table.caption.textContent = lender
        ? "Sample portfolio showing a 25% lender share"
        : "Sample portfolio showing full facility amounts";
    });
  }
  views.hidden = false;
}
