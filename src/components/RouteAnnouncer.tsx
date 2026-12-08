import { useEffect, useRef, useState, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteAnnouncerProps {
  mainRef: RefObject<HTMLElement | null>;
}

function routeKey(pathname: string): string {
  const match = pathname.match(/^\/protocol\/([^/]+)/);
  return match ? `protocol:${match[1]}` : pathname;
}

export function RouteAnnouncer({ mainRef }: RouteAnnouncerProps) {
  const location = useLocation();
  const [message, setMessage] = useState('');
  const initial = useRef(true);
  const previousKey = useRef('');

  useEffect(() => {
    const key = routeKey(location.pathname);
    if (previousKey.current === key) return;
    previousKey.current = key;

    if (initial.current) {
      initial.current = false;
      return;
    }

    mainRef.current?.focus({ preventScroll: true });
    const frame = window.requestAnimationFrame(() => setMessage(document.title));
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, mainRef]);

  return (
    <p className="visually-hidden" aria-live="polite" aria-atomic="true" data-testid="route-status">
      {message}
    </p>
  );
}
