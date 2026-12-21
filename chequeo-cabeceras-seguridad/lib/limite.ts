/** Límite de uso por IP en memoria. Es "mejor esfuerzo": en serverless cada instancia tiene su propio contador. */
export function crearLimitador(max: number, ventanaMs: number, ahora: () => number = Date.now) {
  const golpes = new Map<string, number[]>();
  return function permitir(clave: string): boolean {
    const t = ahora();
    const recientes = (golpes.get(clave) ?? []).filter((x) => t - x < ventanaMs);
    if (recientes.length >= max) {
      golpes.set(clave, recientes);
      return false;
    }
    recientes.push(t);
    golpes.set(clave, recientes);
    if (golpes.size > 5000) {
      for (const [k, v] of golpes) if (!v.some((x) => t - x < ventanaMs)) golpes.delete(k);
    }
    return true;
  };
}
