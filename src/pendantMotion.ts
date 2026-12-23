type SensorAPI = { requestPermission?: () => Promise<"granted" | "denied"> };
export function connectPendant(host: HTMLElement) {
  const orientation = window.DeviceOrientationEvent as SensorAPI | undefined;
  const motion = window.DeviceMotionEvent as SensorAPI | undefined;
  if (
    !window.isSecureContext ||
    !navigator.maxTouchPoints ||
    !(orientation || motion)
  )
    return;
  const media = matchMedia("(prefers-reduced-motion: no-preference)");
  let disposed = false;
  let stop: (() => void) | undefined;
  let permission: "waiting" | "pending" | "allowed" | "denied" =
    orientation?.requestPermission || motion?.requestPermission
      ? "waiting"
      : "allowed";

  async function ask() {
    if (permission !== "waiting" || !media.matches) return;
    permission = "pending";
    try {
      permission = (await requestSensors()) ? "allowed" : "denied";
    } catch {
      permission = "denied";
    }
    if (!disposed) sync();
  }
  function sync() {
    document.removeEventListener("click", ask, true);
    if (!media.matches) {
      stop?.();
      stop = undefined;
      return;
    }
    if (permission === "waiting")
      document.addEventListener("click", ask, { once: true, capture: true });
    if (permission === "allowed") stop ??= trackPendant(host);
  }
  // Algunos navegadores exponen requestPermission incluso con acceso ya concedido.
  if (permission === "waiting" && navigator.permissions?.query) {
    Promise.all(
      ["accelerometer", "gyroscope"].map(
        async (name) =>
          (await navigator.permissions.query({ name: name as PermissionName }))
            .state,
      ),
    )
      .then((states) => {
        if (
          !disposed &&
          permission === "waiting" &&
          states.every((state) => state === "granted")
        ) {
          permission = "allowed";
          sync();
        }
      })
      .catch(() => {
        /* Sin consulta de permisos, esperar al primer gesto. */
      });
  }
  media.addEventListener("change", sync);
  sync();
  return () => {
    disposed = true;
    document.removeEventListener("click", ask, true);
    media.removeEventListener("change", sync);
    stop?.();
  };
}

async function requestSensors() {
  // iOS exige que ambas solicitudes partan del mismo gesto del usuario.
  const orientation = window.DeviceOrientationEvent as SensorAPI | undefined;
  const motion = window.DeviceMotionEvent as SensorAPI | undefined;
  const [position, acceleration] = await Promise.all([
    orientation?.requestPermission?.(),
    motion?.requestPermission?.().catch(() => "denied"),
  ]);
  return orientation ? position !== "denied" : acceleration !== "denied";
}

const clamp = (n: number, max = 1) => Math.min(max, Math.max(-max, n));
const rad = Math.PI / 180;
type Pair = [number, number];
function screenAxes(x: number, y: number, angle: number): Pair {
  const c = Math.cos(angle * rad),
    s = Math.sin(angle * rad);
  return [x * c + y * s, y * c - x * s];
}

