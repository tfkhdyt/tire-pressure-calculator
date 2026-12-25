import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { CalculatorState } from '#lib/calculator/state.svelte.js';
import { decodeShareCode } from '#lib/share-code.js';
import {
	buildResultCardData,
	downloadResultCard,
	drawResultCard,
	setupFromOutput
} from '#lib/result-card.js';

const BASELINE = {
	totalWeight: '75',
	bikeType: 'gravel',
	wheelSize: '622',
	rimInternalWidth: '22',
	tireWidthFront: '40',
	measuredWidthFront: '',
	tireWidthRear: '40',
	measuredWidthRear: '',
	tubeType: 'tubeless_hooked',
	surface: 'cracked_asphalt',
	conditions: 'dry',
	priority: 'balanced'
};

function baselineCalculator(): CalculatorState {
	const calc = new CalculatorState();
	calc.values = { ...BASELINE };
	calc.sameTireWidth = true;
	calc.calculate();
	return calc;
}

function fakeContext() {
	return {
		font: '',
		fillStyle: '',
		textBaseline: '',
		measureText: vi.fn((text: string) => ({ width: text.length * 12 })),
		fillText: vi.fn(),
		fillRect: vi.fn()
	};
}

const originalToBlob = HTMLCanvasElement.prototype.toBlob;
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

function restoreCanvasAndUrl(): void {
	Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
		value: originalToBlob,
		configurable: true
	});
	Object.defineProperty(URL, 'createObjectURL', {
		value: originalCreateObjectURL,
		configurable: true
	});
	Object.defineProperty(URL, 'revokeObjectURL', {
		value: originalRevokeObjectURL,
		configurable: true
	});
}

