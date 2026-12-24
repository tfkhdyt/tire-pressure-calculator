export const tooltip: { open: string | null } = $state({ open: null });

export function toggleTip(id: string): void {
	tooltip.open = tooltip.open === id ? null : id;
}

export function closeTip(): void {
	if (tooltip.open !== null) tooltip.open = null;
}
