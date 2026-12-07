import { calculate, formatPressure, formatRange } from '#lib/calculator/logic.js';
import {
	ALL_KEYS,
	EMPTY_VALUES,
	FIELD_ORDER,
	NUMBER_RULES,
	REQUIRED_FIELDS,
	sanitizeValue
} from '#lib/calculator/fields.js';

/**
 * Form state for the calculator. The class keeps the form, validation, the
 * result, and the share link in one place.
 */
export class CalculatorState {
	values = $state({ ...EMPTY_VALUES });
	sameTireWidth = $state(true);
	errors = $state({});
	touched = $state({});
	missing = $state([]);
	submitted = $state(false);
	showMissing = $state(false);
	output = $state(null);
	copyText = $state('');
	toolbarStatus = $state('');

	/**
	 * Validate the four numeric fields.
	 * @returns {{ numbers: Record<string, number | null>, errors: Record<string, string> }}
	 */
	validateNumbers() {
		const errors = {};
		const numbers = {};

		for (const key of Object.keys(NUMBER_RULES)) {
			if (key === 'tireWidthRear' && this.sameTireWidth) {
				numbers[key] = null;
				continue;
			}

			const raw = String(this.values[key] ?? '').trim();
			if (raw === '') {
				numbers[key] = null;
				continue;
			}

			const rule = NUMBER_RULES[key];
			const parsed = parseFloat(raw);
			if (!Number.isFinite(parsed) || parsed < rule.min || parsed > rule.max) {
				numbers[key] = null;
				errors[key] = rule.label + ' must be between ' + rule.min + ' and ' + rule.max + '.';
				continue;
			}
			numbers[key] = parsed;
		}

		return { numbers, errors };
	}

	/**
	 * List the required fields that are still blank.
	 * @param {Record<string, string>} errors
	 * @returns {Array<{ key: string, label: string }>}
	 */
	missingRequired(errors) {
		return REQUIRED_FIELDS.filter((item) => {
			if (this.sameTireWidth && item.key === 'tireWidthRear') return false;
			if (errors[item.key]) return false;
			return String(this.values[item.key] ?? '').trim() === '';
		}).map((item) => ({
			key: item.key,
			label:
				this.sameTireWidth && item.key === 'tireWidthFront' ? 'Tire width (mm)' : item.label
		}));
	}

	/** @returns {boolean} */
	get canCalculate() {
		return !REQUIRED_FIELDS.some((item) => {
			if (this.sameTireWidth && item.key === 'tireWidthRear') return false;
			return String(this.values[item.key] ?? '').trim() === '';
		});
	}

	/** @returns {boolean} */
	get canSave() {
		if (!this.canCalculate) return false;
		return Object.keys(this.validateNumbers().errors).length === 0;
	}

	/**
	 * Check whether a field should show the invalid style.
	 * @param {string} key
	 * @param {boolean} required
	 * @returns {boolean}
	 */
	isInvalid(key, required) {
		if (this.errors[key]) return true;
		if (!this.submitted || this.touched[key]) return false;
		return required && String(this.values[key] ?? '').trim() === '';
	}

	/** @returns {string | null} */
	get firstInvalidKey() {
		for (const key of FIELD_ORDER) {
			if (this.sameTireWidth && key === 'tireWidthRear') continue;
			const required = REQUIRED_FIELDS.some((item) => item.key === key);
			if (this.isInvalid(key, required)) return key;
		}
		return null;
	}

	/**
	 * Clear the error for one field after the rider edits it.
	 * @param {string} key
	 */
	onInput(key) {
		if (!(key in this.values)) return;
		this.touched[key] = true;
		if (this.errors[key]) {
			const next = { ...this.errors };
			delete next[key];
			this.errors = next;
		}
	}

