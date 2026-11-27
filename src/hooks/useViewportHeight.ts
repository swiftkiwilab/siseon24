import { useEffect, useState } from 'react';

export function useViewportHeight() {
  const get = () => (typeof window === 'undefined' ? 800 : (window.visualViewport?.height ?? window.innerHeight));
  const [h, setH] = useState(get);
  useEffect(() => {
    const on = () => setH(get());
    window.addEventListener('resize', on);
    window.visualViewport?.addEventListener('resize', on);
    return () => {
      window.removeEventListener('resize', on);
      window.visualViewport?.removeEventListener('resize', on);
    };
  }, []);
  return h;
}
