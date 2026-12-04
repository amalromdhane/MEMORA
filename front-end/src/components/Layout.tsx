import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '@/core/nav';
import { useUsingMock } from '@/core/api';
import { ThemeToggle } from './ThemeToggle';

const TITLES: Record<string, string> = Object.fromEntries(NAV_ITEMS.map(i => [i.path, i.label]));

export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const mock = useUsingMock();
  const { pathname, hash } = useLocation();

  // Close the mobile menu, scroll to top (or to #hash targets handled by pages), and set the tab title.
  useEffect(() => {
    setOpen(false);
    if (!hash) window.scrollTo(0, 0);
    const name = TITLES[pathname] ?? (pathname.startsWith('/products/') ? 'Product' : pathname === '/' ? '' : 'Not found');
    document.title = name ? `${name} · HUMANITY 2046` : 'HUMANITY 2046';
  }, [pathname, hash]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="container bar">
          <Link to="/" className="brand" aria-label="HUMANITY 2046, home"><span className="brand-mark" aria-hidden="true" />HUMANITY <strong>2046</strong></Link>
          <nav id="site-nav" aria-label="Main" className={open ? 'open' : ''}>
            {NAV_ITEMS.map(item => (
              <NavLink key={item.path} to={item.path} className={({ isActive }) => (isActive ? 'active' : '')}>{item.label}</NavLink>
            ))}
          </nav>
          <div className="tools">
            <ThemeToggle />
            <button className="btn menu-btn" type="button" aria-controls="site-nav" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Close' : 'Menu'}</button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <Link to="/" className="brand">HUMANITY <strong>2046</strong></Link>
            <p className="muted flush">Museum of the near future</p>
          </div>
          <nav aria-label="Museum directory">
            {NAV_ITEMS.map(item => <NavLink key={item.path} to={item.path}>{item.label}</NavLink>)}
          </nav>
          <span className={`badge ${mock ? 'warn' : 'ok'}`}>{mock ? 'Demo data' : 'Live backend'}</span>
        </div>
      </footer>
    </>
  );
}
