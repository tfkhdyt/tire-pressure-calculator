import {
	BIKE_TYPES,
	WHEEL_SIZES,
	formatTireWidthFromMm
} from '#lib/calculator/fields.js';
import {
	CONDITION_NAMES,
	PRIORITY_NAMES,
	SURFACE_NAMES,
	TUBE_NAMES
} from '#lib/calculator/labels.js';
import {
	formatPressure,
	formatPressureLimit,
	formatRange,
	formatSecondaryPressure,
	formatWeight
} from '#lib/calculator/logic.js';
import type { CalculatorState } from '#lib/calculator/state.svelte.js';
import { encodeShareCode } from '#lib/share-code.js';
import type { SetupInput } from '#lib/saved-setups.js';
import { formatWeightFromKg } from '#lib/units.js';

export interface ResultCardRow {
	label: string;
	value: string;
}

export interface ResultCardData {
	title: string;
	subtitle: string;
	inputRows: ResultCardRow[];
	frontRows: ResultCardRow[];
	rearRows: ResultCardRow[];
	extraRows: ResultCardRow[];
	shareCode: string;
	shareLink: string;
	safetyNote: string;
	filename: string;
}

const CARD_WIDTH = 1080;
const PADDING = 64;
const FONT_FAMILY = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const MONO_FAMILY = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const COLORS = {
	background: '#ffffff',
	text: '#1b241d',
	muted: '#526055',
	accent: '#155135',
	border: '#c8d2ca'
};

interface DrawItem {
	text: string;
	x: number;
	y: number;
	font: string;
	color: string;
}

interface CardLayout {
	items: DrawItem[];
	rules: number[];
	height: number;
}

function widthNote(source: string): string {
	return source === 'measured'
		? ' (measured)'
		: source === 'estimated'
			? ' (estimated from tire width)'
			: '';
}

function labelFor(options: Array<{ value: string; label: string }>, value: string): string {
	return options.find((option) => option.value === value)?.label ?? value;
}

/**
 * Build a Share code setup that matches the calculated output, not unsaved form edits.
 */
export function setupFromOutput(calc: CalculatorState): SetupInput | null {
	if (!calc.output) return null;
	const { params } = calc.output;
	const measuredMode = params.measuredWidthFront !== null;
	const frontWidth = measuredMode
		? (params.measuredWidthFront ?? params.tireWidthFront)
		: params.tireWidthFront;
	const rearWidth = measuredMode
		? (params.measuredWidthRear ?? params.tireWidthRear)
		: params.tireWidthRear;
	const sameTireWidth = frontWidth === rearWidth;

	const values: Record<string, string> = {
		totalWeight: formatWeightFromKg(params.totalWeight, 'kg'),
		bikeType: params.bikeType,
		wheelSize: String(params.wheelSize),
		rimInternalWidth:
			params.rimInternalWidth === null ? '' : String(params.rimInternalWidth),
		tireWidthFront: measuredMode ? '' : formatTireWidthFromMm(params.tireWidthFront, 'mm'),
		measuredWidthFront: measuredMode ? formatTireWidthFromMm(frontWidth, 'mm') : '',
		tireWidthRear:
			measuredMode || sameTireWidth ? '' : formatTireWidthFromMm(params.tireWidthRear, 'mm'),
		measuredWidthRear:
			measuredMode && !sameTireWidth ? formatTireWidthFromMm(rearWidth, 'mm') : '',
		tubeType: params.tubeType,
		surface: params.surface,
		conditions: params.conditions,
		priority: params.priority
	};

	return {
		name: calc.sharedSetup?.name ?? 'Current setup',
		values,
		sameTireWidth,
		tireWidthMode: measuredMode ? 'measured' : 'nominal',
		tireWidthUnit: 'mm'
	};
}

/**
 * Build the text content for the PNG result card.
 */
