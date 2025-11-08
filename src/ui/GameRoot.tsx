import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import dynamic from 'next/dynamic';

const startGame = async (parent: HTMLElement) => {
  const { createGame } = await import('@/game/main');
  return createGame(parent);
};

export default function GameRoot() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    let destroy: (() => void) | null = null;
    startGame(ref.current).then((d) => { destroy = d; setReady(true); });
    return () => { if (destroy) destroy(); };
  }, []);

  useEffect(() => {
    if (ready) {
      gsap.fromTo('.ui-panel', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' });
    }
  }, [ready]);

  return (
    <div className="game-shell">
      <div ref={ref} style={{ width: '100%', height: '100%' }} />
      <div className="overlay-ui">
        <div className="hud">
          <div className="bar"><div id="hp-bar" className="bar-fill" style={{ width: '100%', background: 'linear-gradient(90deg,#ef4444,#f59e0b)'}}/></div>
          <div className="bar"><div id="st-bar" className="bar-fill" style={{ width: '100%', background: 'linear-gradient(90deg,#22c55e,#16a34a)'}}/></div>
        </div>
        <div className="ui-panel" id="inventory-panel" style={{ display: 'none' }}>
          <h3 style={{margin:"6px 0 10px"}}>Inventory</h3>
          <div className="inventory-grid" id="inventory-grid" />
        </div>
        <div className="dialogue" id="dialogue" style={{ display: 'none' }}>
          <div id="dialogue-text"></div>
          <div className="dialogue-choices" id="dialogue-choices"></div>
        </div>
        <div className="toast" id="toast" style={{ display: 'none' }}></div>
      </div>
    </div>
  );
}
