// La banda de tolerancia evita alternar proyectos al detener el gesto en un límite.
export function projectAt(progress: number, count: number, current: number) {
  if (count < 1) return -1;
  const point = Math.min(1, Math.max(0, progress)) * count;
  if (
    current >= 0 &&
    current < count &&
    point >= current - 0.035 &&
    point < current + 1.035
  )
    return current;
  return Math.min(count - 1, Math.floor(point));
}