// La inclinación fija el equilibrio. Los golpes cambian la velocidad, no la posición.
function trackPendant(host: HTMLElement) {
  let baseline: Pair | undefined;
  let gravity: Pair | undefined;
  let rotation = 0,
    frame = 0,
    previous = 0,
    lastImpulse = -Infinity;
  let visible = false;
  let x = 0,
    z = 0,
    vx = 0,
    vz = 0,
    targetX = 0,
    targetZ = 0;
  function paint() {
    // Al acercarse, la figura ocupa más ancho. Reservar espacio para sus hombros.
    const swing = x * (1 - 0.25 * Math.max(0, z));
    host.style.setProperty("--swing", String(swing));
    host.style.setProperty("--pitch", String(z));
    host.dispatchEvent(new Event("pendant-tilt"));
  }
  function step(time: number) {
    frame = 0;
    const elapsed = Math.max(0, Math.min((time - previous) / 1000, 0.25));
    previous = time;
    const steps = Math.max(1, Math.ceil(elapsed * 90));
    const dt = elapsed / steps;
    for (let i = 0; i < steps; i++) {
      vx += ((targetX - x) * 68 - 4.2 * vx) * dt;
      vz += ((targetZ - z) * 78 - 4.6 * vz) * dt;
      x += vx * dt;
      z += vz * dt;
      if (Math.abs(x) > 1) {
        x = clamp(x);
        vx *= -0.32;
      }
      if (Math.abs(z) > 1) {
        z = clamp(z);
        vz *= -0.32;
      }
    }
    if (
      Math.abs(vx) +
        Math.abs(vz) +
        Math.abs(x - targetX) +
        Math.abs(z - targetZ) >
      0.006
    ) {
      frame = requestAnimationFrame(step);
    } else {
      x = targetX;
      z = targetZ;
      vx = vz = 0;
    }
    paint();
  }
  function wake() {
    if (frame) return;
    previous = performance.now();
    frame = requestAnimationFrame(step);
  }
  function reset() {
    cancelAnimationFrame(frame);
    baseline = gravity = undefined;
    frame = x = z = vx = vz = targetX = targetZ = 0;
    lastImpulse = -Infinity;
    host.style.setProperty("--tilt", "0");
    paint();
  }
  function angle() {
    const current = screen.orientation?.angle ?? window.orientation ?? 0;
    if (current !== rotation) {
      rotation = current;
      reset();
    }
    return current;
  }
  function orient(horizontal: number, forward: number) {
    baseline ??= [horizontal, forward];
    const nextX = clamp((horizontal - baseline[0]) * 5.6);
    const delta = forward - baseline[1];
    const nextZ = clamp(Math.atan2(Math.sin(delta), Math.cos(delta)) * 4.8);
    if (Math.abs(nextX - targetX) + Math.abs(nextZ - targetZ) < 0.035) return;
    targetX = nextX;
    targetZ = nextZ;
    host.style.setProperty("--tilt", String(targetX));
    wake();
  }
  function read({ beta, gamma }: DeviceOrientationEvent) {
    if (
      beta === null ||
      gamma === null ||
      !Number.isFinite(beta) ||
      !Number.isFinite(gamma)
    )
      return;
    const a = angle();
    const [horizontal, forward] = screenAxes(
      Math.sin(gamma * rad) * Math.cos(beta * rad),
      Math.sin(beta * rad),
      a,
    );
    // Incluir la componente normal mantiene la respuesta con el teléfono vertical.
    const pitch = Math.atan2(
      forward,
      Math.cos(beta * rad) * Math.cos(gamma * rad),
    );
    orient(horizontal, pitch);
  }
  function motion(e: DeviceMotionEvent) {
    const a = angle();
    const raw = e.accelerationIncludingGravity;
    const linear = e.acceleration;
    if (
      !window.DeviceOrientationEvent &&
      raw &&
      raw.x !== null &&
      raw.y !== null
    ) {
      orient(...screenAxes(raw.x / 9.81, raw.y / 9.81, a));
    }
    const sample = linear?.x != null && linear.z != null ? linear : raw;
    if (!sample || sample.x == null || sample.y == null || sample.z == null)
      return;
    const [side, vertical] = screenAxes(sample.x, sample.y, a);
    let dx = side,
      dz = sample.z + 0.45 * vertical;
    if (!Number.isFinite(dx + dz)) return;
    if (sample === raw) {
      gravity ??= [dx, dz];
      dx -= gravity[0];
      dz -= gravity[1];
      gravity[0] += dx * 0.16;
      gravity[1] += dz * 0.16;
    }
    if (Math.hypot(dx, dz) < 1.35 || e.timeStamp - lastImpulse < 85) return;
    lastImpulse = e.timeStamp;
    vx = clamp(vx - dx * 1.25, 11);
    vz = clamp(vz - dz * 1.35, 12);
    wake();
  }
  function sync() {
    window.removeEventListener("deviceorientation", read);
    window.removeEventListener("devicemotion", motion);
    reset();
    if (visible && !document.hidden) {
      window.addEventListener("deviceorientation", read);
      window.addEventListener("devicemotion", motion);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(host);
  document.addEventListener("visibilitychange", sync);
  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
    visible = false;
    sync();
    host.style.removeProperty("--pitch");
    host.style.removeProperty("--swing");
  };
}
