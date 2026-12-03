(function () {
  "use strict";
  var KEY = "theme";
  var root = document.documentElement;

  // Применяем тему сразу, до отрисовки страницы (без мигания)
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* хранилище недоступно */ }
  var initial = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.setAttribute("data-theme", initial);

  document.addEventListener("DOMContentLoaded", () => {
    // Меню на телефоне (кнопка с тремя точками)
    const menu = document.getElementById("menu");
    const menuBtn = document.getElementById("menu-btn");
    if (menu && menuBtn) {
      const setMenu = (open) => {
        menu.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
      };
      menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
      menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
      document.addEventListener("click", (e) => {
        if (!menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
      });
      window.matchMedia("(min-width: 768px)").addEventListener("change", () => setMenu(false));
    }

    // Переключатель темы
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;

    const apply = (theme) => {
      root.setAttribute("data-theme", theme);
      btn.setAttribute("aria-pressed", String(theme === "dark"));
      btn.textContent = theme === "dark" ? "Светлая тема" : "Тёмная тема";
    };

    apply(root.getAttribute("data-theme") || "light");

    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* хранилище недоступно */ }
    });
  });
})();
