import { useEffect, useRef, useState } from 'react';
import { pullCurve, pullDistance, pullPosition, READY_DISTANCE } from '../lib/pullRefresh';

type PullState = { distance: number; position: number; dragging: boolean; refreshing: boolean };
const REST: PullState = { distance: 0, position: 0.5, dragging: false, refreshing: false };

function canStartPull(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  if (target.closest('input, textarea, select, [contenteditable], [role="dialog"], [data-pull-refresh-ignore]')) return false;
  for (let element: Element | null = target; element && element !== document.body; element = element.parentElement) {
    const overflow = window.getComputedStyle(element).overflowY;
    if ((overflow === 'auto' || overflow === 'scroll') && element.scrollHeight > element.clientHeight + 1) return false;
  }
  return true;
}

export default function PullToRefresh() {
  const [pull, setPull] = useState<PullState>(REST);
  const current = useRef<PullState>(REST);

  useEffect(() => {
    let start: { x: number; y: number } | null = null;
    let engaged = false;
    let reloadTimer: number | undefined;
    let settleFrame: number | undefined;
    const update = (next: PullState) => { current.current = next; setPull(next); };
    const stopSettling = () => {
      if (settleFrame !== undefined) window.cancelAnimationFrame(settleFrame);
      settleFrame = undefined;
    };
    const settle = () => {
      stopSettling();
      const from = current.current;
      if (from.distance < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        update(REST);
        return;
      }
      const started = performance.now();
      const frame = (time: number) => {
        const progress = Math.min(1, (time - started) / 240);
        if (progress >= 1) { settleFrame = undefined; update(REST); return; }
        update({ ...from, distance: from.distance * (1 - progress) ** 3, dragging: false });
        settleFrame = window.requestAnimationFrame(frame);
      };
      settleFrame = window.requestAnimationFrame(frame);
    };
    const cancel = () => {
      start = null;
      engaged = false;
      if (!current.current.refreshing) settle();
    };
    const onStart = (event: TouchEvent) => {
      if (current.current.refreshing || event.touches.length !== 1 || window.scrollY > 1 || !canStartPull(event.target)) return;
      stopSettling();
      update(REST);
      start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      engaged = false;
    };
    const onMove = (event: TouchEvent) => {
      if (!start || current.current.refreshing) return;
      if (event.touches.length !== 1 || window.scrollY > 1) { cancel(); return; }
      const touch = event.touches[0];
      const dy = touch.clientY - start.y;
      const dx = touch.clientX - start.x;
      if (!engaged) {
        if (dy < -5 || (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy))) { cancel(); return; }
        if (dy < 2 || dy <= Math.abs(dx)) return;
        engaged = true;
      }
      if (event.cancelable) event.preventDefault();
      const distance = pullDistance(dy);
      const position = pullPosition(touch.clientX, window.innerWidth);
      update({ distance, position, dragging: true, refreshing: false });
    };
    const onEnd = () => {
      if (!start) return;
      const shouldRefresh = engaged && current.current.distance >= READY_DISTANCE;
      start = null;
      engaged = false;
      if (shouldRefresh) {
        update({ ...current.current, distance: READY_DISTANCE, dragging: false, refreshing: true });
        reloadTimer = window.setTimeout(() => window.location.reload(), 300);
      } else settle();
    };
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', cancel);
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', cancel);
      stopSettling();
      if (reloadTimer !== undefined) window.clearTimeout(reloadTimer);
    };
  }, []);

  const height = 20 + pull.distance * 0.9;
  const depth = 10 + pull.distance * 0.9;
  const ready = pull.distance >= READY_DISTANCE;
  const visible = pull.distance > 1 || pull.refreshing;
  const path = pullCurve(pull.distance, pull.position);

  return (
    <div className={`pull-refresh ${pull.dragging ? 'is-dragging' : ''} ${visible ? 'is-visible' : ''}`}>
      <svg aria-hidden="true" className="pull-refresh-curve" viewBox={`0 0 400 ${height}`} preserveAspectRatio="none" style={{ height }}>
        <path d={path} />
      </svg>
      <div aria-hidden="true" className={`pull-refresh-badge ${pull.refreshing ? 'is-refreshing' : ''}`}
        style={{ left: `${pull.position * 100}%`, top: Math.max(0, depth - 22), opacity: visible ? 1 : 0 }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: `rotate(${ready ? 180 : Math.round(pull.distance / READY_DISTANCE * 180)}deg)` }}>
          <path d="M12 4v15m-6-6 6 6 6-6" />
        </svg>
        <span>{pull.refreshing ? 'Refreshing' : ready ? 'Release to refresh' : 'Pull to refresh'}</span>
      </div>
      <span className="sr-only" role="status">{pull.refreshing ? 'Refreshing page' : ''}</span>
    </div>
  );
}
