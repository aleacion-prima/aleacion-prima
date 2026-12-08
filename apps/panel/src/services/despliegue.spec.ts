import { describe, expect, it, vi } from 'vitest';
import { marcarCargaCorrecta, recargarTrasDespliegue } from './despliegue';

describe('recargarTrasDespliegue', () => {
  it('recarga una sola vez aunque el archivo siga sin cargar', () => {
    const recargar = vi.fn();

    expect(recargarTrasDespliegue(sessionStorage, recargar)).toBe(true);
    expect(recargarTrasDespliegue(sessionStorage, recargar)).toBe(false);
    expect(recargar).toHaveBeenCalledTimes(1);
  });

  it('vuelve a recargar en el siguiente despliegue después de una carga correcta', () => {
    const recargar = vi.fn();
    sessionStorage.clear();

    recargarTrasDespliegue(sessionStorage, recargar);
    marcarCargaCorrecta();
    recargarTrasDespliegue(sessionStorage, recargar);

    expect(recargar).toHaveBeenCalledTimes(2);
  });
});