describe('result card', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/calculator');
		window.localStorage.clear();
	});

	afterEach(() => {
		restoreCanvasAndUrl();
	});

	test('builds the card content from the calculated setup', () => {
		const calc = baselineCalculator();
		const data = buildResultCardData(calc)!;

		expect(data).not.toBeNull();
		expect(data.title).toBe('Bicycle Tire Pressure Calculator');
		expect(data.subtitle).toBe('tire-pressure.hidayat.dev');
		expect(data.filename).toBe('tire-pressure-front-33-psi-rear-36-psi.png');
		expect(data.inputRows).toEqual([
			{ label: 'Total weight', value: '75 kg' },
			{ label: 'Bicycle type', value: 'Gravel or endurance road (drop bar)' },
			{ label: 'Wheel size', value: '700c / 29 in (622 mm)' },
			{ label: 'Rim internal width', value: '22 mm' },
			{ label: 'Tire width', value: '40 mm' },
			{ label: 'Tube system', value: 'Tubeless (hooked rim)' },
			{ label: 'Surface', value: 'Worn pavement' },
			{ label: 'Conditions', value: 'Dry' },
			{ label: 'Priority', value: 'Balanced' }
		]);
		expect(data.frontRows).toEqual([
			{ label: 'Recommended pressure', value: '33 psi (2.28 bar)' },
			{ label: 'Range', value: '31 to 35 psi' },
			{ label: 'Minimum safe pressure', value: '30 psi (2.07 bar)' }
		]);
		expect(data.rearRows).toEqual([
			{ label: 'Recommended pressure', value: '36 psi (2.48 bar)' },
			{ label: 'Range', value: '34 to 38 psi' },
			{ label: 'Minimum safe pressure', value: '33 psi (2.28 bar)' }
		]);
		expect(data.extraRows).toEqual([
			{ label: 'Wheel load', value: 'Front 35.3 kg / Rear 39.8 kg' },
			{ label: 'Effective tire width', value: 'Front 40.8 mm / Rear 40.8 mm' }
		]);
	});

	test('the card Share code matches the calculated setup and the link carries it', () => {
		const calc = baselineCalculator();
		const data = buildResultCardData(calc)!;
		const setup = setupFromOutput(calc)!;
		const decoded = decodeShareCode(data.shareCode)!;

		expect(setup.tireWidthMode).toBe('nominal');
		expect(decoded.values.totalWeight).toBe('75');
		expect(decoded.values.tireWidthFront).toBe('40');
		expect(decoded.values.bikeType).toBe('gravel');
		expect(decoded.values.priority).toBe('balanced');
		expect(data.shareLink).toContain('/calculator?s=');
		expect(data.shareLink).toContain(data.shareCode);
	});

	test('the card follows the selected pressure, weight, and tire width units', () => {
		const calc = baselineCalculator();
		calc.setPressureUnit('bar');
		calc.setWeightUnit('lb');
		calc.setTireWidthUnit('in');
		const data = buildResultCardData(calc)!;

		expect(data.filename).toBe('tire-pressure-front-2-28-bar-rear-2-48-bar.png');
		expect(data.inputRows).toContainEqual({ label: 'Total weight', value: '165.35 lb' });
		expect(data.inputRows).toContainEqual({ label: 'Tire width', value: '1.57 in' });
		expect(data.frontRows).toEqual([
			{ label: 'Recommended pressure', value: '2.28 bar (33 psi)' },
			{ label: 'Range', value: '2.14 to 2.41 bar' },
			{ label: 'Minimum safe pressure', value: '2.07 bar (30 psi)' }
		]);
		expect(data.extraRows).toContainEqual({
			label: 'Wheel load',
			value: 'Front 77.8 lb / Rear 87.7 lb'
		});

		const decoded = decodeShareCode(data.shareCode)!;
		expect(decoded.values.totalWeight).toBe('75');
		expect(decoded.values.tireWidthFront).toBe('40');
		expect(decoded.tireWidthUnit).toBe('mm');
	});

	test('unsaved form edits do not change the card or its Share code', () => {
		const calc = baselineCalculator();
		calc.values.totalWeight = '99';
		calc.values.bikeType = 'hybrid';
		const data = buildResultCardData(calc)!;

		expect(data.inputRows).toContainEqual({ label: 'Total weight', value: '75 kg' });
		expect(data.inputRows).toContainEqual({
			label: 'Bicycle type',
			value: 'Gravel or endurance road (drop bar)'
		});
		const decoded = decodeShareCode(data.shareCode)!;
		expect(decoded.values.totalWeight).toBe('75');
		expect(decoded.values.bikeType).toBe('gravel');
	});

	test('a measured width setup uses the measured width row and Share code mode', () => {
		const calc = baselineCalculator();
		calc.setTireWidthMode('measured');
		calc.values.measuredWidthFront = '42.5';
		calc.calculate();
		const data = buildResultCardData(calc)!;

		expect(data.inputRows).toContainEqual({
			label: 'Rim internal width',
			value: 'Not used with measured tire width'
		});
		expect(data.inputRows).toContainEqual({
			label: 'Measured tire width',
			value: '42.5 mm'
		});
		const decoded = decodeShareCode(data.shareCode)!;
		expect(decoded.tireWidthMode).toBe('measured');
		expect(decoded.values.measuredWidthFront).toBe('42.5');
		expect(data.filename).toBe('tire-pressure-front-31-psi-rear-34-psi.png');
	});

	test('a hookless cap adds a limit row', () => {
		const calc = baselineCalculator();
		calc.values.totalWeight = '100';
		calc.values.tireWidthFront = '28';
		calc.values.tireWidthRear = '28';
		calc.values.surface = 'deep_holes';
		calc.values.priority = 'efficiency';
		calc.values.tubeType = 'tubeless_hookless';
		calc.calculate();
		const data = buildResultCardData(calc)!;

		expect(data.extraRows).toContainEqual({
			label: 'Hookless rim limit',
			value: '72.5 psi (5.0 bar)'
		});
	});

	test('draws the card on a canvas with a dynamic height', () => {
		const calc = baselineCalculator();
		const data = buildResultCardData(calc)!;
		const ctx = fakeContext();
		const canvas = document.createElement('canvas');
		vi.spyOn(canvas, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D);

		const drawn = drawResultCard(canvas, data);

		expect(drawn).toBe(true);
		expect(canvas.width).toBe(1080);
		expect(canvas.height).toBeGreaterThan(700);
		expect(ctx.fillText).toHaveBeenCalledWith(
			'Bicycle Tire Pressure Calculator',
			64,
			64
		);
		expect(ctx.fillRect).toHaveBeenCalled();
		expect(ctx.fillText.mock.calls.some((call) => String(call[0]).includes('33 psi'))).toBe(
			true
		);
	});

	test('reports false when the canvas context is not available', () => {
		const calc = baselineCalculator();
		const data = buildResultCardData(calc)!;
		const canvas = document.createElement('canvas');
		vi.spyOn(canvas, 'getContext').mockReturnValue(null);

		expect(drawResultCard(canvas, data)).toBe(false);
	});

	test('downloads a PNG with the result card filename', async () => {
		const calc = baselineCalculator();
		const ctx = fakeContext();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
			ctx as unknown as CanvasRenderingContext2D
		);
		const toBlob = vi.fn((callback: BlobCallback) => {
			callback(new Blob(['png'], { type: 'image/png' }));
		});
		Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
			value: toBlob,
			configurable: true
		});
		Object.defineProperty(URL, 'createObjectURL', {
			value: vi.fn(() => 'blob:test'),
			configurable: true
		});
		Object.defineProperty(URL, 'revokeObjectURL', {
			value: vi.fn(),
			configurable: true
		});
		const clicked: Array<{ download: string; href: string }> = [];
		vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
			this: HTMLAnchorElement
		) {
			clicked.push({ download: this.download, href: this.href });
		});

		const ok = await downloadResultCard(calc);

		expect(ok).toBe(true);
		expect(toBlob).toHaveBeenCalled();
		expect(clicked).toEqual([
			{
				download: 'tire-pressure-front-33-psi-rear-36-psi.png',
				href: 'blob:test'
			}
		]);
	});
});
