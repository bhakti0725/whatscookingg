'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { goTo } from '@/lib/navigate';
import { logout } from '@/store/auth-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/insights', label: 'Insights' },
];

export default function Navbar() {
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const [failed, setFailed] = useState(false);

  async function handleLogout() {
    setFailed(false);
    const result = await dispatch(logout());
    if (logout.fulfilled.match(result)) goTo('/login');
    else setFailed(true);
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <span style={{ height: '40%' }} />
            <span style={{ height: '70%' }} />
            <span style={{ height: '100%' }} />
            <span style={{ height: '55%' }} />
          </span>
          Pulse
        </div>
        <nav className="nav-links" aria-label="Main">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`nav-link${pathname === href ? ' active' : ''}`}
              aria-current={pathname === href ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
          {user && <span className="nav-user">{user.username}</span>}
          <button type="button" className="nav-link logout" onClick={handleLogout}>
            {failed ? 'Try log out again' : 'Log out'}
          </button>
        </nav>
      </div>
    </header>
  );
}
