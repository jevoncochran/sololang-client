import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getLanguageDisplayName } from '../utils/languageDisplayName';
import { AddLanguage } from './AddLanguage';
import { LogoutIcon, MenuIcon } from './NavIcons';
import { navItems } from './navItems';

const tabClass =
  'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium';

/**
 * Navigation for phones: a bar of the main destinations along the bottom of the screen, where a
 * thumb reaches, plus a Menu button that opens a sheet with the language switcher and log out.
 * It is hidden from tablet width up, where the sidebar takes over.
 */
export function MobileNav() {
  const { enrollments, currentEnrollment, setCurrentEnrollmentId, logout } =
    useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${tabClass} ${isActive ? 'text-brand' : 'text-neutral-500'}`
            }
          >
            <Icon />
            {label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-haspopup="dialog"
          className={`${tabClass} text-neutral-500`}
        >
          <MenuIcon />
          Menu
        </button>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-white px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-base font-semibold text-neutral-900">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="min-h-11 rounded-md px-3 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
              >
                Close
              </button>
            </div>

            {currentEnrollment && (
              <div>
                <label
                  htmlFor="mobile-language"
                  className="mb-1 block text-xs font-medium text-neutral-500"
                >
                  Language you are studying
                </label>
                <select
                  id="mobile-language"
                  value={currentEnrollment.id}
                  onChange={(e) => {
                    setCurrentEnrollmentId(e.target.value);
                    setMenuOpen(false);
                  }}
                  className="min-h-11 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-base font-medium text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
                >
                  {enrollments.map((enrollment) => (
                    <option key={enrollment.id} value={enrollment.id}>
                      {getLanguageDisplayName(enrollment.language.code)}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <AddLanguage />

            <button
              type="button"
              onClick={logout}
              className="mt-4 flex min-h-11 w-full items-center gap-3 rounded-md border-t border-neutral-200 px-3 pt-3 text-left text-sm font-medium text-neutral-600 hover:bg-neutral-100"
            >
              <LogoutIcon />
              Log out
            </button>
          </div>
        </div>
      )}
    </>
  );
}
