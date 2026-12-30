import { useCallback, useEffect, useState } from 'react';
import type { RoutePath } from '../types/store';

export function parseRouteFromHash(): RoutePath {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === '' || hash === '/') return '/';
  if (hash === '/products' || hash === '/catalogue') return '/products';
  if (hash === '/categories') return '/categories';
  if (hash === '/about') return '/about';
  if (hash === '/contact' || hash === '/store-info') return '/contact';
  if (hash === '/admin') return '/admin';
  return '/404';
}

export function useHashRoute() {
  const [route, setRoute] = useState<RoutePath>(() => parseRouteFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: RoutePath) => {
    window.location.hash = path;
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { route, navigate };
}
