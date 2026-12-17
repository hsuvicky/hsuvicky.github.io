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
  const service = demo.querySelector(".via");
  const fee = demo.querySelector("#fee");
  const math = demo.querySelector("#math");
  const decision = demo.querySelector("#decision");
  const subtotal = 490;
  const limit = 500;

  function explain(event) {
    const cost = Number(method.value);
    const total = subtotal + (shipping.checked ? cost : 0);
    graph.classList.toggle("excluded", !shipping.checked);
    service.textContent = method.selectedOptions[0].textContent;
    fee.textContent = "$" + cost;
    math.textContent = shipping.checked
      ? "$" + subtotal + " + $" + cost + " = $" + total
      : "$" + subtotal + " excluding shipping";
    graph.classList.toggle("over-limit", total > limit);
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

// Each ring represents a different level of the illustrative employee record.
const personMap = document.querySelector(".person-map");
if (personMap) {
  const svg = personMap.querySelector("svg");
  const description = personMap.querySelector("p");
  const paths = [
    { color: "#94b7a2", angle: 90, nodes: [
      ["Boston", "In Boston, 18 employees have licenses for both Tableau and Excel but only use Excel for reporting."],
      ["Massachusetts", "The Massachusetts offices buy the same reporting software under 3 separate contracts."],
      ["Northeast", "Across the Northeast, 4 offices renew their reporting software in the same month."]
    ]},
    { color: "#e3b482", angle: 49, nodes: [
      ["Excel", "2 teams maintain separate Excel reports from the same payments data."],
      ["Microsoft 365", "48 employees already have Excel through Microsoft 365 and also pay for a separate reporting tool."]
    ]},
    { color: "#e8c899", angle: 55, nodes: [
      ["Tableau", "12 of the 37 Tableau dashboards in Operations haven’t been opened in 90 days."],
      ["Creator", "16 people with Tableau Creator licenses only view dashboards. They may qualify for a less expensive license."]
    ]},
    { color: "#dca890", angle: 41, nodes: [
      ["Figma", "128 employees hold Figma licenses across 6 departments."],
      ["Full seat", "32 employees with full Figma seats also have a license for another design tool with overlapping features."]
    ]},
    { color: "#cbb6d7", angle: 35, nodes: [
      ["Miro", "5 teams use both Miro and FigJam for whiteboarding."],
      ["Business", "Of 60 paid Miro Business seats, 9 haven’t been used in 90 days."]
    ]},
    { color: "#a6b9df", angle: 90, nodes: [
      ["Payments", "The Payments team prepares the same weekly report in Excel and Tableau."],
      ["Operations", "3 teams use separate tools for the same reporting workflow."],
      ["Juniper Group", "Juniper Group has 7 contracts for 3 reporting tools. The next renewal covers 2 departments."]
    ]}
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

  function bindSegment(group, label, insight, key) {
    group.setAttribute("role", "button");
    group.setAttribute("tabindex", "0");
    group.setAttribute("aria-label", (key?.textContent ?? "Employee") + ", " + label);
    group.setAttribute("aria-pressed", "false");
    function select() {
      if (group.getAttribute("aria-pressed") === "true") return;
      svg.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
      group.setAttribute("aria-pressed", "true");
      personMap.querySelector(".map-key .active")?.classList.remove("active");
      key?.classList.add("active");
      description.textContent = insight;
    }
    group.addEventListener("click", select);
    group.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") select();
    });
    group.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select();
      }
    });
    return select;
  }

  const showEmployee = bindSegment(svg.querySelector(".employee"), "Eva",
    "Eva uses 4 applications across 2 business functions.");
  showEmployee();

  const [locationKey, teamKey, softwareKey] = personMap.querySelectorAll(".map-key li");
  let start = -135;
  paths.forEach(({nodes, color, angle}, index) => {
    const branch = index === 0 ? locationKey : index === paths.length - 1 ? teamKey : softwareKey;
    const end = start + angle;
    const step = 114 / nodes.length;
    nodes.forEach(([label, insight], ring) => {
      const group = element(svg, "g", {fill: color});
      bindSegment(group, label, insight, branch.children[ring]);
      const inner = 42 + ring * step;
      const outer = inner + step;
      const d = "M " + point(inner, start) + arc(inner, start, end) +
        " L " + point(outer, end) + arc(outer, end, start) + " Z";
      element(group, "path", {d, class: "slice"});

      // Reverse lower arcs to keep the text upright.
      const reverse = point(1, start + angle / 2)[1] > 0;
      const radius = (inner + outer) / 2 + (reverse ? 5 : -5);
      const [from, to] = reverse ? [end, start] : [start, end];
      const id = "record-" + index + "-" + ring;
      element(svg.querySelector("defs"), "path", {id, d: "M " + point(radius, from) + arc(radius, from, to)});
      const title = element(group, "text", label === "Tableau" || label === "Payments" ? {style: "font-size:16px"} : {});
      const text = element(title, "textPath", {href: "#" + id, startOffset: "50%"});
      text.textContent = label;
      if (label === "Microsoft 365") {
        // Reserve a margin at both ends even with wider fallback fonts.
        text.setAttribute("textLength", (radius * angle * Math.PI / 180 - 14).toFixed(1));
        text.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
    });
    start = end;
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

const preview = document.querySelector("#sample-preview");
if (preview?.showModal) {
  const trigger = document.querySelector("#sample-link");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    preview.showModal();
  });
  preview.addEventListener("click", event => {
    if (event.target === preview) preview.close();
  });
  preview.addEventListener("close", () => trigger.focus({ preventScroll: true }));
}
