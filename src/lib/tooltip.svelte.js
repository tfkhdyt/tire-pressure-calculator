export const tooltip = $state({ open: null });

/** @param {string} id */
export function toggleTip(id) {
	tooltip.open = tooltip.open === id ? null : id;
}

export function closeTip() {
	if (tooltip.open !== null) tooltip.open = null;
}
