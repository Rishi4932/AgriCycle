import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import SiteLayout from './components/layout/SiteLayout';

const Home = lazy(() => import('./pages/Home'));
const Story = lazy(() => import('./pages/Story'));
const Metrics = lazy(() => import('./pages/Metrics'));
const Explore = lazy(() => import('./pages/Explore'));
const Advisor = lazy(() => import('./pages/Advisor'));
const Impact = lazy(() => import('./pages/Impact'));
const Architecture = lazy(() => import('./pages/Architecture'));
const Scale = lazy(() => import('./pages/Scale'));
const CaseStudy = lazy(() => import('./pages/CaseStudy'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <SiteLayout>
      <Suspense fallback={<div className="route-loading" role="status">Loading AgriCycle...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/story" element={<Story />} />
          <Route path="/metrics" element={<Metrics />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/advisor" element={<Advisor />} />
          <Route path="/impact" element={<Impact />} />
          <Route path="/architecture" element={<Architecture />} />
          <Route path="/scale" element={<Scale />} />
          <Route path="/case-study" element={<CaseStudy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </SiteLayout>
  );
}