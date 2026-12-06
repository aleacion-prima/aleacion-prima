import { describe, expect, it } from 'vitest';
import { MENU_POR_ROL } from './menu';

const rutasDe = (rol: keyof typeof MENU_POR_ROL): string[] =>
  MENU_POR_ROL[rol].flatMap((seccion) => seccion.elementos.map((elemento) => elemento.ruta));

describe('MENU_POR_ROL', () => {
  it('solo el administrador ve el tablero', () => {
    expect(rutasDe('administrador')).toContain('/');
    expect(rutasDe('ventas')).not.toContain('/');
    expect(rutasDe('encargado')).not.toContain('/');
  });

  it('ventas empieza por lotes', () => {
    expect(rutasDe('ventas')[0]).toBe('/lotes');
  });
});
