import { calculate } from '#lib/calculator/logic.js';
import type {
	BikeType,
	CalculatorInput,
	CalculatorResult,
	Conditions,
	Priority,
	Surface,
	TubeType
} from '#lib/calculator/logic.js';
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
	weightDisplayRule,
	widthDisplayRule
} from '#lib/calculator/fields.js';
import type { FieldLabel, TireWidthMode, TireWidthUnit } from '#lib/calculator/fields.js';
import {
	formatWeightFromKg,
	normalizePressureUnit,
	normalizeWeightUnit,
	parseWeightToKg,
	readPressureUnit,
	readWeightUnit,
	savePressureUnit,
	saveWeightUnit
} from '#lib/units.js';
import type { PressureUnit, WeightUnit } from '#lib/units.js';
import { decodeShareCode, encodeShareCode } from '#lib/share-code.js';
import type { SavedSetup, SetupInput } from '#lib/saved-setups.js';

export interface CalculatorOutput {
	params: CalculatorInput;
	result: CalculatorResult;
}

export interface ValidationResult {
	numbers: Record<string, number | null>;
	errors: Record<string, string>;
}

type SetupData = SetupInput & { legacyPriority?: boolean };

/**
 * Form state for the calculator. The class keeps the form, validation, the
 * result, and the Share code in one place.
 */
export class CalculatorState {
	values: Record<string, string> = $state({ ...EMPTY_VALUES });
	sameTireWidth: boolean = $state(true);
	tireWidthMode: TireWidthMode = $state('nominal');
	tireWidthUnit: TireWidthUnit = $state('mm');
	weightUnit: WeightUnit = $state('kg');
	pressureUnit: PressureUnit = $state('psi');
	errors: Record<string, string> = $state({});
	touched: Record<string, boolean> = $state({});
	missing: FieldLabel[] = $state([]);
	submitted: boolean = $state(false);
	showMissing: boolean = $state(false);
	output: CalculatorOutput | null = $state(null);
	sharedSetup: SavedSetup | null = $state(null);
	shareCodeError: string = $state('');
	migrationNotice: string = $state('');

	constructor() {
		this.weightUnit = readWeightUnit();
		this.pressureUnit = readPressureUnit();
	}

	isActiveWidthField(key: string): boolean {
		const frontKey = this.tireWidthMode === 'measured' ? 'measuredWidthFront' : 'tireWidthFront';
		const rearKey = this.tireWidthMode === 'measured' ? 'measuredWidthRear' : 'tireWidthRear';
		if (key === frontKey) return true;
		if (key === rearKey) return !this.sameTireWidth;
		return false;
	}

	get requiredFields(): FieldLabel[] {
		return requiredFieldsFor(
			this.tireWidthMode,
			this.tireWidthUnit,
			this.sameTireWidth,
			this.weightUnit
		);
	}

