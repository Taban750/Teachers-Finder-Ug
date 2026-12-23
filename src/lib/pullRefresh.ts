export const READY_DISTANCE = 72;
const MAX_DISTANCE = 150;

export function pullDistance(deltaY: number) {
  return MAX_DISTANCE * (1 - Math.exp(-Math.max(0, deltaY - 8) / 170));
}

export function pullPosition(x: number, viewportWidth: number) {
  return Math.max(0.22, Math.min(0.78, x / Math.max(1, viewportWidth)));
}

export function pullCurve(distance: number, position: number) {
  const center = position * 400;
  const depth = 10 + distance * 0.9;
  return `M0 0 H400 V10 C${center + (400 - center) * 0.45} 10 ${center + 32} ${depth} ${center} ${depth} C${center - 32} ${depth} ${center * 0.55} 10 0 10 Z`;
}
