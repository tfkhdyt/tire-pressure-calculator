/** @type {import('../../i18n-types.js').BaseTranslation} */
const privacy = {
	title: 'Privacy policy',
	short: {
		heading: 'In short',
		lead: 'No account or personal profile is required.',
		text: 'Calculations run in your browser. The application does not store your inputs in a database or send them to an application server.',
		claims: 'There are no cookies, no analytics, no trackers, and no third-party scripts on this site.',
		share: 'Opening a Share link sends its full query string, including the setup name and inputs, to the static host as part of the page request. Do not put private information in a setup name or Share link.'
	},
	owner: {
		heading: 'Owner and effective date',
		beforeLink: 'This site is run by Taufik Hidayat. His website is',
		link: 'hidayat.dev',
		afterLink: '.',
		effectiveDate: 'Effective date: 11 December 2026.'
	},
	onDevice: {
		heading: 'Browser storage and device features',
		intro:
			'Five features use browser storage or browser APIs. Theme, saved setups, and language choices stay on your device. Clipboard writes happen only after a click. Share links are different because their full query strings go to the static host when opened.',
		theme: {
			heading: 'Theme choice',
			text: 'The calculator has a Theme selector with System, Light, and Dark. Your choice is saved in your browser local storage under the key "theme". Each page reads it when it loads, so the pages keep the same look. The value stays on your device. To remove it, clear site data in your browser.'
		},
		saved: {
			heading: 'Saved setups',
			text: 'The calculator has a Saved setups section. When you save a setup, the inputs are saved in your browser local storage under the key "presets". The key keeps its old name so data from earlier versions still loads. The saved setup does not include the calculated result or the theme. You can load, rename, or delete a saved setup in the calculator, or remove all saved setups by clearing site data in your browser.'
		},
		share: {
			heading: 'Share codes and share links',
			beforeClear:
				'The Share button makes a Share code from one saved setup. The code holds the setup name and inputs. The code does not contain a language. A Share link puts the code in the page address and can carry lang separately. Anyone who receives the code or the link can read the setup and see the result. The application does not save the code or inputs in a database. Opening a Share link sends its full query string to the static host. Click',
			clearAll: 'Clear All',
			afterClear:
				'on the calculator to remove the s parameter from the address bar but retain lang.',
			loadBefore:
				'To load a code, open the Saved setups card and paste the code or the full link into',
			load: 'Load from Share code',
			loadAfter: '.'
		},
		language: {
			heading: 'Language choice',
			selection:
				"The Bahasa selector offers English and Bahasa Indonesia. Your choice is saved in your browser local storage under the key 'lang' only when you operate the selector.",
			override:
				'A valid ?lang=en or ?lang=id address is a temporary override. It does not replace your saved preference.',
			detection:
				'If you have not chosen a language, the site can detect your browser language automatically without storing that detection. Clear site data in your browser to remove the saved language choice.'
		},
		clipboard: {
			heading: 'Clipboard',
			text: 'Clicking Copy code or Copy link in the Share dialog writes text to your clipboard. This happens only when you click. The site does not read your clipboard.'
		}
	},
	notCollected: {
		heading: 'What this site does not do',
		items: [
			'No account or sign in is needed.',
			'No form is sent anywhere. The calculator form only recalculates the result on your device.',
			'No cookies are set or read.',
			'No analytics, trackers, or third-party scripts run on these pages.',
			'No name, email address, or other contact detail is collected.',
			'The application does not sell data or send it to an analytics service.'
		],
		closing:
			'The application has no account system or application database for accessing, correcting, exporting, or deleting your inputs. You can delete a saved setup in the calculator at any time. You can also clear site data in your browser to remove all saved setups, the theme value, and the language value, as described above. Static host request logs are separate from the application. Contact the owner with questions about those logs.'
	},
	changes: {
		heading: 'Changes to this policy',
		text: 'If this site starts collecting data, this page will be updated and the effective date above will change.'
	},
	contact: {
		heading: 'Contact',
		text: 'Questions about this policy can be sent through any of these channels:',
		items: [
			{ label: 'Email:', href: 'mailto:taufik@hidayat.dev', text: 'taufik@hidayat.dev' },
			{ label: 'Threads:', href: 'https://www.threads.com/@hidayat.dev_', text: '@hidayat.dev_' },
			{
				label: 'Instagram:',
				href: 'https://www.instagram.com/hidayat.dev_/',
				text: '@hidayat.dev_'
			}
		]
	}
};

export default privacy;
