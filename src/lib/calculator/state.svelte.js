import { calculate } from '#lib/calculator/logic.js';
import {
	ALL_KEYS,
	EMPTY_VALUES,
	FIELD_ORDER,
	NUMBER_RULES,
	TIRE_WIDTH_KEYS,
	formatTireWidthFromMm,
	inferTireWidthMode,
	isTireWidthKey,
	normalizeTireWidthMode,
	normalizeTireWidthUnit,
	parseTireWidthToMm,
	requiredFieldsFor,
	sanitizeValue,
	widthDisplayRule
} from '#lib/calculator/fields.js';
import { decodeShareCode, encodeShareCode } from '#lib/share-code.js';

/**
 * Form state for the calculator. The class keeps the form, validation, the
 * result, and the Share code in one place.
 */
export class CalculatorState {
	values = $state({ ...EMPTY_VALUES });
	sameTireWidth = $state(true);
	tireWidthMode = $state('nominal');
	tireWidthUnit = $state('mm');
	errors = $state({});
	touched = $state({});
	missing = $state([]);
	submitted = $state(false);
	showMissing = $state(false);
	output = $state(null);
	sharedSetup = $state(null);
	shareCodeError = $state('');
	migrationNotice = $state('');

	/**
	 * @param {string} key
	 * @returns {boolean}
	 */
	isActiveWidthField(key) {
		const frontKey = this.tireWidthMode === 'measured' ? 'measuredWidthFront' : 'tireWidthFront';
		const rearKey = this.tireWidthMode === 'measured' ? 'measuredWidthRear' : 'tireWidthRear';
		if (key === frontKey) return true;
		if (key === rearKey) return !this.sameTireWidth;
		return false;
	}

	/** @returns {Array<{ key: string, label: string }>} */
	get requiredFields() {
		return requiredFieldsFor(this.tireWidthMode, this.tireWidthUnit, this.sameTireWidth);
	}

	/** Clear validation messages for the tire width inputs. */
	clearWidthErrors() {
		const nextErrors = { ...this.errors };
		const nextTouched = { ...this.touched };
		for (const key of TIRE_WIDTH_KEYS) {
			delete nextErrors[key];
			delete nextTouched[key];
		}
		this.errors = nextErrors;
		this.touched = nextTouched;
		this.missing = [];
	}

	/**
	 * Switch the tire width unit and convert the current width values.
	 * @param {string} unit
	 */
	setTireWidthUnit(unit) {
		const nextUnit = normalizeTireWidthUnit(unit);
		if (nextUnit === this.tireWidthUnit) return;

		const previousUnit = this.tireWidthUnit;
		for (const key of TIRE_WIDTH_KEYS) {
			const raw = String(this.values[key] ?? '').trim();
			if (raw === '') continue;
			const mm = parseTireWidthToMm(raw, previousUnit);
			if (mm === null || !Number.isFinite(mm)) continue;
			this.values[key] = formatTireWidthFromMm(mm, nextUnit);
		}

		this.tireWidthUnit = nextUnit;
		this.clearWidthErrors();
		this.sharedSetup = null;
		this.migrationNotice = '';
	}

	/**
	 * Switch between nominal and measured tire width inputs.
	 * @param {string} mode
	 */
	setTireWidthMode(mode) {
		const nextMode = normalizeTireWidthMode(mode);
		if (nextMode === this.tireWidthMode) return;

		this.tireWidthMode = nextMode;
		this.clearWidthErrors();
		this.sharedSetup = null;
		this.migrationNotice = '';
	}

