const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function loadLogic() {
  const fakeWindow = {};
  const source = fs.readFileSync(path.join(__dirname, "assets", "scripts", "calculator-logic.js"), "utf8");
  new Function("window", source)(fakeWindow);
  return fakeWindow.CalculatorLogic;
}

const BASELINE = {
  totalWeight: 75,
  bikeType: "gravel",
  wheelSize: 622,
  rimInternalWidth: 22,
  tireWidthFront: 40,
  tireWidthRear: 40,
  tubeType: "tubeless_hooked",
  surface: "cracked_asphalt",
  priority: "balanced",
  unit: "psi"
};

function calculateWith(overrides) {
  return loadLogic().calculate(Object.assign({}, BASELINE, overrides));
}

function targets(result) {
  return [result.targetFront, result.targetRear];
}

function ranges(result) {
  return [result.rangeFrontLow, result.rangeFrontHigh, result.rangeRearLow, result.rangeRearHigh];
}

test("baseline setup matches the worked example", function () {
  const r = calculateWith({});

  assert.deepEqual(targets(r), [33, 36]);
  assert.deepEqual(ranges(r), [32, 34, 35, 37]);
  assert.deepEqual([r.floorFront, r.floorRear], [30, 33]);
  assert.deepEqual([r.frontLoad, r.rearLoad], ["35.3", "39.8"]);
  assert.deepEqual([r.effWidthFront, r.effWidthRear], ["40.8", "40.8"]);
  assert.equal(r.hooklessCapped, false);
  assert.equal(r.rimEstimated, false);
});

test("each single change matches the quick reference table", function () {
  const cases = [
    ["total weight 85 kg", { totalWeight: 85 }, [36, 40]],
    ["upright flat bar bicycle", { bikeType: "hybrid" }, [31, 38]],
    ["wheel 584 mm", { wheelSize: 584 }, [33, 37]],
    ["rim 28 mm", { rimInternalWidth: 28 }, [30, 33]],
    ["tire 44 mm", { tireWidthFront: 44, tireWidthRear: 44 }, [29, 32]],
    ["tire 28 mm", { tireWidthFront: 28, tireWidthRear: 28 }, [50, 55]],
    ["butyl tube", { tubeType: "butyl" }, [36, 40]],
    ["gravel TPU tube", { tubeType: "tpu_gravel" }, [35, 38]],
    ["smooth asphalt", { surface: "smooth_asphalt" }, [35, 38]],
    ["rough gravel", { surface: "rough_gravel" }, [31, 34]],
    ["deep sharp holes", { surface: "deep_holes" }, [35, 39]],
    ["comfort priority", { priority: "comfort" }, [31, 34]],
    ["efficiency priority", { priority: "efficiency" }, [35, 38]],
    ["protection priority", { priority: "protection" }, [36, 40]]
  ];

  cases.forEach(function (item) {
    assert.deepEqual(targets(calculateWith(item[1])), item[2], item[0]);
  });
});

test("a gravel TPU tube gives a one sided range", function () {
  const r = calculateWith({ tubeType: "tpu_gravel" });

  assert.deepEqual(ranges(r), [35, 36, 38, 39]);
  assert.equal(r.rangeFrontLow, r.targetFront);
  assert.equal(r.rangeRearLow, r.targetRear);
});

test("a hookless rim caps the target and the range at 72 psi", function () {
  const r = calculateWith({
    totalWeight: 100,
    tireWidthFront: 23,
    tireWidthRear: 23,
    surface: "deep_holes",
    priority: "protection",
    tubeType: "tubeless_hookless"
  });

  assert.equal(r.hooklessCapped, true);
  assert.deepEqual(targets(r), [72, 72]);
  assert.deepEqual(ranges(r), [71, 72, 71, 72]);
});

test("the range never drops below the minimum safe pressure", function () {
  const overrides = [
    {},
    { priority: "comfort", surface: "rough_gravel", tubeType: "tubeless_hooked" },
    { totalWeight: 35, tireWidthFront: 65, tireWidthRear: 65, rimInternalWidth: 13 },
    { totalWeight: 160, tireWidthFront: 23, tireWidthRear: 23, priority: "protection" }
  ];

  overrides.forEach(function (item) {
    const r = calculateWith(item);
    assert.ok(r.rangeFrontLow >= r.floorFront);
    assert.ok(r.rangeRearLow >= r.floorRear);
    assert.ok(r.targetFront >= r.floorFront);
    assert.ok(r.targetRear >= r.floorRear);
  });
});

test("a blank rim width is estimated and clamped between 15 and 32 mm", function () {
  const logic = loadLogic();
  const narrow = logic.calculate(Object.assign({}, BASELINE, {
    rimInternalWidth: null, tireWidthFront: 23, tireWidthRear: 23
  }));
  const wide = logic.calculate(Object.assign({}, BASELINE, {
    rimInternalWidth: null, tireWidthFront: 65, tireWidthRear: 65
  }));

  assert.equal(narrow.rimEstimated, true);
  assert.equal(narrow.effWidthFront, "24.4");
  assert.equal(wide.rimEstimated, true);
  assert.equal(wide.effWidthRear, "64.8");
  assert.equal(logic.clamp(10, 15, 32), 15);
  assert.equal(logic.clamp(40, 15, 32), 32);
  assert.equal(logic.clamp(20, 15, 32), 20);
});

test("display formatting converts psi, bar, and kPa", function () {
  const logic = loadLogic();

  assert.equal(logic.formatPressure(33, "psi"), "33 psi");
  assert.equal(logic.formatPressure(33, "bar"), "2.28 bar");
  assert.equal(logic.formatPressure(33, "kpa"), "228 kPa");

  assert.equal(logic.formatSecondaryPressure(33, "psi"), "2.28 bar");
  assert.equal(logic.formatSecondaryPressure(33, "kpa"), "33 psi");

  assert.equal(logic.formatRange(32, 34, "psi"), "32 to 34 psi");
  assert.equal(logic.formatRange(32, 34, "bar"), "2.21 to 2.34 bar");
  assert.equal(logic.formatRange(32, 34, "kpa"), "221 to 234 kPa");
});

test("factor tables keep the published values", function () {
  const logic = loadLogic();

  assert.deepEqual(logic.BIKE_FRONT_SPLIT, {
    gravel: 0.44, road_aero: 0.47, hybrid: 0.38, folding: 0.36
  });
  assert.deepEqual(logic.PRIORITY_FACTOR, {
    comfort: 1, balanced: 1.07, efficiency: 1.14, protection: 1.18
  });
  assert.deepEqual(logic.SURFACE_FACTOR, {
    cracked_asphalt: 1, smooth_asphalt: 1.06, deep_holes: 1.08, rough_gravel: 0.94
  });
  assert.deepEqual(logic.TUBE_FACTOR, {
    butyl: 1, tpu_gravel: 0.97, tpu_light: 1,
    tubeless_hooked: 0.91, tubeless_hookless: 0.91
  });
});
