export const tick = 1 / 120;
export function axis() {
  return { position: 0, velocity: 0, target: 0 };
}
export type Axis = ReturnType<typeof axis>;

// El recorrido sobrante tras cruzar el límite se realiza en sentido inverso.
export function travel(a: Axis, dt: number) {
  const next = a.position + a.velocity * dt;
  if (Math.abs(next) < 1 || next * a.velocity <= 0) {
    a.position = next;
    return 0;
  }
  const incoming = a.velocity;
  a.position = 2 * Math.sign(next) - next;
  a.velocity = -incoming;
  return incoming;
}

export function advance(a: Axis, held: boolean) {
  const stiffness = held ? 200 : 74;
  const damping = held ? 9 : 4.4;
  a.velocity +=
    ((a.target - a.position) * stiffness - damping * a.velocity) * tick;
  const hit = travel(a, tick);
  if (Math.abs(a.position - a.target) + Math.abs(a.velocity) < 0.006) {
    a.position = a.target;
    a.velocity = 0;
  }
  return hit;
}

export function burst(side: number, depth: number) {
  const speed = Math.hypot(side, depth);
  if (speed < 0.65) return [0, 0];
  const total = Math.min(40, Math.round(4 + speed * 3));
  const lateral = Math.round(
    (total * Math.abs(side)) / (Math.abs(side) + Math.abs(depth)),
  );
  return [lateral, total - lateral];
}
