'use client';

import { useEffect, useRef, useState } from 'react';
import { createOrbScene, type OrbSceneApi } from '../lib/orbScene';

export default function OrbWidget() {
  const [open, setOpen] = useState(false);
  const [sceneError, setSceneError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<OrbSceneApi | null>(null);

  useEffect(() => {
    if (!open || !containerRef.current) return;
    try {
      sceneRef.current = createOrbScene(containerRef.current);
      setSceneError(false);
    } catch {
      setSceneError(true);
    }
    return () => { sceneRef.current?.dispose(); sceneRef.current = null; };
  }, [open]);

  return <div className="orb-widget">
    {open && <section className="orb-card" aria-label="Interactive ULTRON orb">
      <header className="orb-card-header"><span><i/> ULTRON CORE <small>VISUAL INTERFACE</small></span><button onClick={() => setOpen(false)} aria-label="Close orb">×</button></header>
      {sceneError ? <div className="orb-fallback">3D graphics are unavailable in this browser.</div> : <div className="orb-canvas" ref={containerRef} />}
      <div className="orb-card-controls"><span>DRAG TO ROTATE · SCROLL TO ZOOM</span><div><button onClick={() => sceneRef.current?.zoomOut()} aria-label="Zoom out">−</button><button onClick={() => sceneRef.current?.zoomIn()} aria-label="Zoom in">+</button><button onClick={() => sceneRef.current?.reset()}>RESET</button></div></div>
      <p className="orb-privacy">Decorative 3D orb. Camera is not used.</p>
    </section>}
    <button className={`orb-launcher ${open ? 'orb-launcher-active' : ''}`} onClick={() => setOpen(value => !value)} aria-expanded={open} aria-label={open ? 'Close ULTRON orb' : 'Open ULTRON 3D orb'}>
      <span className="orb-launcher-icon"><i/><i/><i/></span><span>{open ? 'CLOSE CORE' : 'OPEN 3D CORE'}</span>
    </button>
  </div>;
}
