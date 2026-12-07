(function () {
  var THEME_KEY = "theme";
  var THEME_VALUES = ["system", "light", "dark"];

  var toggle = document.getElementById("nav-toggle");
  var drawer = document.getElementById("nav-drawer");
  var backdrop = document.getElementById("nav-backdrop");
  var closeButton = document.getElementById("nav-close");
  var themeControls = Array.prototype.slice.call(document.querySelectorAll("[data-theme-control]"));

  function openDrawer() {
    drawer.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add("drawer-open");
    toggle.setAttribute("aria-expanded", "true");
    closeButton.focus();
  }

  function closeDrawer() {
    drawer.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove("drawer-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }

  function onKeydown(event) {
    if (drawer.hidden) return;
    if (event.key === "Escape") {
      closeDrawer();
      return;
    }
    if (event.key !== "Tab") return;

    var focusables = Array.prototype.slice.call(drawer.querySelectorAll("a[href], button, select"));
    if (focusables.length === 0) return;

    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (toggle && drawer && backdrop && closeButton) {
    toggle.addEventListener("click", openDrawer);
    closeButton.addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    drawer.addEventListener("click", function (event) {
      if (event.target && event.target.tagName === "A") closeDrawer();
    });
    document.addEventListener("keydown", onKeydown);
  }

  var darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function readThemePreference() {
    try {
      var saved = window.localStorage.getItem(THEME_KEY);
      return THEME_VALUES.indexOf(saved) !== -1 ? saved : "system";
    } catch (error) {
      return "system";
    }
  }

  function resolveTheme(preference) {
    if (preference === "system") {
      return darkModeQuery.matches ? "dark" : "light";
    }
    return preference;
  }

  function applyTheme(preference) {
    document.documentElement.setAttribute("data-theme", resolveTheme(preference));
  }

  function saveThemePreference(preference) {
    try {
      window.localStorage.setItem(THEME_KEY, preference);
    } catch (error) {
      // Storage can be blocked; the theme still works for this page.
    }
  }

  function syncThemeControls(preference) {
    themeControls.forEach(function (control) {
      control.value = preference;
    });
  }

  function onThemeChange(event) {
    var preference = event.target.value;
    if (THEME_VALUES.indexOf(preference) === -1) return;
    syncThemeControls(preference);
    applyTheme(preference);
    saveThemePreference(preference);
  }

  if (themeControls.length > 0) {
    var initialPreference = readThemePreference();
    syncThemeControls(initialPreference);
    applyTheme(initialPreference);
    themeControls.forEach(function (control) {
      control.addEventListener("change", onThemeChange);
    });

    function onSystemChange() {
      if (themeControls[0].value === "system") {
        applyTheme("system");
      }
    }

    if (typeof darkModeQuery.addEventListener === "function") {
      darkModeQuery.addEventListener("change", onSystemChange);
    } else if (typeof darkModeQuery.addListener === "function") {
      darkModeQuery.addListener(onSystemChange);
    }
  }
})();
