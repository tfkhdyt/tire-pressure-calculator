export function registerServiceWorker(): void {
	if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
	if (import.meta.env.DEV) return;
	if (window.location.protocol === 'file:') return;

	const register = () => {
		navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
			// A failed registration must not block the calculator.
		});
	};

	if (document.readyState === 'complete') {
		register();
	} else {
		window.addEventListener('load', register, { once: true });
	}
}