export function buildResultCardData(calc: CalculatorState): ResultCardData | null {
	if (!calc.output) return null;
	const { params, result } = calc.output;
	const pressureUnit = calc.pressureUnit;
	const weightUnit = calc.weightUnit;
	const tireUnit = calc.tireWidthUnit;
	const measuredMode = params.measuredWidthFront !== null;
	const frontWidth = measuredMode
		? (params.measuredWidthFront ?? params.tireWidthFront)
		: params.tireWidthFront;
	const rearWidth = measuredMode
		? (params.measuredWidthRear ?? params.tireWidthRear)
		: params.tireWidthRear;
	const sameTireWidth = frontWidth === rearWidth;
	const frontWidthText = formatTireWidthFromMm(frontWidth, tireUnit) + ' ' + tireUnit;
	const rearWidthText = formatTireWidthFromMm(rearWidth, tireUnit) + ' ' + tireUnit;

	const frontText = formatPressure(result.targetFront, pressureUnit);
	const rearText = formatPressure(result.targetRear, pressureUnit);
	const frontSecondary = formatSecondaryPressure(result.targetFront, pressureUnit);
	const rearSecondary = formatSecondaryPressure(result.targetRear, pressureUnit);
	const frontFloorText = formatPressure(result.floorFront, pressureUnit);
	const rearFloorText = formatPressure(result.floorRear, pressureUnit);
	const frontFloorSecondary = formatSecondaryPressure(result.floorFront, pressureUnit);
	const rearFloorSecondary = formatSecondaryPressure(result.floorRear, pressureUnit);

	const setup = setupFromOutput(calc);
	const shareCode = setup ? (encodeShareCode(setup) ?? '') : '';
	const shareLink =
		setup && shareCode
			? (calc.shareUrlForSetup(
					setup,
					typeof window !== 'undefined' ? window.location.origin : '',
					typeof window !== 'undefined' ? window.location.pathname : ''
				) ?? '')
			: '';

	const inputRows: ResultCardRow[] = [
		{
			label: 'Total weight',
			value: formatWeightFromKg(params.totalWeight, weightUnit) + ' ' + weightUnit
		},
		{
			label: 'Bicycle type',
			value: labelFor(BIKE_TYPES, params.bikeType)
		},
		{
			label: 'Wheel size',
			value: labelFor(WHEEL_SIZES, String(params.wheelSize))
		},
		{
			label: 'Rim internal width',
			value: measuredMode
				? 'Not used with measured tire width'
				: params.rimInternalWidth === null
					? 'Estimated from tire width'
					: params.rimInternalWidth + ' mm'
		},
		{
			label: measuredMode ? 'Measured tire width' : 'Tire width',
			value: sameTireWidth
				? frontWidthText
				: 'Front ' + frontWidthText + ' / Rear ' + rearWidthText
		},
		{
			label: 'Tube system',
			value: TUBE_NAMES[params.tubeType] ?? params.tubeType
		},
		{
			label: 'Surface',
			value: SURFACE_NAMES[params.surface] ?? params.surface
		},
		{
			label: 'Conditions',
			value: CONDITION_NAMES[params.conditions] ?? params.conditions
		},
		{
			label: 'Priority',
			value: PRIORITY_NAMES[params.priority] ?? params.priority
		}
	];

	const frontRows: ResultCardRow[] = [
		{
			label: 'Recommended pressure',
			value: frontText + ' (' + frontSecondary + ')'
		},
		{
			label: 'Range',
			value: formatRange(result.rangeFrontLow, result.rangeFrontHigh, pressureUnit)
		},
		{
			label: 'Minimum safe pressure',
			value: frontFloorText + ' (' + frontFloorSecondary + ')'
		}
	];

	const rearRows: ResultCardRow[] = [
		{
			label: 'Recommended pressure',
			value: rearText + ' (' + rearSecondary + ')'
		},
		{
			label: 'Range',
			value: formatRange(result.rangeRearLow, result.rangeRearHigh, pressureUnit)
		},
		{
			label: 'Minimum safe pressure',
			value: rearFloorText + ' (' + rearFloorSecondary + ')'
		}
	];

	const extraRows: ResultCardRow[] = [
		{
			label: 'Wheel load',
			value:
				'Front ' +
				formatWeight(result.frontLoad, weightUnit) +
				' / Rear ' +
				formatWeight(result.rearLoad, weightUnit)
		},
		{
			label: 'Effective tire width',
			value:
				'Front ' +
				result.effWidthFront +
				' mm' +
				widthNote(result.widthSourceFront) +
				' / Rear ' +
				result.effWidthRear +
				' mm' +
				widthNote(result.widthSourceRear)
		}
	];

	if (result.hooklessCapped) {
		extraRows.push({
			label: 'Hookless rim limit',
			value: formatPressureLimit(72.5, pressureUnit)
		});
	}

	const slug = (text: string) =>
		text
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '');

	return {
		title: 'Bicycle Tire Pressure Calculator',
		subtitle: 'tire-pressure.hidayat.dev',
		inputRows,
		frontRows,
		rearRows,
		extraRows,
		shareCode,
		shareLink,
		safetyNote:
			'This estimate is a starting pressure. Check the limit printed on the tire and the limit set by the rim maker. If the two limits differ, follow the lower value.',
		filename:
			'tire-pressure-front-' +
			slug(frontText) +
			'-rear-' +
			slug(rearText) +
			'.png'
	};
}

