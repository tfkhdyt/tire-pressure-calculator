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
  var themeColor = window.document.getElementById("theme-color");
  if (themeColor) {
    themeColor.setAttribute("content", useDark ? "#101512" : "#f4f6f4");
  }
})();
