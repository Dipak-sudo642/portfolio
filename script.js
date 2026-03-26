function qs(sel, root = document) {
  return root.querySelector(sel);
}

function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

const STORAGE_KEY = "portfolio_theme";

function getPreferredTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(STORAGE_KEY, theme);
  const btn = qs("#themeToggle");
  if (btn) btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
}

function initTheme() {
  setTheme(getPreferredTheme());
  const btn = qs("#themeToggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    setTheme(current === "dark" ? "light" : "dark");
  });
}

function initYear() {
  const el = qs("#year");
  if (el) el.textContent = String(new Date().getFullYear());
}

function toast(message) {
  const el = qs("#toast");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  window.clearTimeout(toast._t);
  toast._t = window.setTimeout(() => {
    el.hidden = true;
  }, 1400);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied to clipboard");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "true");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    toast("Copied to clipboard");
  }
}

function initCopyButtons() {
  qsa("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.getAttribute("data-copy") || ""));
  });
}

function initMobileMenu() {
  const btn = qs("#mobileMenuBtn");
  const menu = qs("#mobileMenu");
  if (!btn || !menu) return;

  function setOpen(open) {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  btn.addEventListener("click", () => {
    setOpen(menu.hidden);
  });

  qsa("a", menu).forEach((a) => a.addEventListener("click", () => setOpen(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

function initActiveNav() {
  const links = qsa('.nav-link[href^="#"]');
  if (!links.length) return;

  const byId = new Map(
    links
      .map((a) => (a.getAttribute("href") || "").slice(1))
      .filter(Boolean)
      .map((id) => [id, qs(`#${CSS.escape(id)}`)])
  );

  const sections = Array.from(byId.values()).filter(Boolean);
  if (!sections.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (b.intersectionRatio || 0) - (a.intersectionRatio || 0))[0];
      if (!visible) return;
      const id = visible.target.id;
      links.forEach((a) => a.removeAttribute("aria-current"));
      const active = links.find((a) => (a.getAttribute("href") || "") === `#${id}`);
      if (active) active.setAttribute("aria-current", "page");
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: [0.05, 0.15, 0.3] }
  );

  sections.forEach((s) => io.observe(s));
}

function initContactForm() {
  const form = qs("#contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const message = String(fd.get("message") || "").trim();

    const to = "youremail@example.com";
    const subject = encodeURIComponent(`Portfolio contact — ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  });
}

initTheme();
initYear();
initCopyButtons();
initMobileMenu();
initActiveNav();
initContactForm();