	/** Clear validation messages for the tire width inputs. */
	clearWidthErrors(): void {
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
	 */
	setTireWidthUnit(unit: string): void {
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
	 */
	setTireWidthMode(mode: string): void {
		const nextMode = normalizeTireWidthMode(mode);
		if (nextMode === this.tireWidthMode) return;

		this.tireWidthMode = nextMode;
		this.clearWidthErrors();
		this.sharedSetup = null;
		this.migrationNotice = '';
	}

	/**
	 * Switch the weight unit and convert the current Total weight value.
	 */
	setWeightUnit(unit: string): void {
		const nextUnit = normalizeWeightUnit(unit);
		if (nextUnit === this.weightUnit) return;

		const raw = String(this.values.totalWeight ?? '').trim();
		if (raw !== '') {
			const kg = parseWeightToKg(raw, this.weightUnit);
			if (kg !== null && Number.isFinite(kg)) {
				this.values.totalWeight = formatWeightFromKg(kg, nextUnit);
			}
		}

		this.weightUnit = nextUnit;
		saveWeightUnit(nextUnit);
		if (this.errors.totalWeight) {
			const nextErrors = { ...this.errors };
			delete nextErrors.totalWeight;
			this.errors = nextErrors;
		}
		if (this.touched.totalWeight) {
			const nextTouched = { ...this.touched };
			delete nextTouched.totalWeight;
			this.touched = nextTouched;
		}
		this.missing = [];
		this.sharedSetup = null;
		this.migrationNotice = '';
	}

	/**
	 * Switch the pressure display unit.
	 */
	setPressureUnit(unit: string): void {
		const nextUnit = normalizePressureUnit(unit);
		if (nextUnit === this.pressureUnit) return;
		this.pressureUnit = nextUnit;
		savePressureUnit(nextUnit);
	}

	/**
	 * Validate the numeric fields.
	 */
	validateNumbers(keys: string[] = Object.keys(NUMBER_RULES)): ValidationResult {
		const errors: Record<string, string> = {};
		const numbers: Record<string, number | null> = {};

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
			const isWeight = key === 'totalWeight';
			const parsed = isWeight
				? (parseWeightToKg(raw, this.weightUnit) ?? NaN)
				: isWidth
					? (parseTireWidthToMm(raw, this.tireWidthUnit) ?? NaN)
					: parseFloat(raw);

			if (isWidth) {
				if (!Number.isFinite(parsed) || parsed < rule.min || parsed > rule.max) {
					numbers[key] = null;
					const display = widthDisplayRule(key, this.tireWidthUnit);
					errors[key] =
						rule.label + ' must be between ' + display.min + ' and ' + display.max + '.';
					continue;
				}
			} else if (isWeight) {
				if (!Number.isFinite(parsed) || parsed < rule.min || parsed > rule.max) {
					numbers[key] = null;
					const display = weightDisplayRule(this.weightUnit);
					errors[key] =
						rule.label + ' must be between ' + display.min + ' and ' + display.max + '.';
					continue;
				}
			} else if (!Number.isFinite(parsed) || parsed < rule.min || parsed > rule.max) {
				numbers[key] = null;
				errors[key] = rule.label + ' must be between ' + rule.min + ' and ' + rule.max + '.';
				continue;
			}

			numbers[key] = parsed;
		}

		return { numbers, errors };
	}

	/**
	 * List the fields shown in one Guided mode step.
	 */
	guidedStepKeys(stepKey: string): string[] {
		return stepKey === 'tireWidth'
			? ['tireWidthFront', ...(this.sameTireWidth ? [] : ['tireWidthRear'])]
			: [stepKey];
	}

	/**
	 * Check whether the required fields in one Guided mode step have a value.
	 */
	isGuidedStepFilled(stepKey: string): boolean {
		return this.guidedStepKeys(stepKey).every(
			(key) => String(this.values[key] ?? '').trim() !== ''
		);
	}

	/**
	 * Validate only the fields in one Guided mode step.
	 */
	validateGuidedStep(stepKey: string): Record<string, string> {
		const keys = this.guidedStepKeys(stepKey);
		const numericKeys = keys.filter((key) => key in NUMBER_RULES);
		const errors: Record<string, string> =
			numericKeys.length > 0 ? { ...this.validateNumbers(numericKeys).errors } : {};
		const messages: Record<string, string> = {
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
	 */
	missingRequired(errors: Record<string, string>): FieldLabel[] {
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

	get canCalculate(): boolean {
		return !this.requiredFields.some(
			(item) => String(this.values[item.key] ?? '').trim() === ''
		);
	}

	get canSave(): boolean {
		if (!this.canCalculate) return false;
		return Object.keys(this.validateNumbers().errors).length === 0;
	}

	/**
	 * Check whether a field should show the invalid style.
	 */
	isInvalid(key: string, required: boolean): boolean {
		if (this.errors[key]) return true;
		if (!this.submitted || this.touched[key]) return false;
		return required && String(this.values[key] ?? '').trim() === '';
	}

	get firstInvalidKey(): string | null {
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
	 */
	onInput(key: string): void {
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
	 */
	calculate({ showMissing = true }: { showMissing?: boolean } = {}): void {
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

		const params: CalculatorInput = {
			totalWeight: numbers.totalWeight as number,
			bikeType: this.values.bikeType as BikeType,
			wheelSize: parseFloat(this.values.wheelSize),
			rimInternalWidth: numbers.rimInternalWidth,
			tireWidthFront: widthFront as number,
			tireWidthRear: widthRear as number,
			measuredWidthFront: measuredMode ? widthFront : null,
			measuredWidthRear: measuredMode ? widthRear : null,
			tubeType: this.values.tubeType as TubeType,
			surface: this.values.surface as Surface,
			conditions: this.values.conditions as Conditions,
			priority: this.values.priority as Priority
		};

		const result = calculate(params);

		this.output = { params, result };
	}

	/** Run the form submit path. */
	submit(): void {
		this.touched = {};
		this.submitted = true;
		this.calculate();
	}

	/**
	 * Reset the form to its first load state.
	 */
	clearAll({ showMissing = true }: { showMissing?: boolean } = {}): void {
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
	 */
	applySetup(setup: SetupData, { showMissing = true }: { showMissing?: boolean } = {}): void {
		let legacyPriority = setup.legacyPriority === true;
		const sourceValues: Record<string, unknown> =
			setup.values && typeof setup.values === 'object' ? setup.values : {};
		this.tireWidthUnit = normalizeTireWidthUnit(setup.tireWidthUnit);
		this.tireWidthMode =
			setup.tireWidthMode === 'nominal' || setup.tireWidthMode === 'measured'
				? setup.tireWidthMode
				: inferTireWidthMode(sourceValues);

		for (const key of ALL_KEYS) {
			const rawValue = sourceValues[key];
			let raw = typeof rawValue === 'string' ? rawValue : '';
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
			if (key === 'totalWeight') {
				const kg = parseWeightToKg(raw, 'kg');
				raw =
					kg === null || !Number.isFinite(kg) ? '' : formatWeightFromKg(kg, this.weightUnit);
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
	 */
	loadFromSearch(search: string): void {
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
	 */
	shareUrlForSetup(setup: SetupInput, origin: string, pathname: string): string | null {
		const code = encodeShareCode(setup);
		if (!code) return null;

		const baseUrl =
			origin && origin !== 'null'
				? origin + pathname
				: window.location.href.split('?')[0];
		return baseUrl + '?s=' + code;
	}

	setupValues(): Record<string, string> {
		const values: Record<string, string> = {};
		for (const key of ALL_KEYS) {
			let raw = String(this.values[key] ?? '').trim();
			if (key === 'totalWeight' && raw !== '') {
				const kg = parseWeightToKg(raw, this.weightUnit);
				if (kg !== null && Number.isFinite(kg)) {
					raw = formatWeightFromKg(kg, 'kg');
				}
			}
			values[key] = raw;
		}
		return values;
	}
}

export function createCalculatorState(): CalculatorState {
	return new CalculatorState();
}
