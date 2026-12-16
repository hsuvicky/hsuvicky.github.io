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
  const amount = demo.querySelector("input");
  const result = demo.querySelector("output");
  function explain() {
    const value = amount.valueAsNumber;
    amount.setAttribute("aria-valuetext", "$" + value);
    result.textContent = value > 500
      ? "$" + value + " exceeds $500. Request a second approval."
      : "$" + value + " is within the $500 limit. One approval is enough.";
  }
  amount.addEventListener("input", explain);
  explain();
  demo.hidden = false;
}
