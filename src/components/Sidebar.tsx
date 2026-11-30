import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getLanguageDisplayName } from '../utils/languageDisplayName';
import { AddLanguage } from './AddLanguage';
import { LogoutIcon, ProfileIcon, SettingsIcon } from './NavIcons';
import { navItems } from './navItems';

// The sidebar is for computers and tablets; phones use MobileNav instead.
export function Sidebar() {
  const { enrollments, currentEnrollment, setCurrentEnrollmentId, logout } =
    useAuth();

  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-neutral-200 bg-white md:flex">
      <div className="flex items-center gap-2 px-6 py-6">
        <span className="text-xl">🌱</span>
        <span className="text-lg font-semibold text-neutral-900">SoloLang</span>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand/10 text-brand'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`
            }
          >
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-neutral-200 px-3 py-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-400">
          <SettingsIcon />
          Settings
        </div>
        <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-400">
          <ProfileIcon />
          Profile
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-neutral-600 hover:bg-neutral-100"
        >
          <LogoutIcon />
          Log out
        </button>
      </div>

      <div className="border-t border-neutral-200 p-3">
        {currentEnrollment && (
          <select
            value={currentEnrollment.id}
            onChange={(e) => setCurrentEnrollmentId(e.target.value)}
            aria-label="Language you are studying"
            className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
          >
            {enrollments.map((enrollment) => (
              <option key={enrollment.id} value={enrollment.id}>
                {getLanguageDisplayName(enrollment.language.code)}
              </option>
            ))}
          </select>
        )}
        <AddLanguage />
      </div>
    </aside>
  );
}
