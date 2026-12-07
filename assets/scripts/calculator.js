(function () {
  const REQUIRED_FIELDS = [
    { key: "totalWeight", label: "Total weight (kg)" },
    { key: "bikeType", label: "Bicycle type and posture" },
    { key: "wheelSize", label: "Wheel size" },
    { key: "tubeType", label: "Tube or tubeless system" },
    { key: "tireWidthFront", label: "Front tire width (mm)" },
    { key: "tireWidthRear", label: "Rear tire width (mm)" },
    { key: "surface", label: "Road surface" },
    { key: "priority", label: "Main priority" },
    { key: "unit", label: "Display unit" }
  ];

  const NUMBER_RULES = {
    totalWeight: { min: 35, max: 160, label: "Total weight" },
    tireWidthFront: { min: 23, max: 65, label: "Front tire width" },
    tireWidthRear: { min: 23, max: 65, label: "Rear tire width" },
    rimInternalWidth: { min: 13, max: 35, label: "Rim internal width" }
  };

  const ALL_KEYS = [
    "totalWeight", "bikeType", "wheelSize", "rimInternalWidth",
    "tireWidthFront", "tireWidthRear", "tubeType", "surface", "priority", "unit"
  ];

  const form = document.getElementById("calc-form");
  const resetButton = document.getElementById("resetBtn");
  const calculateButton = document.getElementById("calculateBtn");
  const copyResultButton = document.getElementById("copyResultBtn");
  const copyLinkButton = document.getElementById("copyLinkBtn");
  const sameTireWidth = document.getElementById("sameTireWidth");
  const rearWidthField = document.getElementById("rearWidthField");
  const frontWidthLabel = document.getElementById("frontWidthLabel");
  const toolbarStatus = document.getElementById("toolbarStatus");
  const presetNameInput = document.getElementById("presetName");
  const presetSelect = document.getElementById("presetSelect");
  const savePresetButton = document.getElementById("savePresetBtn");
  const loadPresetButton = document.getElementById("loadPresetBtn");
  const renamePresetButton = document.getElementById("renamePresetBtn");
  const deletePresetButton = document.getElementById("deletePresetBtn");
  const presetStatus = document.getElementById("presetStatus");
  const presetNameError = document.getElementById("err-presetName");

  const resultAnnouncement = document.getElementById("resultAnnouncement");

  const STORAGE_MESSAGES = {
    saved: "Browser storage is unavailable. The preset was not saved.",
    renamed: "Browser storage is unavailable. The preset was not renamed.",
    deleted: "Browser storage is unavailable. The preset was not deleted."
  };

  function field(key) {
    return form.elements.namedItem(key);
  }

  const FIELD_ORDER = [
    "totalWeight", "bikeType", "wheelSize", "rimInternalWidth",
    "tireWidthFront", "tireWidthRear", "tubeType", "surface", "priority", "unit"
  ];

  let lastResultText = "";
  let presetStore;

  const THEME_KEY = "theme";
  const THEME_VALUES = ["system", "light", "dark"];
  const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const themeSelect = document.getElementById("theme");

  function readThemePreference() {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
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

  function initTheme() {
    themeSelect.value = readThemePreference();
    applyTheme(themeSelect.value);

    themeSelect.addEventListener("change", function () {
      const preference = themeSelect.value;
      applyTheme(preference);
      saveThemePreference(preference);
    });

    function onSystemChange() {
      if (themeSelect.value === "system") {
        applyTheme("system");
      }
    }

    if (typeof darkModeQuery.addEventListener === "function") {
      darkModeQuery.addEventListener("change", onSystemChange);
    } else if (typeof darkModeQuery.addListener === "function") {
      darkModeQuery.addListener(onSystemChange);
    }
  }

  function inputsAreValid() {
    const complete = REQUIRED_FIELDS.every(function (item) {
      if (item.key === "tireWidthRear" && sameTireWidth.checked) return true;
      const el = field(item.key);
      return el && el.value.trim() !== "";
    });
    if (!complete) return false;

    const numbersOk = Object.keys(NUMBER_RULES).every(function (key) {
      if (key === "tireWidthRear" && sameTireWidth.checked) return true;
      const raw = field(key).value.trim();
      if (raw === "") return key === "rimInternalWidth";
      const parsed = parseFloat(raw);
      return Number.isFinite(parsed) && parsed >= NUMBER_RULES[key].min && parsed <= NUMBER_RULES[key].max;
    });
    if (!numbersOk) return false;

    return ALL_KEYS.every(function (key) {
      const el = field(key);
      if (!el || el.tagName !== "SELECT" || el.value === "") return true;
      return Array.prototype.some.call(el.options, function (option) {
        return option.value === el.value;
      });
    });
  }

  function updateCalculateState() {
    const incomplete = REQUIRED_FIELDS.some(function (item) {
      if (item.key === "tireWidthRear" && sameTireWidth.checked) return false;
      const el = field(item.key);
      return !el || el.value.trim() === "";
    });
    calculateButton.disabled = incomplete;
    savePresetButton.disabled = incomplete || !inputsAreValid();
  }

  function syncTireWidthUi() {
    const same = sameTireWidth.checked;
    rearWidthField.hidden = same;
    field("tireWidthRear").required = !same;
    field("tireWidthRear").setAttribute("aria-required", String(!same));

    frontWidthLabel.textContent = "";
    frontWidthLabel.appendChild(
      document.createTextNode(same ? "Tire width (mm)" : "Front tire width (mm)")
    );
    const reqMark = document.createElement("span");
    reqMark.className = "req";
    reqMark.setAttribute("aria-hidden", "true");
    reqMark.textContent = "*";
    const reqText = document.createElement("span");
    reqText.className = "visually-hidden";
    reqText.textContent = " (required)";
    frontWidthLabel.appendChild(reqMark);
    frontWidthLabel.appendChild(reqText);
    updateCalculateState();
  }

  function validateNumberField(key) {
    const input = field(key);
    const errEl = document.getElementById("err-" + key);
    const rule = NUMBER_RULES[key];
    const raw = input.value.trim();

    if (raw === "") {
      input.classList.remove("invalid");
      input.removeAttribute("aria-invalid");
      if (errEl) errEl.textContent = "";
      return { value: null, error: null };
    }

    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed) || parsed < rule.min || parsed > rule.max) {
      const msg = rule.label + " must be between " + rule.min + " and " + rule.max + ".";
      input.classList.add("invalid");
      input.setAttribute("aria-invalid", "true");
      if (errEl) errEl.textContent = msg;
      return { value: null, error: { key: key, message: msg } };
    }

    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
    if (errEl) errEl.textContent = "";
    return { value: parsed, error: null };
  }

  function readInputs() {
    const errors = [];
    const numbers = {};
    const sameWidth = sameTireWidth.checked;

    Object.keys(NUMBER_RULES).forEach(function (key) {
      if (key === "tireWidthRear" && sameWidth) {
        field("tireWidthRear").classList.remove("invalid");
        field("tireWidthRear").removeAttribute("aria-invalid");
        const errEl = document.getElementById("err-tireWidthRear");
        if (errEl) errEl.textContent = "";
        return;
      }
      const res = validateNumberField(key);
      numbers[key] = res.value;
      if (res.error) errors.push(res.error);
    });

    const wheelRaw = field("wheelSize").value;
    const rearWidth = sameWidth ? numbers.tireWidthFront : numbers.tireWidthRear;

    return {
      sameTireWidth: sameWidth,
      totalWeight: numbers.totalWeight,
      bikeType: field("bikeType").value,
      wheelSize: wheelRaw === "" ? null : parseFloat(wheelRaw),
      tubeType: field("tubeType").value,
      tireWidthFront: numbers.tireWidthFront,
      tireWidthRear: rearWidth,
      surface: field("surface").value,
      priority: field("priority").value,
      unit: field("unit").value,
      rimInternalWidth: numbers.rimInternalWidth,
      errors: errors
    };
  }

  function getMissingRequired(p) {
    const errorKeys = p.errors.map(function (e) { return e.key; });
    return REQUIRED_FIELDS.filter(function (item) {
      if (p.sameTireWidth && item.key === "tireWidthRear") return false;
      if (errorKeys.indexOf(item.key) !== -1) return false;
      return p[item.key] === null || p[item.key] === "";
    }).map(function (item) {
      return {
        key: item.key,
        label: p.sameTireWidth && item.key === "tireWidthFront" ? "Tire width (mm)" : item.label
      };
    });
  }

  function render() {
    const p = readInputs();
    const missing = getMissingRequired(p);

    if (missing.length > 0 || p.errors.length > 0) {
      document.getElementById("frontTarget").textContent = "--";
      document.getElementById("rearTarget").textContent = "--";
      document.getElementById("frontAlt").textContent = "";
      document.getElementById("rearAlt").textContent = "";
      document.getElementById("frontRange").textContent = "Range: --";
      document.getElementById("rearRange").textContent = "Range: --";
      document.getElementById("frontFloor").textContent = "Minimum safe pressure: --";
      document.getElementById("rearFloor").textContent = "Minimum safe pressure: --";
      document.getElementById("metaGrid").innerHTML =
        '<div class="meta-item"><strong>Wheel load</strong><span>Front -- kg / Rear -- kg</span></div>' +
        '<div class="meta-item"><strong>Effective tire width</strong><span>Front -- mm / Rear -- mm</span></div>';

      const notices = [];
      if (p.errors.length > 0) {
        notices.push(
          '<div class="notice danger"><h3>Fix Invalid Values</h3><ul><li>' +
          p.errors.map(function (e) { return e.message; }).join("</li><li>") +
          "</li></ul></div>"
        );
      }
      if (missing.length > 0) {
        notices.push(
          '<div class="notice info"><h3>Required Fields Needed</h3><p>' +
          missing.map(function (m) { return m.label; }).join(", ") +
          ".</p></div>"
        );
      }
      document.getElementById("alertsArea").innerHTML = notices.join("");
      document.getElementById("resultAnnouncement").textContent = "";
      copyResultButton.hidden = true;
      copyResultButton.disabled = true;
      copyLinkButton.hidden = true;
      copyLinkButton.disabled = true;
      lastResultText = "";
      return;
    }

    const r = CalculatorLogic.calculate(p);

    const frontText = CalculatorLogic.formatPressure(r.targetFront, p.unit);
    const rearText = CalculatorLogic.formatPressure(r.targetRear, p.unit);
    const frontRangeText = CalculatorLogic.formatRange(r.rangeFrontLow, r.rangeFrontHigh, p.unit);
    const rearRangeText = CalculatorLogic.formatRange(r.rangeRearLow, r.rangeRearHigh, p.unit);
    const frontFloorText = CalculatorLogic.formatPressure(r.floorFront, p.unit);
    const rearFloorText = CalculatorLogic.formatPressure(r.floorRear, p.unit);

    document.getElementById("frontTarget").textContent = frontText;
    document.getElementById("rearTarget").textContent = rearText;
    document.getElementById("frontAlt").textContent = "(" + CalculatorLogic.formatSecondaryPressure(r.targetFront, p.unit) + ")";
    document.getElementById("rearAlt").textContent = "(" + CalculatorLogic.formatSecondaryPressure(r.targetRear, p.unit) + ")";
    document.getElementById("frontRange").textContent = "Range: " + frontRangeText;
    document.getElementById("rearRange").textContent = "Range: " + rearRangeText;
    document.getElementById("frontFloor").textContent = "Minimum safe pressure: " + frontFloorText;
    document.getElementById("rearFloor").textContent = "Minimum safe pressure: " + rearFloorText;

    const widthNote = r.rimEstimated ? " (estimated from tire width)" : "";
    document.getElementById("metaGrid").innerHTML =
      '<div class="meta-item"><strong>Wheel load</strong><span>Front ' + r.frontLoad + ' kg / Rear ' + r.rearLoad + ' kg</span></div>' +
      '<div class="meta-item"><strong>Effective tire width</strong><span>Front ' + r.effWidthFront + ' mm / Rear ' + r.effWidthRear + ' mm' + widthNote + '</span></div>';

    const alerts = [];

    if (r.hooklessCapped) {
      alerts.push(
        '<div class="notice danger"><h3>Hookless Rim Limit</h3><p>Hookless rims have a maximum safe pressure of 72.5 psi (5.0 bar). Pressure is capped for safety.</p></div>'
      );
    }

    if (p.tubeType === "tpu_gravel" || p.tubeType === "tpu_light") {
      const widthDesc = p.tireWidthFront === p.tireWidthRear
        ? p.tireWidthFront + " mm"
        : p.tireWidthFront + " mm to " + p.tireWidthRear + " mm";
      alerts.push(
        '<div class="notice info"><h3>TPU Tube Rules</h3><ul>' +
        '<li>Use a tube rated for your ' + widthDesc + ' tire width, not a narrow road TPU tube.</li>' +
        '<li>Pump only 3 psi to 5 psi outside the tire during installation.</li>' +
        '<li>Check cold pressure and valve core tightness before each ride.</li>' +
        '</ul></div>'
      );
    }

    document.getElementById("alertsArea").innerHTML = alerts.join("");

    document.getElementById("resultAnnouncement").textContent =
      "Front recommended pressure " + frontText + ", range " + frontRangeText +
      ". Rear recommended pressure " + rearText + ", range " + rearRangeText + ".";

    lastResultText =
      "Front recommended pressure: " + frontText + " (Range: " + frontRangeText + ", Minimum safe pressure: " + frontFloorText + ")\n" +
      "Rear recommended pressure: " + rearText + " (Range: " + rearRangeText + ", Minimum safe pressure: " + rearFloorText + ")";
    copyResultButton.hidden = false;
    copyResultButton.disabled = false;
    copyLinkButton.hidden = false;
    copyLinkButton.disabled = false;
  }

  function showStatus(msg) {
    toolbarStatus.textContent = msg;
    window.setTimeout(function () {
      if (toolbarStatus.textContent === msg) {
        toolbarStatus.textContent = "";
      }
    }, 2500);
  }

  function showPresetStatus(msg) {
    presetStatus.textContent = msg;
    window.setTimeout(function () {
      if (presetStatus.textContent === msg) {
        presetStatus.textContent = "";
      }
    }, 3000);
  }

  function setPresetNameError(msg) {
    presetNameError.textContent = msg;
    if (msg) {
      presetNameInput.classList.add("invalid");
      presetNameInput.setAttribute("aria-invalid", "true");
    } else {
      presetNameInput.classList.remove("invalid");
      presetNameInput.removeAttribute("aria-invalid");
    }
  }

  function findSelectedPreset() {
    return PresetLogic.findPreset(presetStore.presets, presetSelect.value);
  }

  function persistPresetStore(result) {
    const written = PresetLogic.writePresetStore(result.store);
    if (!written.ok) {
      showPresetStatus(STORAGE_MESSAGES[result.outcome]);
      return false;
    }
    presetStore = result.store;
    return true;
  }

  function syncPresetActions() {
    const hasSelection = presetSelect.value !== "";
    loadPresetButton.disabled = !hasSelection;
    renamePresetButton.disabled = !hasSelection;
    deletePresetButton.disabled = !hasSelection;
  }

  function refreshPresetList(selectedName) {
    const presets = presetStore.presets;
    const previous = selectedName !== undefined ? selectedName : presetSelect.value;

    presetSelect.textContent = "";
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = presets.length === 0 ? "No saved presets yet" : "Select a preset...";
    presetSelect.appendChild(placeholder);

    presets.forEach(function (preset) {
      const option = document.createElement("option");
      option.value = preset.name;
      option.textContent = preset.name;
      presetSelect.appendChild(option);
    });

    const names = presets.map(function (preset) { return preset.name; });
    presetSelect.value = names.indexOf(previous) !== -1 ? previous : "";
    presetSelect.disabled = presets.length === 0;
    syncPresetActions();
  }

  function clearFieldErrors() {
    FIELD_ORDER.forEach(function (key) {
      const el = field(key);
      if (el) {
        el.classList.remove("invalid");
        el.removeAttribute("aria-invalid");
      }
    });
    document.querySelectorAll(".field-error").forEach(function (el) {
      el.textContent = "";
    });
  }

  function readPresetValues() {
    const values = {};
    ALL_KEYS.forEach(function (key) {
      const el = field(key);
      values[key] = el ? el.value.trim() : "";
    });
    return values;
  }

  function applyPreset(preset) {
    ALL_KEYS.forEach(function (key) {
      const el = field(key);
      if (el && typeof preset.values[key] === "string") {
        el.value = preset.values[key];
      }
    });
    sameTireWidth.checked = preset.sameTireWidth === true;
    presetNameInput.value = preset.name;
    setPresetNameError("");
    clearFieldErrors();
    syncTireWidthUi();
    render();
  }

  function focusFirstInvalid() {
    const first = FIELD_ORDER.find(function (key) {
      const el = field(key);
      if (!el || el.closest("[hidden]")) return false;
      if (el.getAttribute("aria-invalid") === "true") return true;
      return el.hasAttribute("required") && el.value.trim() === "";
    });
    if (first) {
      const el = field(first);
      if (el) el.focus();
    }
  }

  function buildShareUrl() {
    const params = new URLSearchParams();
    ALL_KEYS.forEach(function (key) {
      if (key === "tireWidthRear" && sameTireWidth.checked) return;
      const val = field(key) ? field(key).value.trim() : "";
      if (val !== "") {
        params.set(key, val);
      }
    });
    if (!sameTireWidth.checked) {
      params.set("sameTireWidth", "0");
    }
    const baseUrl = window.location.origin && window.location.origin !== "null"
      ? window.location.origin + window.location.pathname
      : window.location.href.split("?")[0];
    return baseUrl + "?" + params.toString();
  }

  function loadFromQuery() {
    if (!window.location || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    ALL_KEYS.forEach(function (key) {
      if (params.has(key) && field(key)) {
        field(key).value = params.get(key);
      }
    });
    if (params.get("sameTireWidth") === "0" || (params.has("tireWidthRear") && params.get("tireWidthRear") !== params.get("tireWidthFront"))) {
      sameTireWidth.checked = false;
    }
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showStatus(successMsg);
      }, function () {
        showStatus("Copy failed.");
      });
    } else {
      showStatus("Clipboard is not available.");
    }
  }

  function clearAll() {
    form.reset();
    sameTireWidth.checked = true;
    if (window.history && window.history.replaceState && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    toolbarStatus.textContent = "";
    setPresetNameError("");
    clearFieldErrors();
    refreshPresetList();
    syncTireWidthUi();
    render();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    FIELD_ORDER.forEach(function (key) {
      const el = field(key);
      if (el) el.removeAttribute("aria-invalid");
    });
    syncTireWidthUi();
    render();
    FIELD_ORDER.forEach(function (key) {
      const el = field(key);
      if (el && el.hasAttribute("required") && el.value.trim() === "") {
        el.setAttribute("aria-invalid", "true");
      }
    });
    focusFirstInvalid();
  });

  form.addEventListener("input", function (event) {
    syncTireWidthUi();
    if (event.target && event.target.id) {
      const el = field(event.target.id);
      if (el) {
        el.classList.remove("invalid");
        el.removeAttribute("aria-invalid");
      }
      const errEl = document.getElementById("err-" + event.target.id);
      if (errEl) errEl.textContent = "";
    }
  });
  sameTireWidth.addEventListener("change", function () {
    syncTireWidthUi();
    const rear = field("tireWidthRear");
    if (rear) {
      rear.classList.remove("invalid");
      rear.removeAttribute("aria-invalid");
    }
    const errEl = document.getElementById("err-tireWidthRear");
    if (errEl) errEl.textContent = "";
  });
  resetButton.addEventListener("click", clearAll);

  presetNameInput.addEventListener("input", function () {
    setPresetNameError("");
  });

  presetSelect.addEventListener("change", function () {
    const preset = findSelectedPreset();
    presetNameInput.value = preset ? preset.name : "";
    setPresetNameError("");
    syncPresetActions();
  });

  savePresetButton.addEventListener("click", function () {
    const name = presetNameInput.value.trim();
    if (name === "") {
      setPresetNameError("Enter a name for this preset.");
      presetNameInput.focus();
      return;
    }
    const lengthError = PresetLogic.nameError(name);
    if (lengthError) {
      setPresetNameError(lengthError);
      presetNameInput.focus();
      return;
    }
    if (!inputsAreValid()) {
      showPresetStatus("Fix the invalid inputs before saving.");
      render();
      focusFirstInvalid();
      return;
    }
    setPresetNameError("");

    const existing = PresetLogic.findPreset(presetStore.presets, name);
    if (existing && !window.confirm('A preset named "' + name + '" already exists. Overwrite it?')) {
      return;
    }

    const result = PresetLogic.savePreset(presetStore, {
      name: name,
      values: readPresetValues(),
      sameTireWidth: sameTireWidth.checked
    });
    if (!persistPresetStore(result)) return;
    refreshPresetList(name);
    showPresetStatus('Preset "' + name + '" saved.');
  });

  loadPresetButton.addEventListener("click", function () {
    const preset = findSelectedPreset();
    if (!preset) return;
    toolbarStatus.textContent = "";
    applyPreset(preset);
    showPresetStatus('Preset "' + preset.name + '" loaded.');
  });

  renamePresetButton.addEventListener("click", function () {
    const preset = findSelectedPreset();
    if (!preset) return;

    const name = presetNameInput.value.trim();
    if (name === "") {
      setPresetNameError("Enter a new name for this preset.");
      presetNameInput.focus();
      return;
    }
    const lengthError = PresetLogic.nameError(name);
    if (lengthError) {
      setPresetNameError(lengthError);
      presetNameInput.focus();
      return;
    }
    setPresetNameError("");
    if (name.toLowerCase() === preset.name.toLowerCase()) {
      showPresetStatus("The name is unchanged.");
      return;
    }

    const target = PresetLogic.findPreset(presetStore.presets, name);
    if (target && target !== preset && !window.confirm('A preset named "' + name + '" already exists. Replace it?')) {
      return;
    }

    const result = PresetLogic.renamePreset(presetStore, preset.name, name);
    if (!persistPresetStore(result)) return;
    refreshPresetList(name);
    showPresetStatus("Preset renamed.");
  });

  deletePresetButton.addEventListener("click", function () {
    const preset = findSelectedPreset();
    if (!preset) return;
    if (!window.confirm('Delete preset "' + preset.name + '"? This cannot be undone.')) return;

    const result = PresetLogic.deletePreset(presetStore, preset.name);
    if (!persistPresetStore(result)) return;
    presetNameInput.value = "";
    setPresetNameError("");
    refreshPresetList();
    showPresetStatus("Preset deleted.");
  });

  copyResultButton.addEventListener("click", function () {
    if (lastResultText) {
      copyText(lastResultText, "Result copied.");
    }
  });

  copyLinkButton.addEventListener("click", function () {
    copyText(buildShareUrl(), "Share link copied.");
  });

  function closeAllTooltips(exceptWrap) {
    document.querySelectorAll(".tip-wrap.open").forEach(function (wrap) {
      if (wrap !== exceptWrap) {
        wrap.classList.remove("open");
        const btn = wrap.querySelector(".tip-btn");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.querySelectorAll(".tip-btn").forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      event.stopPropagation();
      const wrap = btn.closest(".tip-wrap");
      const isOpen = wrap.classList.contains("open");
      closeAllTooltips(wrap);
      wrap.classList.toggle("open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  document.addEventListener("click", function () {
    closeAllTooltips(null);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeAllTooltips(null);
    }
  });

  initTheme();
  loadFromQuery();
  syncTireWidthUi();
  presetStore = PresetLogic.readPresetStore();
  refreshPresetList();
})();
