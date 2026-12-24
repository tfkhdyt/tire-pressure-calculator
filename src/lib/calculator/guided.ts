export interface GuidedPhotoCredit {
	label: string;
	href?: string;
}

export interface GuidedPhoto {
	src: string;
	width: number;
	height: number;
	alt: string;
	caption: string;
	credits: GuidedPhotoCredit[];
	creditNote?: string;
}

export interface GuidedStep {
	key: string;
	question: string;
	help: string;
	example: string;
	photo: GuidedPhoto | null;
}

export const GUIDED_STEPS: GuidedStep[] = [
	{
		key: 'totalWeight',
		question: 'How much total weight is on the bicycle?',
		help: 'Add your body weight, the bicycle, water, and bags. The calculator splits the total weight between the front and rear wheel.',
		example: '75 kg rider + 10 kg bicycle + 2 kg water = 87 kg.',
		photo: null
	},
	{
		key: 'bikeType',
		question: 'What kind of bicycle do you ride?',
		help: 'The frame and handlebar shape change how much weight each wheel carries.',
		example: 'Choose Gravel and endurance road for a drop-bar bicycle with wider tires.',
		photo: null
	},
	{
		key: 'wheelSize',
		question: 'What wheel size does your bicycle have?',
		help: 'The wheel size is the bead seat diameter in millimetres. The tire sidewall usually shows it as 700c, 650b, 26 in, or a number such as 622.',
		example: '700c and 29 in both use the 622 mm wheel size.',
		photo: null
	},
	{
		key: 'tireWidth',
		question: 'What tire width do you use?',
		help: 'Read the number on the tire sidewall. Use millimetres or inches. Most bicycles use the same width on both wheels.',
		example: 'A 700x40c tire has a 40 mm width.',
		photo: {
			src: '/guided/tire-width.webp',
			width: 960,
			height: 539,
			alt: 'Close-up of a bicycle tire sidewall and rim with printed tire markings.',
			caption: 'Find the width in the size text on the tire sidewall.',
			credits: [
				{
					label: 'Wiki.cullin, CC0',
					href: 'https://commons.wikimedia.org/wiki/File:Continental_Grand_Prix_5000_bicycle_tire_sidewall_markings.jpg'
				}
			]
		}
	},
	{
		key: 'rimInternalWidth',
		question: 'Do you know the rim internal width?',
		help: 'Rim internal width is the distance between the rim walls in millimetres. If you do not know it, click Skip. The calculator estimates it from the tire width.',
		example: 'Many rims are 19 mm to 25 mm wide inside. You can skip this step.',
		photo: {
			src: '/guided/rim-internal-width.svg',
			width: 960,
			height: 600,
			alt: 'Cross-section diagram of a bicycle rim with an arrow between the inner rim walls labeled rim internal width.',
			caption: 'Measure the gap between the inside faces of the rim walls. This is the rim internal width.',
			credits: [{ label: 'Original diagram for this calculator' }]
		}
	},
	{
		key: 'tubeType',
		question: 'What is inside your tires?',
		help: 'Choose the setup that matches your valve and rim. A tubeless tire has no inner tube. A hookless rim has no hook to hold the tire bead.',
		example: 'Choose Tubeless with a hooked rim for most tubeless tires on standard rims.',
		photo: null
	},
	{
		key: 'surface',
		question: 'What surface do you ride on most?',
		help: 'The road or trail condition changes the pressure. Choose the surface that matches most of your ride.',
		example: 'Choose Worn pavement for a road ride with cracks and patches.',
		photo: null
	},
	{
		key: 'conditions',
		question: 'What are the conditions today?',
		help: 'Wet and mixed conditions lower the Recommended pressure for more grip. Mixed is a good default.',
		example: 'Choose Mixed when the road has damp patches. Choose Dry for a dry road.',
		photo: null
	},
	{
		key: 'priority',
		question: 'What matters most for this ride?',
		help: 'Comfort lowers pressure to absorb bumps. Efficiency raises pressure for speed. Balanced sits between them.',
		example: 'Choose Balanced for most rides.',
		photo: null
	}
];

export const GUIDED_PHOTO_STEPS = ['bikeType', 'tireWidth', 'rimInternalWidth', 'tubeType', 'surface'];
