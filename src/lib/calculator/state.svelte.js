import { calculate } from '#lib/calculator/logic.js';
import {
	ALL_KEYS,
	EMPTY_VALUES,
	FIELD_ORDER,
	NUMBER_RULES,
	REQUIRED_FIELDS,
	normalizeNumberInput,
	sanitizeValue
} from '#lib/calculator/fields.js';
import { decodeShareCode, encodeShareCode } from '#lib/share-code.js';

/**
 * Form state for the calculator. The class keeps the form, validation, the
 * result, and the Share code in one place.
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
	sharedSetup = $state(null);
	shareCodeError = $state('');

	/**
	 * Validate the four numeric fields.
	 * @returns {{ numbers: Record<string, number | null>, errors: Record<string, { key: string, field: string, min: number, max: number }> }}
	 */
	validateNumbers() {
		const errors = {};
		const numbers = {};

		for (const key of Object.keys(NUMBER_RULES)) {
			if (key === 'tireWidthRear' && this.sameTireWidth) {
				numbers[key] = null;
				continue;
			}

			const raw = normalizeNumberInput(this.values[key]);
			if (raw === '') {
				numbers[key] = null;
				continue;
			}

			const rule = NUMBER_RULES[key];
			const parsed = Number(raw);
			if (!Number.isFinite(parsed) || parsed < rule.min || parsed > rule.max) {
				numbers[key] = null;
				errors[key] = { key: 'between', field: key, min: rule.min, max: rule.max };
				continue;
			}
			numbers[key] = parsed;
		}

		return { numbers, errors };
	}

	/**
	 * List the required fields that are still blank.
	 * @param {Record<string, { key: string }>} errors
	 * @returns {Array<{ key: string, combinedWidth?: boolean }>}
	 */
	missingRequired(errors) {
		return REQUIRED_FIELDS.filter((item) => {
			if (this.sameTireWidth && item.key === 'tireWidthRear') return false;
			if (errors[item.key]) return false;
			return String(this.values[item.key] ?? '').trim() === '';
		}).map((item) => ({
			key: item.key,
			combinedWidth: this.sameTireWidth && item.key === 'tireWidthFront'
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
		this.sharedSetup = null;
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
	}

	/** Run the form submit path. */
	submit() {
		this.touched = {};
		this.submitted = true;
		this.calculate();
	}

	/** Reset the form to its first load state. */
	clearAll() {
		this.values = { ...EMPTY_VALUES };
		this.sameTireWidth = true;
		this.errors = {};
		this.touched = {};
		this.submitted = false;
		this.output = null;
		this.missing = [];
		this.sharedSetup = null;
		this.shareCodeError = '';
		this.calculate();
	}

	/**
	 * Apply a saved setup and recalculate at once.
	 * @param {{ name: string, values: Record<string, string>, sameTireWidth: boolean }} setup
	 * @param {{ showMissing?: boolean }} [options]
	 */
	applySetup(setup, { showMissing = true } = {}) {
		for (const key of ALL_KEYS) {
			if (typeof setup.values[key] === 'string') {
				this.values[key] = sanitizeValue(key, setup.values[key]);
			}
		}
		this.sameTireWidth = setup.sameTireWidth === true;
		this.submitted = false;
		this.touched = {};
		this.errors = {};
		this.calculate({ showMissing });
	}

	/**
	 * Fill the form from a Share link. Only the `s` parameter is read.
	 * @param {string} search
	 */
	loadFromSearch(search) {
		this.shareCodeError = '';
		this.sharedSetup = null;
		if (!search) return;

		const code = new URLSearchParams(search).get('s');
		if (!code) return;

		const setup = decodeShareCode(code);
		if (!setup) {
			this.shareCodeError = 'invalidShareCode';
			return;
		}

		this.sharedSetup = setup;
		this.applySetup(setup, { showMissing: false });
	}

	/**
	 * Build the Share link for one setup.
	 * @param {{ name: string, values: Record<string, string>, sameTireWidth: boolean }} setup
	 * @param {string} origin
	 * @param {string} pathname
	 * @param {'en' | 'id'} [locale]
	 * @returns {string | null}
	 */
	shareUrlForSetup(setup, origin, pathname, locale) {
		const code = encodeShareCode(setup);
		if (!code) return null;

		const baseUrl =
			origin && origin !== 'null'
				? origin + pathname
				: window.location.href.split('?')[0];
		const params = new URLSearchParams({ s: code });
		if (locale) params.set('lang', locale);
		return baseUrl + '?' + params.toString();
	}

	/** @returns {Record<string, string>} */
	setupValues() {
		const values = {};
		for (const key of ALL_KEYS) {
			values[key] =
				key in NUMBER_RULES
					? normalizeNumberInput(this.values[key])
					: String(this.values[key] ?? '').trim();
		}
		return values;
	}
}

/** @returns {CalculatorState} */
export function createCalculatorState() {
	return new CalculatorState();
}
