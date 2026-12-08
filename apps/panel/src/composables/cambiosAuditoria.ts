import type { EntidadBitacora } from '@aleacion-prima/types';

export interface CampoComparado {
  campo: string;
  antes: unknown;
  despues: unknown;
  cambiado: boolean;
}

export interface Comparacion {
  campos: CampoComparado[];
  hayAntes: boolean;
  hayDespues: boolean;
  // Unidad del insumo, para mostrar existencia y stock mínimo con ella.
  unidad?: string;
}

type Instantanea = Record<string, unknown>;

interface CamposEntidad {
  // Se muestran siempre.
  base: string[];
  // En una edición, solo si cambiaron; en una alta o baja, si tienen valor.
  extra: string[];
}

const CAMPOS_POR_ENTIDAD: Record<EntidadBitacora, CamposEntidad> = {
  usuario: {
    base: ['rol', 'areas', 'activo'],
    extra: ['name', 'email', 'contrasena'],
  },
  insumo: {
    base: ['codigo', 'nombre', 'activo', 'categoria'],
    extra: ['costo_unitario', 'existencia', 'stock_minimo'],
  },
  producto: {
    base: ['codigo', 'nombre', 'estado_disponibilidad'],
    extra: [
      'material',
      'peso',
      'existencia',
      'precio_mayoreo',
      'precio_menudeo',
      'recorrido',
      'receta',
      'publicado',
      'mostrar_cantidad',
    ],
  },
  area: {
    base: ['codigo', 'nombre', 'activo', 'tipo_area'],
    extra: [
      'orden_catalogo',
      'descripcion',
      'tarifa_mano_obra_hora',
      'costo_maquina_hora',
      'encargados',
    ],
  },
  modulo: { base: [], extra: [] },
};

const esObjeto = (valor: unknown): valor is Instantanea =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor);

const esVerdadero = (valor: unknown): boolean => valor === true || valor === 1 || valor === '1';

const texto = (valor: unknown): string | undefined =>
  typeof valor === 'string' && valor !== '' ? valor : undefined;

const aNumero = (valor: unknown): number | null => {
  if (typeof valor === 'number') return valor;
  if (typeof valor === 'string' && valor.trim() !== '') {
    const numero = Number(valor);
    return Number.isNaN(numero) ? null : numero;
  }
  return null;
};

// En una alta, un campo JSON del modelo llega como texto: se lee como objeto.
const aObjeto = (valor: unknown): Instantanea => {
  if (esObjeto(valor)) return valor;
  if (typeof valor === 'string') {
    try {
      const analizado: unknown = JSON.parse(valor);
      return esObjeto(analizado) ? analizado : {};
    } catch {
      return {};
    }
  }
  return {};
};

// Las listas de valores simples se comparan sin importar el orden (p. ej. nombres de encargados).
const normalizar = (valor: unknown): unknown => {
  if (Array.isArray(valor)) {
    const items = valor.map(normalizar);
    return items.every((i) => typeof i !== 'object' || i === null) ? [...items].sort() : items;
  }
  if (esObjeto(valor)) {
    return Object.fromEntries(
      Object.entries(valor)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([clave, v]) => [clave, normalizar(v)]),
    );
  }
  return valor;
};

const igual = (a: unknown, b: unknown): boolean =>
  JSON.stringify(normalizar(a)) === JSON.stringify(normalizar(b));

/** Agrega los campos que no existen tal cual en el registro pero sí se muestran. */
const derivar = (entidad: EntidadBitacora, datos: Instantanea, alta = false): Instantanea => {
  const derivados: Instantanea = { ...datos };

  if (entidad === 'producto') {
    // Una alta no trae la existencia (la pone la base de datos): arranca en 0.
    const existencia = aNumero(datos.existencia ?? (alta ? 0 : null));
    if (existencia !== null) {
      derivados.estado_disponibilidad = existencia > 0 ? 'Disponible' : 'Agotado';
    }
    // Material y peso viven en las especificaciones del producto.
    const especificaciones = aObjeto(datos.especificaciones);
    derivados.material ??= especificaciones.material;
    derivados.peso ??= especificaciones.peso;
  }

  if (entidad === 'area' && datos.obligatoria !== undefined && datos.obligatoria !== null) {
    derivados.tipo_area = esVerdadero(datos.obligatoria) ? 'Obligatoria' : 'Opcional';
  }

  return derivados;
};

/**
 * Arma la comparación según el módulo (`entidad`). Los campos base siempre se
 * muestran. Los extra, en una edición, solo si cambiaron; en una alta o baja
 * (un solo lado), todos los que tengan valor. Devuelve `null` si no hay nada que
 * desplegar (inicio de sesión, sesiones cerradas, cambio de módulo).
 */
export function compararCambios(
  datos: Record<string, unknown> | null | undefined,
  entidad: EntidadBitacora,
): Comparacion | null {
  const bruto = datos ?? {};
  const antes = esObjeto(bruto.antes) ? derivar(entidad, bruto.antes) : null;
  const despues = esObjeto(bruto.despues) ? derivar(entidad, bruto.despues, antes === null) : null;

  if (!antes && !despues) return null;

  // El hash nunca llega: el backend solo marca que la contraseña cambió.
  if (entidad === 'usuario' && despues?.contrasena_cambiada === true) {
    if (antes) antes.contrasena = '••••••••';
    despues.contrasena = 'Actualizada';
  }

  const { base, extra } = CAMPOS_POR_ENTIDAD[entidad];
  const ambos = antes !== null && despues !== null;

  const valor = (lado: Instantanea | null, campo: string): unknown => lado?.[campo] ?? null;
  const cambio = (campo: string): boolean =>
    ambos && !igual(valor(antes, campo), valor(despues, campo));
  const conValor = (campo: string): boolean => {
    const v = valor(antes ?? despues, campo);
    return v !== null && v !== '';
  };

  const campos: CampoComparado[] = [];

  for (const campo of base) {
    campos.push({
      campo,
      antes: valor(antes, campo),
      despues: valor(despues, campo),
      cambiado: cambio(campo),
    });
  }

  for (const campo of extra) {
    // En una alta o baja no hay "cambio": se muestra todo lo que tenga valor.
    if (ambos ? cambio(campo) : conValor(campo)) {
      campos.push({
        campo,
        antes: valor(antes, campo),
        despues: valor(despues, campo),
        cambiado: ambos,
      });
    }
  }

  if (campos.length === 0) return null;

  const unidad =
    entidad === 'insumo' ? (texto(despues?.unidad) ?? texto(antes?.unidad)) : undefined;

  return {
    hayAntes: antes !== null,
    hayDespues: despues !== null,
    campos,
    ...(unidad ? { unidad } : {}),
  };
}
