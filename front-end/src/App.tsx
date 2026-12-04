import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { StatePanel } from './components/StatePanel';

/** Add a feature: create pages/<Name>.tsx, add a lazy route here and a NAV_ITEMS entry. */
const Home = lazy(() => import('./pages/Home'));
const Timeline = lazy(() => import('./pages/Timeline'));
const Exhibitions = lazy(() => import('./pages/Exhibitions'));
const Copilot = lazy(() => import('./pages/Copilot'));
const Detective = lazy(() => import('./pages/Detective'));
const Game = lazy(() => import('./pages/Game'));
const ProductList = lazy(() => import('./pages/ProductList'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Passport = lazy(() => import('./pages/Passport'));
const NotFound = lazy(() => import('./pages/NotFound'));

export function App() {
  return (
    <Layout>
      <Suspense fallback={<div className="container section"><StatePanel /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/exhibitions" element={<Exhibitions />} />
          <Route path="/copilot" element={<Copilot />} />
          <Route path="/detective" element={<Detective />} />
          <Route path="/game" element={<Game />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/passport" element={<Passport />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
