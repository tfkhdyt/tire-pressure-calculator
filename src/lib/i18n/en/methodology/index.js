/** @type {import('../../i18n-types.js').BaseTranslation} */
const methodology = {
	title: 'How and why this calculator works',
	contents: {
		heading: 'On this page',
		items: [
			{ href: '#why', label: 'Why use this calculator' },
			{ href: '#inputs', label: 'How each input changes the result' },
			{ href: '#algorithm', label: 'The algorithm' },
			{ href: '#example', label: 'Worked example' },
			{ href: '#share', label: 'Share a setup' },
			{ href: '#limits', label: 'Limits of this model' },
			{ href: '#sources', label: 'Sources for the comparison' }
		]
	},
	why: {
		heading: 'Why use this calculator',
		intro:
			'Popular calculators give good starting pressures. They answer different questions. SILCA solves for the pressure where surface impedance starts to slow the bike down. Wolf Tooth looks for the lowest pressure that still suits the terrain and equipment. SRAM and Zipp give a starting point for a chosen ride type and rim. This calculator shows its full arithmetic, gives safety bounds for each wheel, and lets you state your goal.',
		comparison: {
			headings: [
				'Calculator',
				'Question it answers',
				'Main inputs it asks for',
				'What its pages explain'
			],
			rows: [
				{
					label: 'This calculator',
					cells: [
						'What pressure fits the load, tire volume, surface, and your stated goal?',
						'Total weight, bicycle type, wheel size, rim internal width, front and rear tire width, tube system, surface, and priority.',
						'Every coefficient, exponent, multiplier, and the calibration point. All of it is on this page.'
					]
				},
				{
					label: 'SILCA Pro',
					cells: [
						'How high can we inflate before surface impedance takes over and rolling resistance rises again?',
						'System weight, riding surface, tire size, and bike type.',
						'The reasoning behind the breakpoint idea and links to its rolling resistance field tests.'
					]
				},
				{
					label: 'Wolf Tooth',
					cells: [
						'What is the lowest pressure consistent with terrain, riding style, and equipment?',
						'Weight, tire setup, casing type, riding conditions, inflation and riding temperature, wheel size, and measured or sidewall tire width for each wheel.',
						'Its low pressure philosophy and a description of each setting, including temperature compensation.'
					]
				},
				{
					label: 'SRAM or Zipp AXS',
					cells: [
						'What starting pressure fits this ride type, tire, casing, wheel diameter, and rim?',
						'Ride type, dry or wet surface, system weight, front and rear tire width, tire casing, wheel diameter, rim type, and inner rim width.',
						'How to find each input. The calculator runs in the AXS app or on the web.'
					]
				}
			]
		},
		gives: {
			heading: 'What this gives you',
			audit: {
				term: 'You can audit the number.',
				text: 'The formula, the calibration point, and every multiplier are written below. You can repeat the arithmetic yourself before you trust the result.'
			},
			bounds: {
				term: 'You get bounds, not a bare number.',
				text: 'Each wheel gets a recommended pressure, a range, and a minimum safe pressure. A hookless rim has a hard cap.'
			},
			goal: {
				term: 'You state the goal.',
				text: 'Priority is an input with published factors. SILCA optimizes for the impedance breakpoint. Wolf Tooth aims for the lowest workable pressure. SRAM gives a starting point for the ride type you pick.'
			},
			tubes: {
				term: 'The tube system changes the result here.',
				text: 'SILCA states that tire style does not change its breakpoint pressure. Here the tube system changes the multiplier, the floor, and the range.'
			},
			wheels: {
				term: 'Both wheels are separate.',
				text: 'Front and rear use their own load and their own tire width.'
			},
			access: {
				term: 'Nothing stands between you and the number.',
				beforeLink:
					'This is one progressive web app. It installs to your device and works offline. No account or product catalog is needed. A',
				link: 'Share code',
				afterLink: 'carries every input, so one link reproduces the exact result.'
			}
		},
		otherTools: {
			heading: 'When another tool fits better',
			text: 'Pick a different calculator if you need temperature compensation, brand or casing specific tables, or a breakpoint derived from rolling resistance tests. This calculator does not model temperature, casing stiffness, or rolling resistance, and it has no brand specific tables.'
		}
	},
	inputs: {
		heading: 'How each input changes the result',
		baseline: {
			before:
				'All examples below start from one setup. That setup is 75 kg total weight, a gravel or endurance road bicycle, a 700c or 622 mm wheel, a 22 mm internal rim width, a 40 mm tire on both wheels, tubeless on a hooked rim, asphalt with cracks and small holes, and balanced priority. It gives',
			front: '33 psi front',
			middle: 'and',
			rear: '36 psi rear',
			after:
				'The range is 32 to 34 psi front and 35 to 37 psi rear. The minimum safe pressure is 30 psi front and 33 psi rear.'
		},
		intro: {
			beforeWheelLoad:
				'Each change below alters one input and leaves the rest at this setup. These words follow the project glossary. A',
			wheelLoad: 'wheel load',
			between:
				'is the share of total weight on one wheel. An',
			effectiveWidth: 'effective tire width',
			after: 'is the tire width after the rim width is taken into account.'
		},
		totalWeight: {
			heading: 'Total weight',
			text: 'This is rider, bicycle, water, and bags. It is given in kg from 35 to 160. More weight raises both pressures. Load enters the base formula with an exponent of 0.80. Going from 75 kg to 85 kg raises the front from 33 to 36 psi and the rear from 36 to 40 psi. A heavier system needs more internal pressure to keep the tire from deforming too far.'
		},
		bicycleType: {
			heading: 'Bicycle type',
			before: 'This sets the',
			term: 'wheel load',
			after: 'split. Choose gravel or endurance road, race or aero road, upright flat bar, or folding. Upright and folding bicycles carry more weight on the rear. Aero road carries more on the front than gravel. The calculator moves each share halfway toward an even split before it uses it. From the baseline, switching to an upright flat bar bicycle lowers the front from 33 to 31 psi and raises the rear from 36 to 38 psi.'
		},
		wheelSize: {
			heading: 'Wheel size',
			text: 'This is the bead seat diameter in mm. Options run from 622 mm, which is 700c or 29 in, down to 349 mm, which is 16 in. Smaller wheels raise pressure. The exponent is 0.22, so the effect is small. Going from 622 mm to 584 mm keeps the front at 33 psi and raises the rear from 36 to 37 psi after rounding. A smaller wheel has a shorter contact patch, so it needs slightly more pressure for the same load.'
		},
		rimWidth: {
			heading: 'Rim internal width',
			text: 'This is the distance between the rim walls in mm, from 13 to 35. It is optional. A wider rim spreads the casing and adds air volume, so pressure falls. Going from 22 mm to 28 mm lowers the front from 33 to 30 psi and the rear from 36 to 33 psi. Leave it blank and the calculator estimates it as tire width times 0.55, held between 15 and 32 mm. At a 40 mm tire the estimate is 22 mm, which matches the baseline.'
		},
		tireWidth: {
			heading: 'Tire width',
			before: 'This is the nominal width in mm, from 23 to 65. It has the strongest effect. The exponent on',
			term: 'effective tire width',
			after: 'is negative 1.58. Going from 40 mm to 44 mm lowers the front from 33 to 29 psi and the rear from 36 to 32 psi. Going from 40 mm to 28 mm raises the front to 50 psi and the rear to 55 psi. A wider tire holds more air and supports the load at a lower pressure. Set a different rear width by clearing the same width checkbox.'
		},
		tubeSystem: {
			heading: 'Tube system',
			text: 'This is the inner tube or tubeless setup inside the tire. The options are butyl, gravel TPU, ultralight TPU, tubeless on a hooked rim, and tubeless on a hookless rim. Tubeless and hookless multiply the base by 0.91. Butyl and ultralight TPU multiply by 1.00. Gravel TPU multiplies by 0.97. Switching from tubeless to butyl raises the front from 33 to 36 psi and the rear from 36 to 40 psi. Tubeless removes the pinch flat risk, so the tire can work at lower pressure. Gravel TPU gives a one sided range from the target to one psi above it. A hookless rim caps the target at 72 psi.'
		},
		surface: {
			heading: 'Road surface',
			text: 'This is the condition the bicycle runs on. Asphalt with cracks and small holes multiplies by 1.00. Smooth asphalt multiplies by 1.06. Broken asphalt with deep sharp holes multiplies by 1.08. Rough gravel or dirt multiplies by 0.94. Rough gravel lowers the front from 33 to 31 psi and the rear from 36 to 34 psi. Smooth asphalt raises them to 35 and 38 psi. Deep holes raise them to 35 and 39 psi. Rough surfaces favor lower pressure for grip and bump absorption. Sharp holes and smooth surfaces favor more pressure for speed or pinch protection.'
		},
		priority: {
			heading: 'Priority',
			text: 'This is your main goal. Comfort multiplies by 1.00. Balanced multiplies by 1.07. Efficiency multiplies by 1.14. Protection multiplies by 1.18. Comfort gives 31 psi front and 34 psi rear. Efficiency gives 35 and 38 psi. Protection gives 36 and 40 psi. Comfort favors a softer tire that absorbs bumps. Efficiency reduces casing flex losses. Protection resists rim strikes and punctures.'
		},
		quickReference: {
			heading: 'Quick reference table',
			headings: ['One change from the baseline', 'Front pressure', 'Rear pressure'],
			rows: [
				{ label: 'Baseline', cells: ['33 psi', '36 psi'] },
				{ label: 'Total weight 85 kg', cells: ['36 psi', '40 psi'] },
				{ label: 'Upright flat bar bicycle', cells: ['31 psi', '38 psi'] },
				{ label: 'Wheel 584 mm', cells: ['33 psi', '37 psi'] },
				{ label: 'Rim 28 mm', cells: ['30 psi', '33 psi'] },
				{ label: 'Tire 44 mm', cells: ['29 psi', '32 psi'] },
				{ label: 'Tire 28 mm', cells: ['50 psi', '55 psi'] },
				{ label: 'Butyl tube', cells: ['36 psi', '40 psi'] },
				{ label: 'Gravel TPU tube', cells: ['35 psi', '38 psi'] },
				{ label: 'Smooth asphalt', cells: ['35 psi', '38 psi'] },
				{ label: 'Rough gravel', cells: ['31 psi', '34 psi'] },
				{ label: 'Deep sharp holes', cells: ['35 psi', '39 psi'] },
				{ label: 'Comfort priority', cells: ['31 psi', '34 psi'] },
				{ label: 'Efficiency priority', cells: ['35 psi', '38 psi'] },
				{ label: 'Protection priority', cells: ['36 psi', '40 psi'] }
			]
		}
	},
	algorithm: {
		heading: 'The algorithm',
		idea: {
			heading: 'The idea in plain words',
			text: 'Start from one measured reference setup. Scale the pressure for load, tire volume, and wheel diameter. Multiply by your choices for priority, surface, and tube system. Raise the result to a minimum safe pressure if needed. Add a narrow range. Apply the hookless cap when it applies. Round to whole psi for display. The calculator works in psi internally and converts only when it shows the result.'
		},
		step1: {
			heading: 'Step 1: Split the load',
			text: 'Bicycle type gives a starting front share. The calculator moves it halfway toward an even split. The rear takes the rest.',
			table: {
				headings: ['Bicycle type', 'Starting front share', 'Share used: front / rear'],
				rows: [
					{ label: 'Gravel or endurance road', cells: ['0.44', '0.47 / 0.53'] },
					{ label: 'Race or aero road', cells: ['0.47', '0.485 / 0.515'] },
					{ label: 'Upright flat bar', cells: ['0.38', '0.44 / 0.56'] },
					{ label: 'Folding', cells: ['0.36', '0.43 / 0.57'] }
				]
			},
			notice: {
				lead: 'Loads shown in the result.',
				text: 'The wheel load figures beside the result use these same shares. For the baseline they show 35.3 kg at the front and 39.8 kg at the rear.'
			}
		},
		step2: {
			heading: 'Step 2: Find the effective tire width',
			text: 'The rim width changes how wide the tire sits. If you leave the rim width blank, the calculator estimates it first.',
			example: 'At the baseline this is 40 + 0.4 x (22 - 20) = 40.8 mm for each wheel.'
		},
		step3: {
			heading: 'Step 3: Scale from the calibration point',
			text: 'The base pressure is a power law from one reference setup. The same reference load is used for both wheels.',
			explanation:
				'The calibration point is a 65 kg rider and bicycle on a gravel type, with a 40 mm tire on a 22 mm rim and a 700c wheel. It gives 30.0 psi at the front and about 33.0 psi at the rear. The reference load of 30.55 kg is 65 kg x 0.47. The rear starts higher because the rear share is 0.53.'
		},
		step4: {
			heading: 'Step 4: Apply the three multipliers',
			text: 'Priority and surface multiply together first. The tube system multiplies after that.',
			table: {
				headings: ['Priority', 'Factor', 'Surface', 'Factor', 'Tube system', 'Factor'],
				rows: [
					{ cells: ['Comfort', '1.00', 'Asphalt with cracks', '1.00', 'Butyl', '1.00'] },
					{ cells: ['Balanced', '1.07', 'Smooth asphalt', '1.06', 'Gravel TPU', '0.97'] },
					{ cells: ['Efficiency', '1.14', 'Deep sharp holes', '1.08', 'Ultralight TPU', '1.00'] },
					{ cells: ['Protection', '1.18', 'Rough gravel', '0.94', 'Tubeless hooked or hookless', '0.91'] }
				]
			}
		},
		step5: {
			heading: 'Step 5: Apply the minimum safe pressure',
			text: 'The floor uses the pressure before the tube multiplier. This keeps the floor tied to load and width rather than to the tube choice.',
			explanation:
				'At the baseline the pre tube values are 35.99 psi front and 39.63 psi rear. The floors are 30 psi and 33 psi. Both targets stay above their floors.'
		},
		step6: {
			heading: 'Step 6: Set the range',
			text: 'The range is one psi below and one psi above the target. Its lower end never falls below the minimum safe pressure. A gravel TPU tube uses the target to one psi above it instead.'
		},
		step7: {
			heading: 'Step 7: Cap a hookless rim',
			text: 'Only a hookless rim has a cap. Any target above 72.5 psi becomes 72 psi, and its range becomes 71 to 72 psi. For example, 100 kg total weight, a 23 mm tire, a 700c wheel, protection priority, deep holes, and a hookless rim give 72 psi on both wheels.'
		},
		step8: {
			heading: 'Step 8: Round and display',
			text: 'Targets and floors are whole psi. The result also shows the same pressure in bar, using 0.0689476 bar per psi. The bar value changes only the display.'
		}
	},
	example: {
		heading: 'Worked example',
		text: 'Here is the baseline setup followed through every step. The same numbers appear in the quick reference table.',
		table: {
			headings: ['Step', 'Front', 'Rear'],
			rows: [
				{ label: 'Load after the split', cells: ['35.25 kg', '39.75 kg'] },
				{ label: 'Effective width', cells: ['40.8 mm', '40.8 mm'] },
				{ label: 'Base pressure', cells: ['33.64 psi', '37.04 psi'] },
				{ label: 'After priority and surface, factor 1.07', cells: ['35.99 psi', '39.63 psi'] },
				{ label: 'After tubeless factor 0.91', cells: ['32.75 psi', '36.07 psi'] },
				{ label: 'Minimum safe pressure', cells: ['30 psi', '33 psi'] },
				{ label: 'Rounded target', cells: ['33 psi', '36 psi'] },
				{ label: 'Range', cells: ['32 to 34 psi', '35 to 37 psi'] }
			]
		}
	},
	share: {
		heading: 'Share a setup',
		intro: {
			beforeCode: 'A',
			code: 'Share code',
			betweenCodeSetup: 'holds one',
			setup: 'Saved setup',
			betweenSetupLink:
				'The code carries the setup name, the inputs, and the same width choice. A',
			link: 'Share link',
			beforeQuery: 'puts the code in the page address as',
			query: '?s=',
			afterQuery: 'Another rider can open it on another device. The code does not need an account or a server.'
		},
		language:
			'Language is not part of the Share code. A Share link can include lang separately, so a language choice can travel in the address without changing the code.',
		create: {
			heading: 'Create a Share code',
			open: { before: 'Open the', link: 'calculator', after: 'and fill the form.' },
			save: { before: 'In the Saved setups card, choose', button: 'Save', after: 'and name the setup.' },
			select: { before: 'Select the saved setup and choose', button: 'Share', after: '.' },
			copy: 'Copy the code or the link from the dialog.'
		},
		open: {
			heading: 'Open a Share code',
			beforeLoad: 'Open the Share link, or open the Saved setups card and paste the code or the link into',
			load: 'Load from Share code',
			between: 'The form fills, and the estimate appears. The card also offers',
			add: 'Add to saved setups',
			after: '.'
		},
		snapshot:
			'The code is a snapshot. It does not expire, and it does not change when the saved setup changes. An edit to the setup makes a new code.',
		payload: {
			heading: 'What the code holds',
			intro: 'The code is a compact binary payload, not a JSON object. The bytes are packed in this order:',
			table: {
				headings: ['Part', 'Size', 'Value'],
				rows: [
					{ label: 'Version', cells: ['1 byte', '1'] },
					{ label: 'Flags', cells: ['1 byte', 'Bit 0: same width. Bit 1: rim width present.'] },
					{ label: 'Name length', cells: ['1 byte', 'UTF-8 byte count'] },
					{ label: 'Name', cells: ['Variable', 'UTF-8'] },
					{ label: 'Total weight', cells: ['2 bytes', '(kg - 35) x 100'] },
					{ label: 'Bicycle type', cells: ['1 byte', 'Option index'] },
					{ label: 'Wheel size', cells: ['1 byte', 'Option index'] },
					{ label: 'Tube system', cells: ['1 byte', 'Option index'] },
					{ label: 'Surface', cells: ['1 byte', 'Option index'] },
					{ label: 'Priority', cells: ['1 byte', 'Option index'] },
					{ label: 'Front tire width', cells: ['2 bytes', '(mm - 23) x 100'] },
					{
						label: 'Rear tire width',
						cells: ['2 bytes, optional', '(mm - 23) x 100. Omitted when the same width flag is on.']
					},
					{
						label: 'Rim internal width',
						cells: ['2 bytes, optional', '(mm - 13) x 100. Omitted when the input is blank.']
					},
					{ label: 'Checksum', cells: ['2 bytes', 'CRC-16 CCITT-FALSE over the bytes above'] }
				]
			},
			details:
				'The 16-bit numbers are little-endian. Numeric values use two decimals, so every form step is exact. A value with more decimals is rounded to two.'
		},
		encoding: {
			heading: 'How the code is encoded',
			text: 'The payload is encoded with Crockford base32. The alphabet leaves out I, L, O, and U to avoid confusion. The display groups the code in four characters with hyphens. The link uses the same code without hyphens. The decoder ignores case, hyphens, and whitespace. It also treats I and L as 1, and O as 0.',
			exampleIntro: 'The worked example setup produces this code:',
			linkIntro: 'The same code in a link:',
			lengths:
				'A typical code is about 50 to 60 characters with hyphens, or about 48 without. A long setup name makes a longer code.'
		},
		checks: {
			heading: 'How the code is checked',
			items: [
				'The input must be 512 characters or fewer after hyphens and whitespace are removed.',
				'The input must use only Crockford base32 characters, including the aliases I, L, and O.',
				'The version byte must be 1.',
				'The flag byte must use only bits 0 and 1.',
				'The name must be 1 to 60 characters, valid UTF-8, and free of control characters.',
				'The byte length must match the optional fields.',
				'The CRC-16 must match the payload.',
				'Every option index and numeric value must be in the published range.'
			],
			failure:
				'A code that fails any check is rejected as a whole. The form is not changed, and the page shows an error.'
		},
		omitted: {
			heading: 'What the code does not hold',
			text: 'The code does not hold the Recommended pressure, the Range, the Minimum safe pressure, or the Theme. The receiver recomputes the estimate from the inputs. The theme stays on each device. Language is not held in the code either. A Share link can carry lang separately, and the language stays on each device unless the link supplies a valid override.'
		},
		limits: {
			heading: 'Limits of a Share code',
			items: [
				'The code is a snapshot. It does not expire and cannot be revoked. An edit to the setup makes a new code.',
				'The code is not secret. Anyone with it can read the setup.',
				'Treat the code as untrusted input. The decoder checks every field.',
				'Old input query links are not read. They open an empty form. Use a Share code link.'
			]
		}
	},
	modelLimits: {
		heading: 'Limits of this model',
		items: [
			'This is an empirical model scaled from one calibration point. It is not derived from first principles, and this project contains no tire test data that validates it.',
			'No research paper or source is cited in this project for the exponents or the multipliers.',
			'It does not model temperature, casing stiffness, brand specific tires, or rolling resistance.',
			'The result is a starting pressure. Check the limit printed on the tire and the limit set by the rim maker. If the two differ, follow the lower value.',
			'Use the result as a starting point. Adjust it for how the tire feels and for signs such as squirm, bounce, or rim strikes.'
		]
	},
	sources: {
		heading: 'Sources for the comparison',
		text: 'These are the primary pages used for the comparisons above. They were read on 7 December 2026.',
		links: [
			{
				href: 'https://silca.cc/blogs/silca/tire-pressure-calculator-explained',
				title: 'SILCA, Tire Pressure Calculator Explained'
			},
			{
				href: 'https://silca.cc/pages/pro-tire-pressure-calculator',
				title: 'SILCA, Professional Tire Pressure Calculator'
			},
			{
				href: 'https://wolftoothcomponents.com/pages/tire-pressure-calculator',
				title: 'Wolf Tooth, Bike Tire Pressure Calculator'
			},
			{
				href: 'https://www.sram.com/en/zipp/learn/how-to-calculate-tire-pressure',
				title: 'SRAM and Zipp, How to Calculate Tire Pressure'
			},
			{ href: 'https://axs.sram.com/guides/tire/pressure', title: 'SRAM AXS, Tire Pressure Guide' }
		]
	}
};

export default methodology;
