import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';

export { useReducedMotion } from './prefs';

/** Whether the element is on screen; animations run only then. */
export function useInView<T extends Element>(threshold = 0.15): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/** Typed custom properties for inline styles: style={vars({ i: 2 })} sets --i. */
export function vars(values: Record<string, string | number>): CSSProperties {
  const style: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(values)) style[`--${key}`] = value;
  return style as CSSProperties;
}
