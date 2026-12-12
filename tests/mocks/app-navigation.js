import { vi } from 'vitest';

export const goto = vi.fn().mockResolvedValue(undefined);
export const afterNavigate = vi.fn();