	/**
	 * Run the validation and update the result.
	 * @param {{ showMissing?: boolean }} [options]
	 * @returns {void}
	 */
	calculate({ showMissing = true } = {}) {
		const { numbers, errors } = this.validateNumbers();
		const missing = this.missingRequired(errors);

		this.errors = errors;
		this.missing = missing;
		this.showMissing = showMissing;

		if (missing.length > 0 || Object.keys(errors).length > 0) {
			this.output = null;
			this.copyText = '';
			return;
		}

		const params = {
			totalWeight: numbers.totalWeight,
			bikeType: this.values.bikeType,
			wheelSize: parseFloat(this.values.wheelSize),
			rimInternalWidth: numbers.rimInternalWidth,
			tireWidthFront: numbers.tireWidthFront,
			tireWidthRear: this.sameTireWidth ? numbers.tireWidthFront : numbers.tireWidthRear,
			tubeType: this.values.tubeType,
			surface: this.values.surface,
			priority: this.values.priority
		};

		const result = calculate(params);

		this.output = { params, result };
		this.copyText =
			'Front recommended pressure: ' +
			formatPressure(result.targetFront) +
			' (Range: ' +
			formatRange(result.rangeFrontLow, result.rangeFrontHigh) +
			', Minimum safe pressure: ' +
			formatPressure(result.floorFront) +
			')\n' +
			'Rear recommended pressure: ' +
			formatPressure(result.targetRear) +
			' (Range: ' +
			formatRange(result.rangeRearLow, result.rangeRearHigh) +
			', Minimum safe pressure: ' +
			formatPressure(result.floorRear) +
			')';
	}

	/** Run the form submit path. */
	submit() {
		this.touched = {};
		this.submitted = true;
		this.calculate();
	}

	/**
	 * Show a short status message above the result buttons.
	 * @param {string} message
	 */
	showToolbarStatus(message) {
		this.toolbarStatus = message;
		window.setTimeout(() => {
			if (this.toolbarStatus === message) this.toolbarStatus = '';
		}, 2500);
	}

	/** Reset the form to its first load state. */
	clearAll() {
		this.values = { ...EMPTY_VALUES };
		this.sameTireWidth = true;
		this.errors = {};
		this.touched = {};
		this.submitted = false;
		this.output = null;
		this.copyText = '';
		this.missing = [];
		this.toolbarStatus = '';
		this.calculate();
	}

	/**
	 * Apply a saved preset and recalculate at once.
	 * @param {{ name: string, values: Record<string, string>, sameTireWidth: boolean }} preset
	 */
	applyPreset(preset) {
		for (const key of ALL_KEYS) {
			if (typeof preset.values[key] === 'string') {
				this.values[key] = sanitizeValue(key, preset.values[key]);
			}
		}
		this.sameTireWidth = preset.sameTireWidth === true;
		this.submitted = false;
		this.touched = {};
		this.errors = {};
		this.calculate();
	}

	/**
	 * Fill the form from a share link query string. A share link that already
	 * holds a complete setup shows its result at once.
	 * @param {string} search
	 */
	loadFromQuery(search) {
		if (!search) return;
		const params = new URLSearchParams(search);

		for (const key of ALL_KEYS) {
			if (params.has(key)) {
				this.values[key] = sanitizeValue(key, params.get(key) ?? '');
			}
		}

		if (
			params.get('sameTireWidth') === '0' ||
			(params.has('tireWidthRear') &&
				params.get('tireWidthRear') !== params.get('tireWidthFront'))
		) {
			this.sameTireWidth = false;
		}

		if (!this.canCalculate) return;
		if (Object.keys(this.validateNumbers().errors).length > 0) return;

		this.calculate({ showMissing: false });
	}

	/**
	 * Build the share link for the current inputs.
	 * @param {string} origin
	 * @param {string} pathname
	 * @returns {string}
	 */
	shareUrl(origin, pathname) {
		const params = new URLSearchParams();

		for (const key of ALL_KEYS) {
			if (key === 'tireWidthRear' && this.sameTireWidth) continue;
			const value = String(this.values[key] ?? '').trim();
			if (value !== '') params.set(key, value);
		}
		if (!this.sameTireWidth) params.set('sameTireWidth', '0');

		const baseUrl =
			origin && origin !== 'null'
				? origin + pathname
				: window.location.href.split('?')[0];
		return baseUrl + '?' + params.toString();
	}

	/** @returns {Record<string, string>} */
	presetValues() {
		const values = {};
		for (const key of ALL_KEYS) {
			values[key] = String(this.values[key] ?? '').trim();
		}
		return values;
	}
}

/** @returns {CalculatorState} */
export function createCalculatorState() {
	return new CalculatorState();
}
