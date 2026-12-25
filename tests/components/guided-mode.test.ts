import { beforeEach, describe, expect, test } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { encodeShareCode } from '#lib/share-code.js';
import LandingPage from '../../src/routes/+page.svelte';
import Page from '../../src/routes/calculator/+page.svelte';

const WORKED_VALUES = {
	totalWeight: '75',
	bikeType: 'gravel',
	wheelSize: '622',
	rimInternalWidth: '22',
	tireWidthFront: '40',
	measuredWidthFront: '',
	tireWidthRear: '40',
	measuredWidthRear: '',
	tubeType: 'tubeless_hooked',
	surface: 'cracked_asphalt',
	conditions: 'dry',
	priority: 'balanced'
};

async function enterGuided(user: ReturnType<typeof userEvent.setup>) {
	render(Page);
	await user.click(screen.getByRole('button', { name: /Guided mode/ }));
	await screen.findByRole('heading', { name: /How much total weight/ });
}

function expectPhoto(file: string, extension = 'webp') {
	const image = document.querySelector('.guided-photo img')!;
	expect(image).not.toBeNull();
	expect(image.getAttribute('src')).toBe('/guided/' + file + '.' + extension);
	expect(image.getAttribute('alt')!.length).toBeGreaterThan(10);
	expect(document.querySelector('.guided-photo figcaption')!.textContent!.trim().length).toBeGreaterThan(
		10
	);
	expect(screen.getByText('Photo credit')).toBeInTheDocument();
}

function expectOptionPhotos() {
	const group = document.querySelector('[role="radiogroup"]')!;
	const images = Array.from(group.querySelectorAll('img.choice-photo'));
	const radios = group.querySelectorAll('input[type="radio"]');
	expect(images.length).toBe(radios.length);
	expect(images.length).toBeGreaterThan(1);
	for (const image of images) {
		expect(image.getAttribute('src')).toMatch(/^\/guided\/[a-z0-9-]+\.(webp|svg)$/);
		expect(image.getAttribute('alt')!.length).toBeGreaterThan(10);
	}
	expect(screen.getByText('Photo credits')).toBeInTheDocument();
}

async function completeWorkedExample(user: ReturnType<typeof userEvent.setup>) {
	await user.type(screen.getByLabelText(/Total weight/), '75');
	await user.click(screen.getByRole('button', { name: /^Next$/ }));

	expectOptionPhotos();
	await user.click(screen.getByRole('radio', { name: /^Gravel/ }));
	await user.click(screen.getByRole('button', { name: /^Next$/ }));

	expect(document.querySelector('.guided-photo')).toBeNull();
	expect(document.querySelectorAll('img.choice-photo').length).toBe(0);
	expect(screen.queryByText('Photo credits')).not.toBeInTheDocument();
	await user.click(screen.getByRole('radio', { name: /^700c/ }));
	await user.click(screen.getByRole('button', { name: /^Next$/ }));

	expectPhoto('tire-width');
	await user.type(screen.getByLabelText(/^Tire width \(mm\)/), '40');
	await user.click(screen.getByRole('button', { name: /^Next$/ }));

	expectPhoto('rim-internal-width', 'svg');
	await user.type(screen.getByLabelText(/Rim internal width/), '22');
	await user.click(screen.getByRole('button', { name: /^Next$/ }));

	expectOptionPhotos();
	await user.click(screen.getByRole('radio', { name: /^Tubeless Hooked rim/ }));
	await user.click(screen.getByRole('button', { name: /^Next$/ }));

	expectOptionPhotos();
	await user.click(screen.getByRole('radio', { name: /^Worn/ }));
	await user.click(screen.getByRole('button', { name: /^Next$/ }));

	expect(document.querySelector('.guided-photo')).toBeNull();
	expect(screen.getByRole('radio', { name: /^Mixed$/ })).toBeChecked();
	await user.click(screen.getByRole('radio', { name: /^Dry$/ }));
	await user.click(screen.getByRole('button', { name: /^Next$/ }));

	expect(screen.getByRole('radio', { name: /^Balanced/ })).toBeChecked();
	await user.click(screen.getByRole('button', { name: /^Calculate$/ }));
}

