export function descargarBytes(bytes: Uint8Array, nombre: string, tipo = "application/pdf") {
  const copia = new Uint8Array(bytes);
  const url = URL.createObjectURL(new Blob([copia], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function sinExtension(nombre: string): string {
  return nombre.replace(/\.pdf$/i, "");
}

/** Cede el hilo para que la interfaz pueda repintar la barra de progreso. */
export const respirar = () => new Promise<void>((r) => setTimeout(r, 0));
