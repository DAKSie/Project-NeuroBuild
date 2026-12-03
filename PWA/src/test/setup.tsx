import { vi } from 'vitest';

// Tests never reach the icon API.
vi.mock('@iconify/react', () => ({
  Icon: ({ icon }: { icon: string }) => <svg data-icon={icon} />,
  loadIcons: vi.fn(),
  addAPIProvider: vi.fn(),
  _api: { setFetch: vi.fn() },
}));
