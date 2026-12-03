import { NavLink } from 'react-router-dom';

export interface NavItem {
  to: string;
  icon: string;
  label: string;
}

export function BottomNav({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Main" className="sticky bottom-0 z-10 flex border-t border-line bg-bg">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex min-h-16 flex-1 flex-col items-center justify-center text-sm no-underline ${
              isActive ? 'bg-surface font-bold text-ink underline underline-offset-4' : 'text-ink-2'
            }`
          }
        >
          <span aria-hidden="true" className="text-2xl leading-tight">
            {item.icon}
          </span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
