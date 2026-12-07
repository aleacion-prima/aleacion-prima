import { describe, expect, it } from 'vitest';
import {
  colorAccion,
  etiquetaAccion,
  etiquetaCampoAuditoria,
  formatearValorCambio,
} from './auditoria';

describe('etiquetaAccion', () => {
  it('conjuga la entidad con su género', () => {
    expect(etiquetaAccion({ accion: 'actualizar', entidad: 'usuario', datos: {} })).toBe(
      'Usuario actualizado',
    );
    expect(etiquetaAccion({ accion: 'crear', entidad: 'area', datos: {} })).toBe('Área creada');
    expect(etiquetaAccion({ accion: 'eliminar', entidad: 'insumo', datos: {} })).toBe(
      'Insumo eliminado',
    );
  });

  it('distingue activar de desactivar un módulo', () => {
    expect(
      etiquetaAccion({ accion: 'cambiar_modulo', entidad: 'modulo', datos: { activo: true } }),
    ).toBe('Módulo activado');
    expect(
      etiquetaAccion({ accion: 'cambiar_modulo', entidad: 'modulo', datos: { activo: false } }),
    ).toBe('Módulo desactivado');
  });

  it('usa la etiqueta de la acción para sesiones', () => {
    expect(etiquetaAccion({ accion: 'login', entidad: 'usuario', datos: {} })).toBe(
      'Inicio de sesión',
    );
    expect(etiquetaAccion({ accion: 'logout', entidad: 'usuario', datos: {} })).toBe(
      'Cierre de sesión',
    );
    expect(etiquetaAccion({ accion: 'cerrar_sesiones', entidad: 'usuario', datos: {} })).toBe(
      'Sesiones cerradas',
    );
  });
});

describe('colorAccion', () => {
  it('un error siempre sale con el mismo color, sin importar la acción', () => {
    expect(colorAccion('login', 'error')).toBe(colorAccion('actualizar', 'error'));
    expect(colorAccion('login', 'error')).not.toBe(colorAccion('login', 'exito'));
  });
});

describe('etiquetaCampoAuditoria', () => {
  it('traduce los campos conocidos y presenta legible el resto', () => {
    expect(etiquetaCampoAuditoria('stock_minimo')).toBe('Stock mínimo');
    expect(etiquetaCampoAuditoria('contrasena')).toBe('Contraseña');
    expect(etiquetaCampoAuditoria('campo_desconocido')).toBe('Campo desconocido');
  });
});

describe('formatearValorCambio', () => {
  it('traduce vacíos, booleanos y 1/0 de los campos Sí/No', () => {
    expect(formatearValorCambio('peso', null)).toBe('—');
    expect(formatearValorCambio('peso', '')).toBe('—');
    expect(formatearValorCambio('activo', true)).toBe('Sí');
    expect(formatearValorCambio('activo', false)).toBe('No');
    expect(formatearValorCambio('activo', 1)).toBe('Sí');
    expect(formatearValorCambio('publicado', '0')).toBe('No');
  });

  it('traduce rol y categoría a su etiqueta', () => {
    expect(formatearValorCambio('rol', 'encargado')).toBe('Encargado de área');
    expect(formatearValorCambio('categoria', 'metal')).toBe('Metal');
  });

  it('une listas con coma y usa el nombre de los objetos', () => {
    expect(formatearValorCambio('areas', ['Desmolde', 'Granallado'])).toBe('Desmolde, Granallado');
    expect(
      formatearValorCambio('recorrido', [
        { id: 1, nombre: 'Moldeo' },
        { id: 2, nombre: 'Fusión' },
      ]),
    ).toBe('Moldeo, Fusión');
    expect(formatearValorCambio('areas', [])).toBe('—');
  });

  it('agrega la unidad solo a existencia y stock mínimo', () => {
    expect(formatearValorCambio('existencia', '90', 'kg')).toMatch(/ kg$/);
    expect(formatearValorCambio('nombre', 'Chatarra', 'kg')).toBe('Chatarra');
  });
});