	/**
	 * Validate the numeric fields.
	 * @param {string[]} [keys]
	 * @returns {{ numbers: Record<string, number | null>, errors: Record<string, string> }}
	 */
	validateNumbers(keys = Object.keys(NUMBER_RULES)) {
		const errors = {};
		const numbers = {};

		for (const key of keys) {
			if (isTireWidthKey(key) && !this.isActiveWidthField(key)) {
				numbers[key] = null;
				continue;
			}

			const raw = String(this.values[key] ?? '').trim();
			if (raw === '') {
				numbers[key] = null;
				continue;
			}

			const rule = NUMBER_RULES[key];
			const isWidth = isTireWidthKey(key);
			const parsed = isWidth
				? parseTireWidthToMm(raw, this.tireWidthUnit)
				: parseFloat(raw);

			if (isWidth) {
				if (!Number.isFinite(parsed) || parsed < rule.min || parsed > rule.max) {
					numbers[key] = null;
					const display = widthDisplayRule(key, this.tireWidthUnit);
					errors[key] =
						rule.label + ' must be between ' + display.min + ' and ' + display.max + '.';
					continue;
				}
			} else if (!Number.isFinite(parsed) || parsed < rule.min || parsed > rule.max) {
				numbers[key] = null;
				errors[key] = rule.label + ' must be between ' + rule.min + ' and ' + rule.max + '.';
				continue;
			}

			numbers[key] = /** @type {number} */ (parsed);
		}

		return { numbers, errors };
	}

	/**
	 * List the fields shown in one Guided mode step.
	 * @param {string} stepKey
	 * @returns {string[]}
	 */
	guidedStepKeys(stepKey) {
		return stepKey === 'tireWidth'
			? ['tireWidthFront', ...(this.sameTireWidth ? [] : ['tireWidthRear'])]
			: [stepKey];
	}

	/**
	 * Check whether the required fields in one Guided mode step have a value.
	 * @param {string} stepKey
	 * @returns {boolean}
	 */
	isGuidedStepFilled(stepKey) {
		return this.guidedStepKeys(stepKey).every(
			(key) => String(this.values[key] ?? '').trim() !== ''
		);
	}

	/**
	 * Validate only the fields in one Guided mode step.
	 * @param {string} stepKey
	 * @returns {Record<string, string>}
	 */
	validateGuidedStep(stepKey) {
		const keys = this.guidedStepKeys(stepKey);
		const numericKeys = keys.filter((key) => key in NUMBER_RULES);
		const errors =
			numericKeys.length > 0 ? { ...this.validateNumbers(numericKeys).errors } : {};
		const messages = {
			totalWeight: 'Enter total weight.',
			rimInternalWidth: 'Enter rim internal width.',
			tireWidthFront: 'Enter tire width.',
			tireWidthRear: 'Enter rear tire width.',
			bikeType: 'Choose a bicycle type.',
			wheelSize: 'Choose a wheel size.',
			tubeType: 'Choose a tube system.',
			surface: 'Choose a surface.',
			conditions: 'Choose the conditions.',
			priority: 'Choose a priority.'
		};

		for (const key of keys) {
			if (errors[key]) continue;
			if (String(this.values[key] ?? '').trim() === '') {
				errors[key] = messages[key] ?? 'Choose an answer.';
			}
		}

		return errors;
	}

	/**
	 * List the required fields that are still blank.
	 * @param {Record<string, string>} errors
	 * @returns {Array<{ key: string, label: string }>}
	 */
	missingRequired(errors) {
		return this.requiredFields
			.filter((item) => {
				if (errors[item.key]) return false;
				return String(this.values[item.key] ?? '').trim() === '';
			})
			.map((item) => ({
				key: item.key,
				label: item.label
			}));
	}

