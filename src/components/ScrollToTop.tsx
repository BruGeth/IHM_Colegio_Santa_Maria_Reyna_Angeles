import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const previousRoute = useRef({ pathname, hash });

  useEffect(() => {
    const routeChanged = previousRoute.current.pathname !== pathname || previousRoute.current.hash !== hash;
    previousRoute.current = { pathname, hash };
    const anchor = hash && document.getElementById(hash.slice(1));
    if (anchor) {
      const frame = window.requestAnimationFrame(() => {
        anchor.focus({ preventScroll: true });
        anchor.scrollIntoView({ block: 'start' });
      });
      return () => window.cancelAnimationFrame(frame);
    }

    window.scrollTo(0, 0);

    if (routeChanged) {
      const timeout = window.setTimeout(() => {
        const h1 = document.querySelector<HTMLElement>('main h1');
        if (h1) {
          h1.tabIndex = -1;
          h1.focus({ preventScroll: true });
        } else {
          const main = document.querySelector<HTMLElement>('main');
          if (main) {
            main.tabIndex = -1;
            main.focus({ preventScroll: true });
          }
        }
      }, 60);
      return () => window.clearTimeout(timeout);
    }
  }, [pathname, hash]);

  return null;
};
