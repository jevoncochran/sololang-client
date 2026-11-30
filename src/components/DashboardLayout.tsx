import { Outlet } from 'react-router-dom';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function DashboardLayout() {
  return (
    // h-dvh follows the visible screen on phones, where the address bar slides away as you scroll.
    <div className="flex h-dvh bg-neutral-50">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Topbar />
        {/* The extra bottom padding on phones keeps the last content clear of the bottom bar. */}
        <main className="flex-1 p-4 pb-24 md:p-8">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