function wrapText(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number
): string[] {
	const output: string[] = [];
	const paragraphs = String(text ?? '').split('\n');

	for (const paragraph of paragraphs) {
		const words = paragraph.split(/\s+/).filter(Boolean);
		if (words.length === 0) {
			output.push('');
			continue;
		}

		let line = '';
		const appendWord = (word: string) => {
			const candidate = line ? line + ' ' + word : word;
			if (ctx.measureText(candidate).width <= maxWidth) {
				line = candidate;
				return;
			}
			if (line) {
				output.push(line);
				line = '';
			}
			if (ctx.measureText(word).width <= maxWidth) {
				line = word;
				return;
			}
			let part = '';
			for (const char of word) {
				if (part && ctx.measureText(part + char).width > maxWidth) {
					output.push(part);
					part = char;
				} else {
					part += char;
				}
			}
			line = part;
		};

		for (const word of words) appendWord(word);
		if (line) output.push(line);
	}

	return output;
}

function buildLayout(ctx: CanvasRenderingContext2D, data: ResultCardData): CardLayout {
	const items: DrawItem[] = [];
	const rules: number[] = [];
	const maxWidth = CARD_WIDTH - PADDING * 2;
	let y = PADDING;

	const add = (
		text: string,
		options: {
			font: string;
			color: string;
			lineHeight: number;
			gapBefore?: number;
			gapAfter?: number;
		}
	): void => {
		y += options.gapBefore ?? 0;
		ctx.font = options.font;
		const lines = wrapText(ctx, text, maxWidth);
		for (const line of lines) {
			items.push({
				text: line,
				x: PADDING,
				y,
				font: options.font,
				color: options.color
			});
			y += options.lineHeight;
		}
		y += options.gapAfter ?? 0;
	};

	const addRule = (gapBefore = 18, gapAfter = 18): void => {
		y += gapBefore;
		rules.push(y);
		y += gapAfter;
	};

	add(data.title, {
		font: '700 44px ' + FONT_FAMILY,
		color: COLORS.accent,
		lineHeight: 54
	});
	add(data.subtitle, {
		font: '400 24px ' + FONT_FAMILY,
		color: COLORS.muted,
		lineHeight: 34
	});
	addRule(18, 20);

	add('Setup', {
		font: '700 30px ' + FONT_FAMILY,
		color: COLORS.accent,
		lineHeight: 40,
		gapAfter: 6
	});
	for (const row of data.inputRows) {
		add(row.label + ': ' + row.value, {
			font: '400 24px ' + FONT_FAMILY,
			color: COLORS.text,
			lineHeight: 34
		});
	}

	addRule(18, 20);
	add('Recommended pressure', {
		font: '700 30px ' + FONT_FAMILY,
		color: COLORS.accent,
		lineHeight: 40,
		gapAfter: 8
	});
	for (const block of [
		{ title: 'Front', rows: data.frontRows },
		{ title: 'Rear', rows: data.rearRows }
	]) {
		add(block.title, {
			font: '700 26px ' + FONT_FAMILY,
			color: COLORS.accent,
			lineHeight: 34
		});
		for (const row of block.rows) {
			const isMain = row.label === 'Recommended pressure';
			add(row.label + ': ' + row.value, {
				font: isMain
					? '700 34px ' + FONT_FAMILY
					: '400 24px ' + FONT_FAMILY,
				color: COLORS.text,
				lineHeight: isMain ? 46 : 34
			});
		}
		y += 12;
	}

	for (const row of data.extraRows) {
		add(row.label + ': ' + row.value, {
			font: '400 24px ' + FONT_FAMILY,
			color: COLORS.text,
			lineHeight: 34
		});
	}

	if (data.shareCode || data.shareLink) {
		addRule(18, 20);
		add('Share this result', {
			font: '700 30px ' + FONT_FAMILY,
			color: COLORS.accent,
			lineHeight: 40,
			gapAfter: 6
		});
		if (data.shareCode) {
			add('Share code:', {
				font: '700 24px ' + FONT_FAMILY,
				color: COLORS.text,
				lineHeight: 34
			});
			add(data.shareCode, {
				font: '400 22px ' + MONO_FAMILY,
				color: COLORS.text,
				lineHeight: 32
			});
		}
		if (data.shareLink) {
			add('Share link:', {
				font: '700 24px ' + FONT_FAMILY,
				color: COLORS.text,
				lineHeight: 34,
				gapBefore: 6
			});
			add(data.shareLink, {
				font: '400 20px ' + MONO_FAMILY,
				color: COLORS.text,
				lineHeight: 30
			});
		}
	}

	addRule(18, 18);
	add(data.safetyNote, {
		font: '400 22px ' + FONT_FAMILY,
		color: COLORS.muted,
		lineHeight: 32
	});

	return { items, rules, height: y + PADDING };
}