describe('Guided mode', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/calculator');
		window.localStorage.clear();
	});

	test('the root landing page offers links to Guided mode and Standard form', () => {
		render(LandingPage);

		expect(
			screen.getByRole('heading', { name: 'Find the right pressure for every ride.' })
		).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'Choose how to start' })).toBeInTheDocument();
		expect(screen.getByText(/Estimate front and rear tire pressure/)).toBeInTheDocument();
		expect(screen.getByText('Front and rear separately')).toBeInTheDocument();
		const guided = screen.getByRole('link', { name: /Guided mode/ });
		expect(within(guided).getByText('Recommended for beginners')).toBeInTheDocument();
		expect(guided).toHaveAttribute('href', '/calculator?mode=guided');
		const standard = screen.getByRole('link', { name: /Standard form/ });
		expect(standard).toHaveAttribute('href', '/calculator?mode=standard');
		expect(screen.queryByLabelText(/Total weight/)).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Recommended pressure' })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Saved setups' })).not.toBeInTheDocument();
		expect(window.localStorage.length).toBe(0);
	});

	test('the calculator starts in Standard form and Use Guided mode returns to step 1', async () => {
		const user = userEvent.setup();
		render(Page);

		expect(screen.getByRole('heading', { name: 'Bicycle and Road Setup' })).toBeInTheDocument();
		expect(screen.getByLabelText(/Total weight/)).toBeInTheDocument();
		expect(window.localStorage.length).toBe(0);

		await user.click(screen.getByRole('button', { name: /Use Guided mode/ }));
		const heading = await screen.findByRole('heading', {
			name: /How much total weight/
		});
		expect(heading).toHaveFocus();
		expect(screen.getByText('Step 1 of 9')).toBeInTheDocument();
		expect(window.location.search).toBe('?mode=guided');
	});

	test('the Guided mode link opens step 1 directly', async () => {
		window.history.replaceState({}, '', '/calculator?mode=guided');
		render(Page);

		const heading = await screen.findByRole('heading', {
			name: /How much total weight/
		});
		expect(heading).toHaveFocus();
		expect(screen.getByText('Step 1 of 9')).toBeInTheDocument();
	});

	test('Next is disabled until the current step required inputs are filled', async () => {
		const user = userEvent.setup();
		await enterGuided(user);

		expect(screen.getByRole('button', { name: /^Next$/ })).toBeDisabled();
		await user.type(screen.getByLabelText(/Total weight/), '75');
		expect(screen.getByRole('button', { name: /^Next$/ })).toBeEnabled();
		await user.click(screen.getByRole('button', { name: /^Next$/ }));

		const heading = await screen.findByRole('heading', { name: /What kind of bicycle/ });
		await waitFor(() => expect(heading).toHaveFocus());
		expect(screen.getByText('Step 2 of 9')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /^Next$/ })).toBeDisabled();
		await user.click(screen.getByRole('radio', { name: /^Gravel/ }));
		expect(screen.getByRole('button', { name: /^Next$/ })).toBeEnabled();
	});

	test('keeps global actions at the top and step controls in one stable bar', async () => {
		const user = userEvent.setup();
		await enterGuided(user);

		const topActions = document.querySelector<HTMLElement>('.guided-top-actions')!;
		const stepActions = document.querySelector<HTMLElement>('.guided-step-actions')!;
		const back = within(stepActions).getByRole('button', { name: /^Back$/ });
		const next = within(stepActions).getByRole('button', { name: /^Next$/ });

		expect(within(topActions).getByRole('button', { name: /^Exit$/ })).toBeInTheDocument();
		expect(within(topActions).getByRole('button', { name: /^Start over$/ })).toBeInTheDocument();
		expect(within(stepActions).queryByRole('button', { name: /^Start over$/ })).not.toBeInTheDocument();
		expect(back).toBeDisabled();
		expect(next).toBeDisabled();

		await user.type(screen.getByLabelText(/Total weight/), '75');
		await user.click(next);

		expect(document.querySelector('.guided-step-actions')).toBe(stepActions);
		expect(screen.getByRole('button', { name: /^Back$/ })).toBe(back);
		expect(back).toBeEnabled();
		expect(screen.getByRole('button', { name: /^Next$/ })).toBe(next);
	});

	test('Next checks only the current step and shows an inline error', async () => {
		const user = userEvent.setup();
		await enterGuided(user);

		const weight = screen.getByLabelText(/Total weight/);
		await user.type(weight, '999');
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		expect(document.getElementById('err-totalWeight')!.textContent!.trim()).toBe(
			'Total weight must be between 35 and 160.'
		);
		await waitFor(() => expect(weight).toHaveFocus());
		expect(screen.getByText('Step 1 of 9')).toBeInTheDocument();

		await user.clear(weight);
		await user.type(weight, '75');
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		const heading = await screen.findByRole('heading', { name: /What kind of bicycle/ });
		await waitFor(() => expect(heading).toHaveFocus());
		expect(screen.getByText('Step 2 of 9')).toBeInTheDocument();
	});

	test('the worked example reaches the results after all 9 steps', async () => {
		const user = userEvent.setup();
		await enterGuided(user);
		expect(
			screen.getByText(/This estimate is a starting pressure/)
		).toBeInTheDocument();
		await completeWorkedExample(user);

		expect(await screen.findByRole('heading', { name: 'Your result is ready' })).toBeInTheDocument();
		expect(await screen.findByText('33 psi')).toBeInTheDocument();
		expect(screen.getByText('36 psi')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Change answers/ })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Exit to standard form/ })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Start over/ })).toBeInTheDocument();
		expect(screen.getByRole('link', { name: /Read how the estimate works/ })).toHaveAttribute(
			'href',
			'/methodology'
		);
		await waitFor(() =>
			expect(screen.getByRole('heading', { name: 'Your result is ready' })).toHaveFocus()
		);
		expect(screen.getByRole('heading', { name: 'Recommended pressure' })).toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Saved setups' })).not.toBeInTheDocument();
	});

	test('guided steps hide Recommended pressure and Saved setups', async () => {
		const user = userEvent.setup();
		await enterGuided(user);

		expect(screen.queryByRole('heading', { name: 'Recommended pressure' })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Saved setups' })).not.toBeInTheDocument();

		await user.type(screen.getByLabelText(/Total weight/), '75');
		await user.click(screen.getByRole('button', { name: /^Next$/ }));

		expect(screen.queryByRole('heading', { name: 'Recommended pressure' })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: 'Saved setups' })).not.toBeInTheDocument();
	});

	test('standard form shows Saved setups', () => {
		render(Page);

		expect(screen.getByRole('heading', { name: 'Recommended pressure' })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'Saved setups' })).toBeInTheDocument();
	});

	test('narrow screens move focus to the result heading after Calculate', async () => {
		const user = userEvent.setup();
		window.matchMedia = (query) => ({
			matches: query.includes('max-width: 880px'),
			media: query,
			onchange: null,
			addEventListener() {},
			removeEventListener() {},
			addListener() {},
			removeListener() {},
			dispatchEvent() {
				return false;
			}
		});

		await enterGuided(user);
		await completeWorkedExample(user);

		await waitFor(() => expect(document.getElementById('resultsHeading')).toHaveFocus());
		expect(await screen.findByText('33 psi')).toBeInTheDocument();
	});

	test('Start over clears the inputs and returns to step 1', async () => {
		const user = userEvent.setup();
		await enterGuided(user);
		await user.type(screen.getByLabelText(/Total weight/), '75');
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		await user.click(screen.getByRole('radio', { name: /^Gravel/ }));
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		expect(screen.getByText('Step 3 of 9')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Start over/ }));
		const heading = await screen.findByRole('heading', { name: /How much total weight/ });
		await waitFor(() => expect(heading).toHaveFocus());
		expect(screen.getByText('Step 1 of 9')).toBeInTheDocument();
		expect(screen.getByLabelText(/Total weight/)).toHaveValue(null);
	});

	test('Exit shows the standard form with the answers and focuses its heading', async () => {
		const user = userEvent.setup();
		await enterGuided(user);
		await user.type(screen.getByLabelText(/Total weight/), '75');

		await user.click(screen.getByRole('button', { name: /^Exit$/ }));
		const heading = await screen.findByRole('heading', { name: 'Bicycle and Road Setup' });
		await waitFor(() => expect(heading).toHaveFocus());
		expect(screen.getByLabelText(/Total weight/)).toHaveValue(75);
		expect(screen.getByRole('button', { name: /Use Guided mode/ })).toBeInTheDocument();
	});

	test('Use Guided mode changes an active measured width input back to nominal', async () => {
		const user = userEvent.setup();
		render(Page);
		await user.type(screen.getByLabelText(/Total weight/), '75');
		await user.click(screen.getByRole('radio', { name: /^Gravel/ }));
		await user.click(screen.getByRole('radio', { name: /^700c/ }));
		await user.click(screen.getByRole('radio', { name: /Measured width/ }));
		await user.type(screen.getByLabelText(/^Measured tire width \(mm\)/), '42.5');

		await user.click(screen.getByRole('button', { name: /Use Guided mode/ }));
		await screen.findByRole('heading', { name: /How much total weight/ });
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		await screen.findByRole('heading', { name: /What kind of bicycle/ });
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		await screen.findByRole('heading', { name: /What wheel size/ });
		await user.click(screen.getByRole('button', { name: /^Next$/ }));

		await screen.findByRole('heading', { name: /What tire width/ });
		expect(screen.getByLabelText(/^Tire width \(mm\)/)).toHaveValue(null);
		expect(screen.queryByRole('radio', { name: /Measured width/ })).not.toBeInTheDocument();
	});

	test('supports a different rear width, unit toggle, and the optional rim Skip', async () => {
		const user = userEvent.setup();
		await enterGuided(user);
		await user.type(screen.getByLabelText(/Total weight/), '75');
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		await user.click(screen.getByRole('radio', { name: /^Gravel/ }));
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		await user.click(screen.getByRole('radio', { name: /^700c/ }));
		await user.click(screen.getByRole('button', { name: /^Next$/ }));

		await user.type(screen.getByLabelText(/^Tire width \(mm\)/), '40');
		await user.click(screen.getByLabelText('The rear tire width is different'));
		expect(screen.getByRole('button', { name: /^Next$/ })).toBeDisabled();
		await user.type(screen.getByLabelText(/^Rear tire width \(mm\)/), '42');
		await user.click(screen.getByRole('radio', { name: /Inches/ }));
		expect(screen.getByLabelText(/^Front tire width \(in\)/)).toHaveValue(1.57);
		expect(screen.getByLabelText(/^Rear tire width \(in\)/)).toHaveValue(1.65);

		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		await screen.findByRole('heading', { name: /rim internal width/ });
		expect(screen.getByRole('button', { name: /^Next$/ })).toBeDisabled();
		await user.click(screen.getByRole('button', { name: /^Skip$/ }));
		await screen.findByRole('heading', { name: /What is inside your tires/ });
		expect(screen.getByText('Step 6 of 9')).toBeInTheDocument();
	});

	test('Guided mode switches the weight unit to pounds', async () => {
		const user = userEvent.setup();
		await enterGuided(user);

		await user.click(screen.getByRole('radio', { name: 'Pounds' }));

		expect(screen.getByLabelText(/Total weight \(lb\)/)).toBeInTheDocument();
		expect(screen.getByText(/165 lb rider/)).toBeInTheDocument();

		await user.type(screen.getByLabelText(/Total weight \(lb\)/), '165.35');
		await user.click(screen.getByRole('button', { name: /^Next$/ }));
		await screen.findByRole('heading', { name: /What kind of bicycle/ });
	});

	test('a Share link opens the standard form directly', async () => {
		const code = encodeShareCode({
			name: 'Worked example',
			values: { ...WORKED_VALUES },
			sameTireWidth: true
		});
		window.history.replaceState({}, '', '/calculator?s=' + code);

		render(Page);

		expect(await screen.findByLabelText(/Total weight/)).toHaveValue(75);
		expect(screen.getByText('33 psi')).toBeInTheDocument();
		expect(
			screen.queryByRole('heading', { name: /How much total weight/ })
		).not.toBeInTheDocument();
	});

	test('loading a Saved setup shows its values', async () => {
		const user = userEvent.setup();
		window.localStorage.setItem(
			'presets',
			JSON.stringify({
				version: 1,
				setups: [
					{
						name: 'Saved ride',
						values: { ...WORKED_VALUES },
						sameTireWidth: true,
						tireWidthMode: 'nominal',
						tireWidthUnit: 'mm'
					}
				]
			})
		);

		render(Page);
		await user.selectOptions(await screen.findByLabelText('Saved setups'), 'Saved ride');
		await user.click(screen.getByRole('button', { name: /^Load$/ }));

		const heading = await screen.findByRole('heading', { name: 'Bicycle and Road Setup' });
		await waitFor(() => expect(heading).toHaveFocus());
		expect(screen.getByLabelText(/Total weight/)).toHaveValue(75);
		expect(screen.getByText('33 psi')).toBeInTheDocument();
	});
});
