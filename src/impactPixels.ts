import { burst } from "./pendulum";

export function pixels(host: HTMLElement) {
  const back = document.createElement("span"),
    front = document.createElement("span");
  back.className = "pixels behind";
  front.className = "pixels ahead";
  host.append(back, front);
  const pool: HTMLElement[] = [];
  let cursor = 0;
  function clear() {
    for (const node of pool) {
      node.getAnimations().forEach((a) => a.cancel());
      node.remove();
    }
  }
  function emit(side: number, depth: number, angle: number, pitch: number) {
    const [nx, nz] = burst(side, depth);
    const total = nx + nz;
    if (!total) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    const strength = total / 40;
    const duration = total >= 25 ? 500 : total >= 10 ? 350 : 200;
    const colors = ["var(--rust)", "var(--cream)", "var(--yellow)"];
    for (let i = 0; i < total; i++) {
      const lateral = i < nx;
      const sign = lateral ? -Math.sign(side) : Math.random() < 0.5 ? -1 : 1;
      const behind = !lateral && depth < 0;
      const dy = h * (lateral ? 0.82 : 0.74) * (1 + Math.min(0, pitch) * 0.22);
      const dx = w * sign * (lateral ? 0.39 : 0.25);
      const x = w / 2 + dx * Math.cos(angle) - dy * Math.sin(angle);
      const y = dy * Math.cos(angle) + dx * Math.sin(angle);
      const node = pool[cursor] ?? (pool[cursor] = document.createElement("i"));
      cursor = (cursor + 1) % 120;
      node.getAnimations().forEach((a) => a.cancel());
      (behind ? back : front).append(node);
      const size = 2 + Math.floor(Math.random() * 6);
      node.style.cssText =
        "width:" +
        size +
        "px;height:" +
        size +
        "px;background:" +
        colors[i % 3];
      const radius = w * (0.1 + 0.34 * strength) * (0.45 + Math.random() * 0.7);
      const vx =
        radius * sign * (lateral ? -1 : 1) * (0.35 + Math.random() * 0.65);
      const vy = radius * (Math.random() * 1.7 - 1.25);
      const scale = lateral ? 0.65 : behind ? 0.25 : 1.65;
      const frames = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
        transform:
          "translate(" +
          Math.round(x + vx * t) +
          "px," +
          Math.round(y + vy * t + radius * 0.45 * t * t) +
          "px) scale(" +
          (1 + (scale - 1) * t) +
          ")",
        opacity: Math.min(1, (1 - t) * 2),
      }));
      node.animate(frames, {
        duration: duration * (0.88 + Math.random() * 0.24),
        easing: "ease-out",
      });
    }
  }
  return {
    emit,
    clear,
    dispose() {
      clear();
      front.remove();
      back.remove();
    },
  };
}
