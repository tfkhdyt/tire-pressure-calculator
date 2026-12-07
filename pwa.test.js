const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const PAGES = ["index.html", "methodology.html", "privacy.html"];
const EXPECTED_PRECACHE = [
  "./",
  "./index.html",
  "./methodology.html",
  "./privacy.html",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./sw.js",
  "./assets/scripts/calculator-logic.js",
  "./assets/scripts/calculator.js",
  "./assets/scripts/navigation.js",
  "./assets/scripts/presets.js",
  "./assets/scripts/theme.js",
  "./assets/scripts/pwa.js",
  "./assets/styles/index.css",
  "./assets/styles/methodology.css",
  "./assets/styles/privacy.css",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

function local(url) {
  return path.join(__dirname, url.replace(/^\.\//, ""));
}

function pngSize(file) {
  const bytes = fs.readFileSync(path.join(__dirname, file));
  assert.equal(bytes.subarray(1, 4).toString(), "PNG", file + " is not a PNG");
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

function loadServiceWorker() {
  const listeners = {};
  const state = { precacheUrls: null, puts: [], deletions: [], skipped: false, claimed: false, fetches: [], networkError: false };
  const store = {};
  const worker = {
    location: { origin: "https://example.test" },
    addEventListener: function (type, handler) { listeners[type] = handler; },
    skipWaiting: function () { state.skipped = true; },
    clients: { claim: function () { state.claimed = true; } }
  };
  const caches = {
    open: function () {
      return Promise.resolve({
        addAll: function (urls) { state.precacheUrls = urls; return Promise.resolve(); },
        put: function (request, response) { state.puts.push({ request: request, response: response }); return Promise.resolve(); }
      });
    },
    match: function (request) { return Promise.resolve(store[request.url]); },
    keys: function () { return Promise.resolve(["old-cache", "tire-pressure-calculator-v1"]); },
    delete: function (name) { state.deletions.push(name); return Promise.resolve(true); }
  };
  const fetch = function (request) {
    state.fetches.push(request);
    if (state.networkError) return Promise.reject(new Error("offline"));
    return Promise.resolve({ status: 200, type: "basic", clone: function () { return { cloned: true }; } });
  };
  assert.equal(fs.existsSync(path.join(__dirname, "sw.js")), true, "sw.js is missing");
  const source = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
  new Function("self", "caches", "fetch", source)(worker, caches, fetch);
  return { listeners: listeners, state: state, store: store };
}

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
}

function loadRegistration(protocol, hasServiceWorker) {
  const state = { calls: [], load: null };
  const navigatorStub = hasServiceWorker
    ? { serviceWorker: { register: function (url, options) { state.calls.push({ url: url, options: options }); return Promise.resolve(); } } }
    : {};
  const windowStub = {
    location: { protocol: protocol },
    addEventListener: function (type, handler) { if (type === "load") state.load = handler; }
  };
  const scriptPath = path.join(__dirname, "assets", "scripts", "pwa.js");
  assert.equal(fs.existsSync(scriptPath), true, "assets/scripts/pwa.js is missing");
  const source = fs.readFileSync(scriptPath, "utf8");
  new Function("window", "navigator", source)(windowStub, navigatorStub);
  return state;
}

test("the manifest is installable and every icon has its declared pixel size", function () {
  const manifestPath = path.join(__dirname, "manifest.webmanifest");
  assert.equal(fs.existsSync(manifestPath), true, "manifest.webmanifest is missing");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.name, "Bicycle Tire Pressure Calculator");
  assert.equal(manifest.short_name, "Tire Pressure");
  assert.equal(manifest.start_url, "./index.html");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.icons.length, 3);
  manifest.icons.forEach(function (icon) {
    assert.equal(fs.existsSync(path.join(__dirname, icon.src)), true, icon.src + " is missing");
    assert.deepEqual(pngSize(icon.src), [parseInt(icon.sizes, 10), parseInt(icon.sizes, 10)], icon.src);
  });
});

test("each page links the manifest, the browser theme color, and the apple touch icon", function () {
  PAGES.forEach(function (page) {
    const html = fs.readFileSync(path.join(__dirname, page), "utf8");
    assert.match(html, /<link rel="manifest" href="manifest\.webmanifest" type="application\/manifest\+json">/, page);
    assert.match(html, /<meta name="theme-color" id="theme-color" content="#f4f6f4">/, page);
    assert.match(html, /<link rel="apple-touch-icon" href="icons\/apple-touch-icon\.png">/, page);
  });
});

test("the install handler precaches every published file and activates immediately", async function () {
  const sw = loadServiceWorker();
  let done;
  sw.listeners.install({ waitUntil: function (promise) { done = promise; } });
  await done;
  assert.deepEqual(sw.state.precacheUrls, EXPECTED_PRECACHE);
  EXPECTED_PRECACHE.forEach(function (url) {
    assert.equal(fs.existsSync(local(url)), true, url + " is not published");
  });
  assert.equal(sw.state.skipped, true);
});

test("the activate handler removes old caches and takes control", async function () {
  const sw = loadServiceWorker();
  let done;
  sw.listeners.activate({ waitUntil: function (promise) { done = promise; } });
  await done;
  assert.deepEqual(sw.state.deletions, ["old-cache"]);
  assert.equal(sw.state.claimed, true);
});

test("a cached response is served at once and refreshed in the background", async function () {
  const sw = loadServiceWorker();
  const cached = { body: "cached" };
  sw.store["https://example.test/index.html"] = cached;
  let answered;
  sw.listeners.fetch({
    request: { method: "GET", url: "https://example.test/index.html" },
    respondWith: function (promise) { answered = promise; }
  });
  assert.equal(await answered, cached);
  await flush();
  assert.equal(sw.state.fetches.length, 1);
  assert.equal(sw.state.puts.length, 1);
});

test("a missing cache entry is served from the network and stored", async function () {
  const sw = loadServiceWorker();
  let answered;
  sw.listeners.fetch({
    request: { method: "GET", url: "https://example.test/new.html" },
    respondWith: function (promise) { answered = promise; }
  });
  const response = await answered;
  assert.equal(response.status, 200);
  assert.equal(sw.state.puts.length, 1);
});

test("a failed refresh falls back to the cached copy", async function () {
  const sw = loadServiceWorker();
  const cached = { body: "cached" };
  sw.store["https://example.test/index.html"] = cached;
  sw.state.networkError = true;
  let answered;
  sw.listeners.fetch({
    request: { method: "GET", url: "https://example.test/index.html" },
    respondWith: function (promise) { answered = promise; }
  });
  assert.equal(await answered, cached);
  await flush();
  assert.equal(sw.state.puts.length, 0);
});

test("non GET requests and other origins bypass the service worker", function () {
  const sw = loadServiceWorker();
  const requests = [
    { method: "POST", url: "https://example.test/index.html" },
    { method: "GET", url: "https://other.test/index.html" }
  ];
  requests.forEach(function (request) {
    let used = false;
    sw.listeners.fetch({ request: request, respondWith: function () { used = true; } });
    assert.equal(used, false, request.method + " " + request.url);
  });
});

test("registration is skipped from file URLs and without service worker support", function () {
  assert.deepEqual(loadRegistration("file:", true).calls, []);
  assert.deepEqual(loadRegistration("https:", false).calls, []);
});

test("registration starts sw.js at the root scope when the page loads", function () {
  const state = loadRegistration("https:", true);
  assert.equal(typeof state.load, "function");
  state.load();
  assert.deepEqual(state.calls, [{ url: "sw.js", options: { scope: "./" } }]);
});
