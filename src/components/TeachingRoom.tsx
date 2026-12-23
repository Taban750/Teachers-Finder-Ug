import { useEffect, useRef, useState } from 'react';

interface JitsiInstance {
  dispose(): void;
  addEventListener(name: string, listener: () => void): void;
}
interface JitsiConstructor {
  new(domain: string, options: {
    roomName: string; parentNode: HTMLElement; width: string; height: string | number;
  }): JitsiInstance;
}
declare global {
  interface Window { JitsiMeetExternalAPI?: JitsiConstructor }
}

let apiLoader: Promise<JitsiConstructor> | undefined;
function loadJitsi(): Promise<JitsiConstructor> {
  if (window.JitsiMeetExternalAPI) return Promise.resolve(window.JitsiMeetExternalAPI);
  if (!apiLoader) {
    apiLoader = new Promise<JitsiConstructor>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://meet.jit.si/external_api.js';
      script.onload = () => {
        if (window.JitsiMeetExternalAPI) resolve(window.JitsiMeetExternalAPI);
        else { script.remove(); reject(new Error('Video provider unavailable.')); }
      };
      script.onerror = () => { script.remove(); reject(new Error('Video provider unavailable.')); };
      document.head.appendChild(script);
    }).catch((error: unknown) => { apiLoader = undefined; throw error; });
  }
  return apiLoader;
}

export default function TeachingRoom({ roomName, onClose }: { roomName: string; onClose: () => void }) {
  const container = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const [error, setError] = useState('');
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    let stopped = false;
    let api: JitsiInstance | undefined;
    loadJitsi().then((Jitsi) => {
      if (stopped || !container.current) return;
      api = new Jitsi('meet.jit.si', { roomName, parentNode: container.current, width: '100%', height: '100%' });
      api.addEventListener('videoConferenceLeft', () => closeRef.current());
    }).catch(() => { if (!stopped) setError('The video provider could not load. Close the room and try again.'); });
    return () => { stopped = true; api?.dispose(); };
  }, [roomName]);
  return (
    <div role="dialog" aria-modal="true" aria-label="Online teaching room" className="fixed inset-0 z-[90] flex flex-col bg-pine-950 p-3 text-white">
      <div className="flex items-center justify-between gap-3 pb-3">
        <p className="font-bold">Online teaching room · Jitsi Meet</p>
        <button className="btn-amber" onClick={onClose}>Leave room</button>
      </div>
      {error && <p role="alert" className="mb-3">{error}</p>}
      <div ref={container} className="min-h-0 flex-1" />
    </div>
  );
}