/**
 * Draw the result card on a canvas.
 */
export function drawResultCard(canvas: HTMLCanvasElement, data: ResultCardData): boolean {
	const ctx = canvas.getContext('2d');
	if (!ctx) return false;

	canvas.width = CARD_WIDTH;
	canvas.height = 1;
	const layout = buildLayout(ctx, data);
	canvas.height = layout.height;

	ctx.fillStyle = COLORS.background;
	ctx.fillRect(0, 0, CARD_WIDTH, layout.height);
	ctx.textBaseline = 'top';

	for (const ruleY of layout.rules) {
		ctx.fillStyle = COLORS.border;
		ctx.fillRect(PADDING, ruleY, CARD_WIDTH - PADDING * 2, 2);
	}

	for (const item of layout.items) {
		ctx.font = item.font;
		ctx.fillStyle = item.color;
		ctx.fillText(item.text, item.x, item.y);
	}

	return true;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
	return new Promise((resolve) => {
		if (typeof canvas.toBlob !== 'function') {
			resolve(null);
			return;
		}
		canvas.toBlob((blob) => resolve(blob), 'image/png');
	});
}

/**
 * Draw the result card and start a PNG download.
 */
export async function downloadResultCard(calc: CalculatorState): Promise<boolean> {
	const data = buildResultCardData(calc);
	if (!data || typeof document === 'undefined') return false;

	if (document.fonts?.ready) {
		try {
			await document.fonts.ready;
		} catch (error) {
			// Use the available fallback font.
		}
	}

	const canvas = document.createElement('canvas');
	if (!drawResultCard(canvas, data)) return false;

	const blob = await canvasToBlob(canvas);
	if (!blob) return false;
	if (typeof URL.createObjectURL !== 'function') return false;

	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = data.filename;
	link.rel = 'noopener';
	document.body.appendChild(link);
	link.click();
	link.remove();

	if (typeof URL.revokeObjectURL === 'function') {
		window.setTimeout(() => URL.revokeObjectURL(url), 0);
	}

	return true;
}
