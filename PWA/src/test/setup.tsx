import { vi } from 'vitest';

// jsdom has no canvas.
vi.mock('canvas-confetti', () => ({ default: Object.assign(vi.fn(), { reset: vi.fn() }) }));

// Tests never reach the icon API.
vi.mock('@iconify/react', () => ({
  Icon: ({ icon }: { icon: string }) => <svg data-icon={icon} />,
  loadIcons: vi.fn(),
  addAPIProvider: vi.fn(),
  _api: { setFetch: vi.fn() },
}));
