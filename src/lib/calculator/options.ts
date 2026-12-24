import type { Component } from 'svelte';
import { Armchair, CloudRain, CloudSun, Gauge, Scale, Sun } from '@lucide/svelte';

export interface PhotoCredit {
	label: string;
	href?: string;
}

export interface OptionPhoto {
	src: string;
	alt: string;
	credit: PhotoCredit;
}

export interface ChoiceOption {
	value: string;
	title: string;
	subtitle?: string;
	icon?: Component;
	photo?: OptionPhoto;
}

export const bikeTypeOptions: ChoiceOption[] = [
	{
		value: 'gravel',
		title: 'Gravel and endurance road',
		subtitle: 'Relaxed position, drop bar',
		photo: {
			src: '/guided/bike-gravel.webp',
			alt: 'A gravel bicycle with drop handlebars parked on grass.',
			credit: {
				label: 'Glory Cycles, CC BY 2.0',
				href: 'https://commons.wikimedia.org/wiki/File:Look_765_Gravel_Bicycle.jpg'
			}
		}
	},
	{
		value: 'road_aero',
		title: 'Race road',
		subtitle: 'Aero, drop bar',
		photo: {
			src: '/guided/bike-race-road.webp',
			alt: 'A race road bicycle with drop handlebars and narrow tires.',
			credit: {
				label: 'Tx-re, CC BY-SA 3.0',
				href: 'https://commons.wikimedia.org/wiki/File:2011_GT_GTR_SERIES_4.0_Tx-re.JPG'
			}
		}
	},
	{
		value: 'hybrid',
		title: 'Upright',
		subtitle: 'Flat bar or MTB',
		photo: {
			src: '/guided/bike-upright.webp',
			alt: 'An upright hybrid bicycle with flat handlebars.',
			credit: {
				label: 'Icd, CC BY-SA 3.0',
				href: 'https://commons.wikimedia.org/wiki/File:Hybrid-bicycle-1.jpg'
			}
		}
	},
	{
		value: 'folding',
		title: 'Folding',
		subtitle: 'Compact bicycle',
		photo: {
			src: '/guided/bike-folding.webp',
			alt: 'A compact folding bicycle with small wheels.',
			credit: {
				label: 'Glurois, CC BY-SA 4.0',
				href: 'https://commons.wikimedia.org/wiki/File:Lulu_Bike_City_side_view.jpg'
			}
		}
	}
];

export const wheelSizeOptions: ChoiceOption[] = [
	{ value: '622', title: '700c / 29 in', subtitle: '622 mm' },
	{ value: '584', title: '650b / 27.5 in', subtitle: '584 mm' },
	{ value: '559', title: '26 in', subtitle: '559 mm' },
	{ value: '507', title: '24 in', subtitle: '507 mm' },
	{ value: '406', title: '20 in', subtitle: '406 mm' },
	{ value: '349', title: '16 in', subtitle: '349 mm' }
];

export const tubeTypeOptions: ChoiceOption[] = [
	{
		value: 'butyl',
		title: 'Butyl tube',
		subtitle: 'Standard tube',
		photo: {
			src: '/guided/tube-butyl.webp',
			alt: 'A bicycle rim and tire with an inner tube valve.',
			credit: {
				label: 'Glory Cycles, CC BY 2.0',
				href: 'https://commons.wikimedia.org/wiki/File:Campagnolo_Bora_Ultra_35_Rim_with_innertube_valve.jpg'
			}
		}
	},
	{
		value: 'tpu',
		title: 'TPU tube',
		subtitle: 'Light tube',
		photo: {
			src: '/guided/tube-tpu.webp',
			alt: 'A lightweight yellow TPU inner tube beside its box.',
			credit: {
				label: 'Glory Cycles, CC BY 2.0',
				href: 'https://commons.wikimedia.org/wiki/File:Pirelli_Smart_Tube.jpg'
			}
		}
	},
	{
		value: 'tubeless_hooked',
		title: 'Tubeless',
		subtitle: 'Hooked rim',
		photo: {
			src: '/guided/tube-tubeless-hooked.svg',
			alt: 'Cross-section diagram of a hooked rim with the rim hook over the tire bead.',
			credit: { label: 'Original diagram for this calculator' }
		}
	},
	{
		value: 'tubeless_hookless',
		title: 'Tubeless',
		subtitle: 'Hookless rim',
		photo: {
			src: '/guided/tube-tubeless-hookless.svg',
			alt: 'Cross-section diagram of a hookless rim with the tire bead against the straight wall.',
			credit: { label: 'Original diagram for this calculator' }
		}
	}
];

export const surfaceOptions: ChoiceOption[] = [
	{
		value: 'smooth_asphalt',
		title: 'Smooth',
		subtitle: 'Pavement',
		photo: {
			src: '/guided/surface-smooth.webp',
			alt: 'Clean, smooth asphalt with fine stone texture.',
			credit: {
				label: 'Sisters.seamless, CC0',
				href: 'https://commons.wikimedia.org/wiki/File:Grey_speckled_clean_asphalt_seamless_texture.jpg'
			}
		}
	},
	{
		value: 'cracked_asphalt',
		title: 'Worn',
		subtitle: 'Pavement',
		photo: {
			src: '/guided/surface-worn.webp',
			alt: 'Worn asphalt pavement with long cracks.',
			credit: {
				label: 'Marek Ślusarczyk, CC BY 3.0',
				href: 'https://commons.wikimedia.org/wiki/File:002_Damaged_road_surface_background_-_cracked_asphalt_blacktop_in_Spain.jpg'
			}
		}
	},
	{
		value: 'deep_holes',
		title: 'Poor',
		subtitle: 'Pavement',
		photo: {
			src: '/guided/surface-poor.webp',
			alt: 'Poor pavement with large potholes and broken patches.',
			credit: {
				label: 'Santeri Viinamäki, CC BY-SA 4.0',
				href: 'https://commons.wikimedia.org/wiki/File:Potholes_on_asphalt_road_20171023.jpg'
			}
		}
	},
	{
		value: 'rough_gravel',
		title: 'Rough',
		subtitle: 'Gravel or dirt',
		photo: {
			src: '/guided/surface-rough.webp',
			alt: 'Rough gravel and dirt road surface.',
			credit: {
				label: 'Aktiivimallikansalainen, CC0',
				href: 'https://commons.wikimedia.org/wiki/File:Gravel_road_surface_detail.jpg'
			}
		}
	}
];

export const conditionOptions: ChoiceOption[] = [
	{ value: 'dry', title: 'Dry', icon: Sun },
	{ value: 'mixed', title: 'Mixed', icon: CloudSun },
	{ value: 'wet', title: 'Wet', icon: CloudRain }
];

export const priorityOptions: ChoiceOption[] = [
	{ value: 'comfort', title: 'Comfort', subtitle: 'Absorb bumps', icon: Armchair },
	{ value: 'balanced', title: 'Balanced', subtitle: 'Comfort and speed', icon: Scale },
	{ value: 'efficiency', title: 'Efficiency', subtitle: 'Low flex for speed', icon: Gauge }
];
