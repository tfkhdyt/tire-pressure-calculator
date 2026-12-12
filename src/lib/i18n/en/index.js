/** @type {import('../i18n-types.js').BaseTranslation} */
const en = {
	common: {
		skipToMain: 'Skip to main content',
		pageLinks: 'Page links',
		language: 'Bahasa',
		english: 'English',
		indonesian: 'Bahasa Indonesia',
		select: 'Select...',
		required: ' (required)',
		helpFor: 'Help for {label}'
	},
	theme: {
		label: 'Theme',
		system: 'System',
		light: 'Light',
		dark: 'Dark'
	},
	pages: {
		calculator: {
			title: 'Bicycle Tire Pressure Calculator',
			description: 'Calculate front and rear bicycle tire pressure from your weight, wheels, tires, and road surface.',
			subtitle: 'Fill in the required fields to calculate front and rear tire pressure.'
		},
		methodology: {
			title: 'How and why this calculator works',
			description: 'Why use this tire pressure calculator, how each input changes the result, and the exact formula behind the estimate.',
			subtitle: 'A transparent method for tire pressure, shown in full.'
		},
		privacy: {
			title: 'Privacy policy',
			description: 'How this bicycle tire pressure calculator uses browser storage, Share links, and static hosting.',
			subtitle: 'Plain words about browser storage, Share links, and static hosting.'
		}
	},
	nav: {
		calculator: 'Back to the calculator',
		methodology: 'How and why this calculator works',
		privacy: 'Privacy policy'
	},
	form: {
		title: 'Bicycle and Road Setup',
		loadAndBike: 'Load and bike',
		tires: 'Tires',
		roadAndPriority: 'Road and priority',
		sameWidth: 'Same width front and rear',
		calculate: 'Calculate',
		clearAll: 'Clear All'
	},
	fields: {
		totalWeight: {
			label: 'Total weight (kg)',
			validationLabel: 'Total weight',
			help: 'Total weight',
			tip: 'Higher total weight raises both front and rear pressure to support the load without bottoming out.',
			hint: 'Body + bicycle + water + bags (1 kg = 2.2 lbs)',
			placeholder: '35 to 160'
		},
		bikeType: {
			label: 'Bicycle type and posture',
			tip: 'Changes the front and rear weight split. Upright and folding bicycles put more weight on the rear wheel.'
		},
		wheelSize: {
			label: 'Wheel size',
			tip: 'Smaller wheels have a shorter contact patch, so they need slightly higher pressure than larger wheels.'
		},
		rimInternalWidth: {
			label: 'Rim internal width (mm)',
			validationLabel: 'Rim internal width',
			help: 'Rim internal width',
			tip: 'Wider rims increase mounted tire width and air volume, which lowers target pressure. Blank estimates from tire width.',
			hint: 'Optional: leave blank to estimate from tire width',
			placeholder: '13 to 35'
		},
		tireWidthFront: {
			label: 'Tire width (mm)',
			labelWhenSplit: 'Front tire width (mm)',
			validationLabel: 'Front tire width',
			help: 'Tire width',
			tip: 'Wider tires hold more air volume and lower target pressure strongly. Narrower tires need higher pressure.',
			hint: '1 inch = 25.4 mm',
			placeholder: '23 to 65'
		},
		tireWidthRear: {
			label: 'Rear tire width (mm)',
			validationLabel: 'Rear tire width',
			help: 'Rear tire width',
			tip: 'Wider rear tires hold more air volume and lower rear pressure strongly. Narrower tires need higher pressure.',
			placeholder: '23 to 65'
		},
		tubeType: {
			label: 'Tube or tubeless system',
			tip: 'Tubeless lowers pressure and removes tube pinch-flat risk. Gravel TPU lowers pressure slightly. Hookless rims have a maximum safe pressure of 72.5 psi.'
		},
		surface: {
			label: 'Road surface',
			tip: 'Rough gravel lowers pressure for grip. Smooth asphalt and deep sharp holes raise pressure for speed or pinch protection.'
		},
		priority: {
			label: 'Main priority',
			tip: 'Comfort lowers pressure to absorb bumps. Efficiency and protection raise pressure to reduce tire flex and rim hits.'
		}
	},
	options: {
		bikeType: [
			'Gravel or endurance road (drop bar)',
			'Race or aero road (drop bar)',
			'Upright flat-bar (hybrid, city, or MTB)',
			'Folding bicycle'
		],
		wheelSize: [
			'700c / 29 in (622 mm)',
			'650b / 27.5 in (584 mm)',
			'26 in (559 mm)',
			'24 in (507 mm)',
			'20 in (406 mm)',
			'16 in (349 mm)'
		],
		tubeType: [
			'Standard butyl inner tube',
			'Gravel TPU tube (32 mm to 47 mm)',
			'Ultra-light thin TPU tube (35 g or less)',
			'Tubeless (hooked rim)',
			'Tubeless (hookless rim)'
		],
		surface: [
			'Smooth asphalt',
			'Asphalt with cracks and small holes',
			'Broken asphalt with deep sharp holes',
			'Rough gravel or dirt road'
		],
		priority: [
			'Maximum comfort on rough roads',
			'Balanced comfort, protection, and speed',
			'Maximum speed or efficiency',
			'Maximum rim and puncture protection'
		]
	},
	validation: {
		between: '{label} must be between {min} and {max}.',
		invalidShareCode: 'This Share code is not valid. Check that you copied all of it.'
	},
	results: {
		title: 'Recommended pressure',
		front: 'Front',
		rear: 'Rear',
		range: 'Range: {value}',
		minimumSafe: 'Minimum safe pressure: {value}',
		rangeWord: 'to',
		announcement: 'Front recommended pressure {front}, range {frontRange}. Rear recommended pressure {rear}, range {rearRange}.',
		wheelLoad: 'Wheel load',
		wheelLoadValue: 'Front {front} kg / Rear {rear} kg',
		effectiveWidth: 'Effective tire width',
		effectiveWidthValue: 'Front {front} mm / Rear {rear} mm',
		effectiveWidthEstimatedValue: 'Front {front} mm / Rear {rear} mm (estimated from tire width)',
		shareCodeInvalidTitle: 'Share Code Not Valid',
		fixInvalidTitle: 'Fix Invalid Values',
		requiredFieldsTitle: 'Required Fields Needed',
		requiredFieldsValue: '{fields}.',
		hooklessTitle: 'Hookless Rim Limit',
		hooklessBody: 'Hookless rims have a maximum safe pressure of 72.5 psi (5.0 bar). Pressure is capped for safety.',
		tpuTitle: 'TPU Tube Rules',
		tpuWidth: 'Use a tube rated for your {width} tire width, not a narrow road TPU tube.',
		tpuPump: 'Pump only 3 psi to 5 psi outside the tire during installation.',
		tpuCheck: 'Check tire pressure and valve core tightness before each ride.',
		adjustTitle: 'Signs to Adjust by 2 psi',
		addStrong: 'Add 2 psi',
		addText: ' if you feel a rim hit, corner squirm, or get a pinch flat.',
		lowerStrong: 'Lower 2 psi',
		lowerText: ' (above minimum safe pressure) if the handlebars buzz or the tires bounce on cracks.',
		widthRange: '{front} mm to {rear} mm'
	},
	setups: {
		title: 'Saved setups',
		sharedLoaded: 'Shared setup "{name}" loaded.',
		addShared: 'Add to saved setups',
		loadFromCode: 'Load from Share code',
		pastePlaceholder: 'Paste a code or link',
		pasteHint: 'Paste a code from another rider, or the full link.',
		loadCode: 'Load code',
		selectEmpty: 'No saved setups yet',
		selectPlaceholder: 'Select a saved setup...',
		savedHint: 'Saved setups stay in this browser. When you select a saved setup, Save starts with its name.',
		save: 'Save',
		load: 'Load',
		share: 'Share',
		rename: 'Rename',
		delete: 'Delete',
		saveDialog: 'Save setup',
		renameDialog: 'Rename setup',
		deleteDialog: 'Delete setup',
		shareDialog: 'Share setup',
		setupName: 'Setup name',
		newSetupName: 'New setup name',
		renameHint: 'The new name must not match another saved setup.',
		emptyNameHint: 'Enter a name to save the current inputs as a new setup.',
		updateHint: 'Saving replaces the stored inputs of this setup.',
		conflictHint: 'This name belongs to another saved setup. Choose another name.',
		createHint: 'Saving creates a new setup.',
		shareText: 'Share "{name}" with this code. The code holds the setup and does not expire.',
		shareCode: 'Share code',
		anyoneWithCode: 'Anyone with this code can load the setup.',
		copyCode: 'Copy code',
		shareLink: 'Share link',
		copyLink: 'Copy link',
		close: 'Close',
		deleteText: 'Delete setup "{name}"? This cannot be undone.',
		nameExample: 'For example: Gravel, dry road',
		cancel: 'Cancel',
		messages: {
			storageSaved: 'Browser storage is unavailable. The setup was not saved.',
			storageRenamed: 'Browser storage is unavailable. The setup was not renamed.',
			storageDeleted: 'Browser storage is unavailable. The setup was not deleted.',
			pasteRequired: 'Paste a Share code or link.',
			invalidShareCode: 'This Share code is not valid. Check that you copied all of it.',
			codeLoaded: 'Share code loaded.',
			cannotShare: 'This setup cannot be shared. Check its values.',
			codeCopied: 'Share code copied.',
			linkCopied: 'Share link copied.',
			copyFailed: 'Copy failed.',
			clipboardUnavailable: 'Clipboard is not available.',
			nameRequired: 'Enter a name for this setup.',
			newNameRequired: 'Enter a new name for this setup.',
			nameTooLong: 'Use {max} characters or fewer for the name.',
			invalidInputs: 'Fix the invalid inputs before saving.',
			duplicateName: 'A setup named "{name}" already exists. Choose another name.',
			saved: 'Setup "{name}" saved.',
			updated: 'Setup "{name}" updated.',
			loaded: 'Setup "{name}" loaded.',
			unchanged: 'The name is unchanged.',
			renamed: 'Setup renamed to "{name}".',
			deleted: 'Setup deleted.'
		}
	}
};

export default en;
