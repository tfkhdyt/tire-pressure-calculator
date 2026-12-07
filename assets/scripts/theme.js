(function () {
  var preference = "system";
  try {
    var saved = window.localStorage.getItem("theme");
    if (saved === "system" || saved === "light" || saved === "dark") {
      preference = saved;
    }
  } catch (error) {
    preference = "system";
  }
  var useDark = preference === "dark" ||
    (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  window.document.documentElement.setAttribute("data-theme", useDark ? "dark" : "light");
})();
