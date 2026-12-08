import { describe, expect, it } from 'vitest';
import { compararCambios } from './cambiosAuditoria';

type Resultado = ReturnType<typeof compararCambios>;

const nombres = (r: Resultado): string[] | undefined => r?.campos.map((c) => c.campo);
const cambiados = (r: Resultado): string[] | undefined =>
  r?.campos.filter((c) => c.cambiado).map((c) => c.campo);

describe('compararCambios', () => {
  it('usuario: muestra rol, áreas y activo, y agrega solo lo que cambió', () => {
    const base = {
      rol: 'encargado',
      areas: ['Desmolde'],
      activo: true,
      name: 'Ana',
      email: 'ana@aleacionprima.mx',
    };

    const r = compararCambios(
      { antes: base, despues: { ...base, email: 'ana.nueva@aleacionprima.mx' } },
      'usuario',
    );

    expect(nombres(r)).toEqual(['rol', 'areas', 'activo', 'email']);
    expect(cambiados(r)).toEqual(['email']);
  });

  it('usuario: muestra rol y áreas aunque el evento no los traiga', () => {
    const r = compararCambios(
      { antes: { activo: true, name: 'Ana' }, despues: { activo: false, name: 'Ana' } },
      'usuario',
    );

    expect(nombres(r)).toEqual(['rol', 'areas', 'activo']);
    expect(cambiados(r)).toEqual(['activo']);
    expect(r?.campos[0]).toMatchObject({ antes: null, despues: null, cambiado: false });
  });

  it('usuario: marca el cambio de contraseña sin mostrar valores reales', () => {
    const r = compararCambios(
      { antes: { activo: true }, despues: { activo: true, contrasena_cambiada: true } },
      'usuario',
    );

    expect(r?.campos.find((c) => c.campo === 'contrasena')).toMatchObject({
      antes: '••••••••',
      despues: 'Actualizada',
      cambiado: true,
    });
  });

  it('insumo: agrega costo, existencia o stock mínimo solo si cambiaron, con su unidad', () => {
    const base = {
      codigo: 'INS-1',
      nombre: 'Chatarra',
      activo: true,
      categoria: 'metal',
      unidad: 'kg',
      existencia: '100.000',
      stock_minimo: '5.000',
      costo_unitario: '7.00',
    };

    const r = compararCambios(
      { antes: base, despues: { ...base, existencia: '90.000' } },
      'insumo',
    );

    expect(nombres(r)).toEqual(['codigo', 'nombre', 'activo', 'categoria', 'existencia']);
    expect(cambiados(r)).toEqual(['existencia']);
    expect(r?.unidad).toBe('kg');
  });

  it('producto: deriva el estado de la existencia y lo agrega junto con ella', () => {
    const base = {
      codigo: 'PRO-1',
      nombre: 'Disco',
      existencia: 5,
      especificaciones: { material: 'Hierro', peso: '3 kg' },
    };

    const r = compararCambios({ antes: base, despues: { ...base, existencia: 0 } }, 'producto');

    expect(nombres(r)).toEqual(['codigo', 'nombre', 'estado_disponibilidad', 'existencia']);
    expect(cambiados(r)).toEqual(['estado_disponibilidad', 'existencia']);
    expect(r?.campos[2]).toMatchObject({ antes: 'Disponible', despues: 'Agotado' });
  });

  it('producto: toma material y peso de las especificaciones', () => {
    const base = {
      codigo: 'PRO-1',
      nombre: 'Disco',
      existencia: 5,
      especificaciones: { material: 'Hierro', peso: '3 kg' },
    };

    const r = compararCambios(
      {
        antes: base,
        despues: { ...base, especificaciones: { material: 'Aluminio', peso: '3 kg' } },
      },
      'producto',
    );

    expect(cambiados(r)).toEqual(['material']);
  });

  it('área: deriva el tipo y muestra los encargados solo si cambiaron', () => {
    const base = {
      codigo: 'FUS',
      nombre: 'Fusión',
      activo: true,
      obligatoria: true,
      encargados: ['Ana', 'Beto'],
    };

    const r = compararCambios(
      { antes: base, despues: { ...base, encargados: ['Beto', 'Ana', 'Carla'] } },
      'area',
    );

    expect(nombres(r)).toEqual(['codigo', 'nombre', 'activo', 'tipo_area', 'encargados']);
    expect(cambiados(r)).toEqual(['encargados']);
    expect(r?.campos.find((c) => c.campo === 'tipo_area')?.despues).toBe('Obligatoria');
  });

  it('no marca cambio en listas con los mismos elementos en otro orden', () => {
    const base = { codigo: 'FUS', nombre: 'Fusión', activo: true, obligatoria: false };

    const r = compararCambios(
      {
        antes: { ...base, encargados: ['Ana', 'Beto'] },
        despues: { ...base, encargados: ['Beto', 'Ana'] },
      },
      'area',
    );

    expect(nombres(r)).not.toContain('encargados');
  });

  it('en una creación muestra los campos base y todos los extra con valor, sin resaltados', () => {
    const r = compararCambios(
      {
        despues: {
          codigo: 'INS-9',
          nombre: 'Nuevo',
          activo: true,
          categoria: 'metal',
          unidad: 'kg',
          existencia: '10',
        },
      },
      'insumo',
    );

    expect(r).toMatchObject({ hayAntes: false, hayDespues: true });
    expect(nombres(r)).toEqual(['codigo', 'nombre', 'activo', 'categoria', 'existencia']);
    expect(cambiados(r)).toEqual([]);
  });

  it('área: en una creación muestra todos los datos con valor, incluidos los encargados', () => {
    const r = compararCambios(
      {
        despues: {
          codigo: 'ARE3',
          nombre: 'Area de prueba 3',
          descripcion: 'En creación',
          tarifa_mano_obra_hora: 120,
          costo_maquina_hora: 96,
          obligatoria: false,
          orden_catalogo: 12,
          activo: true,
          encargados: ['Ana'],
        },
      },
      'area',
    );

    expect(nombres(r)).toEqual([
      'codigo',
      'nombre',
      'activo',
      'tipo_area',
      'orden_catalogo',
      'descripcion',
      'tarifa_mano_obra_hora',
      'costo_maquina_hora',
      'encargados',
    ]);
    expect(cambiados(r)).toEqual([]);
  });

  it('producto: en una alta lee las especificaciones como texto JSON y arranca agotado', () => {
    const r = compararCambios(
      {
        despues: {
          codigo: 'POD-P',
          nombre: 'Producto de prueba',
          especificaciones: '{"material":"Hierro gris clase 30","norma":"ASTM A48"}',
          precio_mayoreo: 200,
          precio_menudeo: 180,
        },
      },
      'producto',
    );

    expect(r?.campos.find((c) => c.campo === 'estado_disponibilidad')?.despues).toBe('Agotado');
    expect(r?.campos.find((c) => c.campo === 'material')?.despues).toBe('Hierro gris clase 30');
    expect(nombres(r)).toContain('precio_mayoreo');
    expect(cambiados(r)).toEqual([]);
  });

  it('en una eliminación solo hay "antes"', () => {
    const r = compararCambios({ antes: { codigo: 'INS-9', nombre: 'Viejo' } }, 'insumo');

    expect(r).toMatchObject({ hayAntes: true, hayDespues: false });
  });

  it('devuelve null cuando no hay cambios que mostrar', () => {
    expect(compararCambios({}, 'usuario')).toBeNull();
    expect(compararCambios(undefined, 'usuario')).toBeNull();
    expect(compararCambios({ email: 'ana@aleacionprima.mx' }, 'usuario')).toBeNull();
    expect(compararCambios({ modulo: 'ventas', activo: true }, 'modulo')).toBeNull();
    expect(compararCambios({ antes: {}, despues: {} }, 'modulo')).toBeNull();
  });
});
