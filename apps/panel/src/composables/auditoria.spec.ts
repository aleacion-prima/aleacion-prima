import { describe, expect, it, vi } from 'vitest';
import { construirParametros, type FiltrosAuditoriaUi } from './auditoria';

vi.mock('@/services/api', () => ({ useApi: vi.fn() }));

const sinFiltros: FiltrosAuditoriaUi = {
  accion: null,
  resultado: null,
  usuario: null,
  desde: '',
  hasta: '',
  ocultarLogins: false,
};

describe('construirParametros', () => {
  it('sin filtros solo manda la página', () => {
    expect(construirParametros(sinFiltros, 1).toString()).toBe('page=1');
  });

  it('manda solo los filtros con valor', () => {
    const parametros = construirParametros(
      { ...sinFiltros, accion: 'login', usuario: 7, desde: '2026-11-01', hasta: '2026-11-20' },
      3,
    );

    expect(parametros.get('accion')).toBe('login');
    expect(parametros.get('usuario')).toBe('7');
    expect(parametros.get('desde')).toBe('2026-11-01');
    expect(parametros.get('hasta')).toBe('2026-11-20');
    expect(parametros.get('page')).toBe('3');
    expect(parametros.has('resultado')).toBe(false);
    expect(parametros.has('ocultar_logins')).toBe(false);
  });

  it('manda ocultar_logins=1 solo cuando el interruptor está activo', () => {
    expect(
      construirParametros({ ...sinFiltros, ocultarLogins: true }, 1).get('ocultar_logins'),
    ).toBe('1');
  });
});
