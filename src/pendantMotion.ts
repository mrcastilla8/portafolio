import { advance, axis, tick } from "./pendulum";
import { pixels } from "./impactPixels";

type SensorAPI = { requestPermission?: () => Promise<"granted" | "denied"> };
export function connectPendant(host: HTMLElement) {
  const orientation = window.DeviceOrientationEvent as SensorAPI | undefined;
  const motion = window.DeviceMotionEvent as SensorAPI | undefined;
  const sensors =
    window.isSecureContext &&
    navigator.maxTouchPoints &&
    (orientation || motion);
  const media = matchMedia("(prefers-reduced-motion: no-preference)");
  let disposed = false;
  let stage: ReturnType<typeof simulation> | undefined;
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
      stage?.dispose();
      stage = undefined;
      return;
    }
    stage ??= simulation(host);
    if (!sensors) return;
    if (permission === "waiting")
      document.addEventListener("click", ask, { once: true, capture: true });
    if (permission === "allowed") stop ??= trackPendant(host, stage);
  }
  // Algunos navegadores exponen requestPermission incluso con acceso ya concedido.
  if (sensors && permission === "waiting" && navigator.permissions?.query) {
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
    stage?.dispose();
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

function simulation(host: HTMLElement) {
  const lateral = axis(),
    depth = axis();
  const effects = pixels(host);
  let frame = 0,
    previous = 0,
    remaining = 0,
    limit = 0.18;
  let sensorX = 0,
    sensorZ = 0;
  let grip: { id: number; x: number; y: number } | undefined;
  let visible = true;
  let pendingX = 0,
    pendingZ = 0;
  const angle = () =>
    lateral.position * limit * (1 - 0.25 * Math.max(0, depth.position));
  function paint() {
    host.style.setProperty("--swing", String(lateral.position));
    host.style.setProperty("--angle", angle() + "rad");
    host.style.setProperty("--pitch", String(depth.position));
    host.dispatchEvent(new Event("pendant-tilt"));
  }
  function integrate(time: number) {
    if (time <= previous) return;
    remaining += Math.max(0, Math.min(0.25, (time - previous) / 1000));
    previous = time;
    while (remaining >= tick) {
      remaining -= tick;
      const x = advance(lateral, !!grip),
        z = advance(depth, !!grip);
      // Esperar un paso permite reunir contactos de ejes distintos en una ráfaga.
      if (pendingX || pendingZ) {
        effects.emit(pendingX || x, pendingZ || z, angle(), depth.position);
        pendingX = pendingZ = 0;
      } else {
        pendingX = x;
        pendingZ = z;
      }
    }
  }
  function step(time: number) {
    frame = 0;
    integrate(time);
    paint();
    if (
      pendingX ||
      pendingZ ||
      [lateral, depth].some((a) => a.velocity || a.position !== a.target)
    )
      frame = requestAnimationFrame(step);
  }
  function wake() {
    if (frame || !visible || document.hidden) return;
    previous = performance.now();
    frame = requestAnimationFrame(step);
  }
  function measure() {
    const box = host.getBoundingClientRect();
    const gap = Math.min(
      box.left,
      document.documentElement.clientWidth - box.right,
    );
    limit = Math.max(
      0.04,
      Math.min(0.34, (gap - 12) / Math.max(1, host.clientHeight)),
    );
    paint();
  }
  function hover(e: PointerEvent) {
    if (grip || navigator.maxTouchPoints || e.pointerType !== "mouse") return;
    lateral.velocity +=
      e.clientX < host.getBoundingClientRect().left + host.clientWidth / 2
        ? 0.3
        : -0.3;
    wake();
  }
  function grab(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || e.pointerType === "touch") return;
    e.preventDefault();
    measure();
    host.setPointerCapture(e.pointerId);
    grip = {
      id: e.pointerId,
      x: e.clientX + lateral.position * host.clientHeight * limit * 0.7,
      y: e.clientY - depth.position * host.clientHeight * 0.25,
    };
    host.dataset.dragging = "true";
    move(e);
  }
  function move(e: PointerEvent) {
    if (!grip || e.pointerId !== grip.id) return;
    // Conservar el tiempo de cada gesto aunque varios eventos lleguen entre cuadros.
    if (frame) integrate(performance.now());
    lateral.target = clamp(
      (grip.x - e.clientX) / (host.clientHeight * limit * 0.7),
    );
    depth.target = clamp((e.clientY - grip.y) / (host.clientHeight * 0.25));
    wake();
  }
  function release(e: PointerEvent) {
    if (grip?.id !== e.pointerId) return;
    if (frame) integrate(performance.now());
    grip = undefined;
    delete host.dataset.dragging;
    lateral.target = sensorX;
    depth.target = sensorZ;
    wake();
  }
  function reset() {
    cancelAnimationFrame(frame);
    effects.clear();
    if (grip && host.hasPointerCapture(grip.id))
      host.releasePointerCapture(grip.id);
    grip = undefined;
    delete host.dataset.dragging;
    remaining = frame = pendingX = pendingZ = sensorX = sensorZ = 0;
    Object.assign(lateral, axis());
    Object.assign(depth, axis());
    paint();
  }
  function pause() {
    if (!visible || document.hidden) reset();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    pause();
  });
  observer.observe(host);
  const size = new ResizeObserver(measure);
  size.observe(host);
  window.addEventListener("resize", measure);
  document.addEventListener("visibilitychange", pause);
  host.dataset.interactive = "true";
  host.addEventListener("animationend", measure);
  host.addEventListener("pointerenter", hover);
  host.addEventListener("pointerdown", grab);
  host.addEventListener("pointermove", move);
  const ends = ["pointerup", "pointercancel", "lostpointercapture"] as const;
  for (const event of ends) host.addEventListener(event, release);
  measure();
  return {
    reset,
    orient(x: number, z: number) {
      sensorX = x;
      sensorZ = z;
      if (grip) return;
      lateral.target = x;
      depth.target = z;
      wake();
    },
    impulse(dx: number, dz: number) {
      if (grip) return;
      lateral.velocity = clamp(lateral.velocity - dx * 1.25, 11);
      depth.velocity = clamp(depth.velocity - dz * 1.35, 12);
      wake();
    },
    dispose() {
      reset();
      effects.dispose();
      observer.disconnect();
      size.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", pause);
      host.removeEventListener("animationend", measure);
      host.removeEventListener("pointerenter", hover);
      host.removeEventListener("pointerdown", grab);
      host.removeEventListener("pointermove", move);
      for (const event of ends) host.removeEventListener(event, release);
      delete host.dataset.interactive;
    },
  };
}

function trackPendant(host: HTMLElement, stage: ReturnType<typeof simulation>) {
  let baseline: Pair | undefined, gravity: Pair | undefined;
  let rotation = 0,
    lastImpulse = -Infinity,
    visible = false,
    targetX = 0,
    targetZ = 0;
  function reset() {
    baseline = gravity = undefined;
    targetX = targetZ = 0;
    lastImpulse = -Infinity;
    host.style.setProperty("--tilt", "0");
    stage.reset();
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
    stage.orient(targetX, targetZ);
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
    stage.impulse(dx, dz);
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
