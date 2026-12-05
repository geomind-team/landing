import type { ReactNode } from 'react';

/** A browser window that opens (tilts flat) when it scrolls into view. */
export function Frame({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="frame">
      <div className="frame-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{url}</span>
      </div>
      <div className="frame-body">{children}</div>
    </div>
  );
}
