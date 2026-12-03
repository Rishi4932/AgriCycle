import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Command, Leaf, Moon, Search, Sun } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import { useUI } from '../../store/useUI';

const journeyPaths = ['/story', '/metrics', '/explore', '/story', '/architecture', '/advisor', '/impact', '/scale'];
const routeLabels = [
  ['/', 'nav.home'], ['/story', 'nav.story'], ['/metrics', 'nav.metrics'], ['/explore', 'nav.explore'],
  ['/advisor', 'nav.advisor'], ['/impact', 'nav.impact'], ['/architecture', 'nav.architecture'], ['/scale', 'nav.scale'], ['/case-study', 'nav.caseStudy'],
];

function CommandPalette({ close }: { close: () => void }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const results = useMemo(() => routeLabels.filter(([, key]) => t(key).toLowerCase().includes(query.toLowerCase())), [query, t]);
  return (
    <div className="palette-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
      <section className="palette" role="dialog" aria-modal="true" aria-label={t('actions.search')}>
        <label className="sr-only" htmlFor="command-search">{t('actions.search')}</label>
        <input id="command-search" autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder={t('actions.search')} onKeyDown={event => { if (event.key === 'Escape') close(); }} />
        <div className="palette-list">
          {results.map(([path, key]) => <Link key={path} to={path} onClick={close}><Search size={15} aria-hidden="true" />{t(key)}<ArrowUpRight size={13} aria-hidden="true" /></Link>)}
          {!results.length && <p className="muted">No matching page</p>}
        </div>
      </section>
    </div>
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const location = useLocation();
  const offline = useUI(state => state.offline);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrollStep, setScrollStep] = useState<number | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try { return localStorage.getItem('agricycle-theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('agricycle-theme', theme); } catch { return; }
  }, [theme]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPaletteOpen(open => !open); }
      if (event.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    setScrollStep(null);
    if (!('IntersectionObserver' in window)) return;
    const routeSteps: Record<string, number[]> = {
      '/': [0, 0, 0, 5, 6, 7], '/story': [0, 3, 0, 3, 5], '/metrics': [1, 1], '/explore': [2],
      '/advisor': [5], '/impact': [6], '/architecture': [4], '/scale': [7, 7, 7], '/case-study': [7],
    };
    const routeStep = location.pathname === '/case-study' ? 7 : Math.max(0, journeyPaths.indexOf(location.pathname));
    let sectionObserver: IntersectionObserver | undefined;
    const attachSections = () => {
      const sections = [...document.querySelectorAll<HTMLElement>('#main-content > section, #main-content > div > section')];
      if (!sections.length) return false;
      sections.forEach((section, index) => { section.dataset.journeyStep = String(routeSteps[location.pathname]?.[index] ?? routeStep); });
      sectionObserver = new IntersectionObserver(entries => {
        const current = entries.filter(entry => entry.isIntersecting).sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
        if (current) setScrollStep(Number((current.target as HTMLElement).dataset.journeyStep));
      }, { rootMargin: '-30% 0px -55% 0px', threshold: [0, .15, .4, .7] });
      sections.forEach(section => sectionObserver?.observe(section));
      return true;
    };
    if (attachSections()) return () => sectionObserver?.disconnect();
    const main = document.getElementById('main-content');
    if (!main || !('MutationObserver' in window)) return;
    const mutationObserver = new MutationObserver(() => { if (attachSections()) mutationObserver.disconnect(); });
    mutationObserver.observe(main, { childList: true, subtree: true });
    return () => { mutationObserver.disconnect(); sectionObserver?.disconnect(); };
  }, [location.pathname]);

  const routeStep = location.pathname === '/case-study' ? 7 : Math.max(0, journeyPaths.indexOf(location.pathname));
  const step = scrollStep ?? routeStep;
  return (
    <>
      <a className="sr-only" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="header-main">
          <Link className="brand" to="/" aria-label="AgriCycle home"><span className="brand-mark"><Leaf size={17} aria-hidden="true" /></span>AgriCycle</Link>
          <nav className="main-nav" aria-label="Main navigation">
            {routeLabels.filter(([path]) => ['/', '/story', '/advisor', '/explore', '/impact', '/case-study'].includes(path)).map(([path, key]) => <NavLink key={path} to={path} end={path === '/'}>{t(key)}</NavLink>)}
          </nav>
          <div className="header-actions">
            {offline && <span className="offline-chip" role="status">{t('actions.offline')}</span>}
            <button className="icon-control" type="button" title={t('actions.search')} aria-label={`${t('actions.search')} (Ctrl+K)`} onClick={() => setPaletteOpen(true)}><Command size={15} /></button>
            <button className="language-control" type="button" aria-label="Switch language" onClick={() => void i18n.changeLanguage(i18n.language === 'en' ? 'hi' : 'en')}>{i18n.language === 'en' ? 'HI' : 'EN'}</button>
            <button className="icon-control" type="button" title={theme === 'dark' ? 'Use light theme' : 'Use dark theme'} aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'} onClick={() => setTheme(value => value === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}</button>
          </div>
        </div>
        <nav className="journey" aria-label="Project roadmap">
          <div className="journey-inner">
            {journeyPaths.map((path, index) => <Link key={`${index}-${path}`} to={path} aria-current={index === step ? 'step' : undefined}><span>{t(`journey.${index}`)}</span></Link>)}
          </div>
        </nav>
      </header>
      <main id="main-content">{children}</main>
      <footer className="site-footer">
        <p>{t('disclaimer')}</p>
        <p><Link to="/case-study">AgriCycle case study</Link><br />The Living Loop: Farm → AI guidance → Local processing → Useful product → Circular economy</p>
      </footer>
      {paletteOpen && <CommandPalette close={() => setPaletteOpen(false)} />}
    </>
  );
}