	/** @returns {boolean} */
	get canCalculate() {
		return !this.requiredFields.some(
			(item) => String(this.values[item.key] ?? '').trim() === ''
		);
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
		const requiredKeys = new Set(this.requiredFields.map((item) => item.key));
		for (const key of FIELD_ORDER) {
			if (isTireWidthKey(key) && !this.isActiveWidthField(key)) continue;
			const required = requiredKeys.has(key);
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
		this.migrationNotice = '';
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

		const measuredMode = this.tireWidthMode === 'measured';
		const widthFront = measuredMode ? numbers.measuredWidthFront : numbers.tireWidthFront;
		const widthRear = this.sameTireWidth
			? widthFront
			: measuredMode
				? numbers.measuredWidthRear
				: numbers.tireWidthRear;

		const params = {
			totalWeight: numbers.totalWeight,
			bikeType: this.values.bikeType,
			wheelSize: parseFloat(this.values.wheelSize),
			rimInternalWidth: numbers.rimInternalWidth,
			tireWidthFront: widthFront,
			tireWidthRear: widthRear,
			measuredWidthFront: measuredMode ? widthFront : null,
			measuredWidthRear: measuredMode ? widthRear : null,
			tubeType: this.values.tubeType,
			surface: this.values.surface,
			conditions: this.values.conditions,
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

	/**
	 * Reset the form to its first load state.
	 * @param {{ showMissing?: boolean }} [options]
	 */
	clearAll({ showMissing = true } = {}) {
		this.values = { ...EMPTY_VALUES };
		this.sameTireWidth = true;
		this.tireWidthMode = 'nominal';
		this.tireWidthUnit = 'mm';
		this.errors = {};
		this.touched = {};
		this.submitted = false;
		this.output = null;
		this.missing = [];
		this.sharedSetup = null;
		this.shareCodeError = '';
		this.migrationNotice = '';
		this.calculate({ showMissing });
	}

	/**
	 * Apply a saved setup and recalculate at once.
	 * @param {{
	 * 	name: string,
	 * 	values: Record<string, string>,
	 * 	sameTireWidth: boolean,
	 * 	tireWidthMode?: 'nominal' | 'measured',
	 * 	tireWidthUnit?: 'mm' | 'in',
	 * 	legacyPriority?: boolean
	 * }} setup
	 * @param {{ showMissing?: boolean }} [options]
	 */
	applySetup(setup, { showMissing = true } = {}) {
		let legacyPriority = setup.legacyPriority === true;
		const sourceValues =
			setup.values && typeof setup.values === 'object' ? setup.values : {};
		this.tireWidthUnit = normalizeTireWidthUnit(setup.tireWidthUnit);
		this.tireWidthMode =
			setup.tireWidthMode === 'nominal' || setup.tireWidthMode === 'measured'
				? setup.tireWidthMode
				: inferTireWidthMode(sourceValues);

		for (const key of ALL_KEYS) {
			let raw = typeof sourceValues[key] === 'string' ? sourceValues[key] : '';
			if (key === 'tubeType' && (raw === 'tpu_gravel' || raw === 'tpu_light')) {
				raw = 'tpu';
			}
			if (key === 'priority' && raw === 'protection') {
				raw = 'balanced';
				legacyPriority = true;
			}
			if (key === 'conditions' && raw.trim() === '') {
				raw = 'mixed';
			}
			this.values[key] = sanitizeValue(key, raw);
		}
		this.sameTireWidth = setup.sameTireWidth === true;
		this.submitted = false;
		this.touched = {};
		this.errors = {};
		this.migrationNotice = legacyPriority
			? 'The protection priority is no longer available. Balanced priority is used.'
			: '';
		this.calculate({ showMissing });
	}

	/**
	 * Fill the form from a Share link. Only the `s` parameter is read.
	 * @param {string} search
	 */
	loadFromSearch(search) {
		this.shareCodeError = '';
		this.sharedSetup = null;
		this.migrationNotice = '';
		if (!search) return;

		const code = new URLSearchParams(search).get('s');
		if (!code) return;

		const setup = decodeShareCode(code);
		if (!setup) {
			this.shareCodeError = 'This Share code is not valid. Check that you copied all of it.';
			return;
		}

		this.sharedSetup = setup;
		this.applySetup(setup, { showMissing: false });
	}

	/**
	 * Build the Share link for one setup.
	 * @param {{
	 * 	name: string,
	 * 	values: Record<string, string>,
	 * 	sameTireWidth: boolean,
	 * 	tireWidthMode?: 'nominal' | 'measured',
	 * 	tireWidthUnit?: 'mm' | 'in'
	 * }} setup
	 * @param {string} origin
	 * @param {string} pathname
	 * @returns {string | null}
	 */
	shareUrlForSetup(setup, origin, pathname) {
		const code = encodeShareCode(setup);
		if (!code) return null;

		const baseUrl =
			origin && origin !== 'null'
				? origin + pathname
				: window.location.href.split('?')[0];
		return baseUrl + '?s=' + code;
	}

	/** @returns {Record<string, string>} */
	setupValues() {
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
