import {
  ACCIONES_BITACORA,
  RESULTADOS_BITACORA,
  type AccionBitacora,
  type EntidadBitacora,
  type EventoAuditoria,
  type ResultadoBitacora,
} from '@aleacion-prima/types';
import { formatearCantidad, formatearMoneda } from '@/composables/formato';

export const ETIQUETAS_ACCION: Record<AccionBitacora, string> = {
  crear: 'Creación',
  actualizar: 'Actualización',
  eliminar: 'Eliminación',
  login: 'Inicio de sesión',
  logout: 'Cierre de sesión',
  cerrar_sesiones: 'Sesiones cerradas',
  cambiar_modulo: 'Cambio de módulo',
};

export const ETIQUETAS_RESULTADO: Record<ResultadoBitacora, string> = {
  exito: 'Éxito',
  error: 'Error',
};

export const OPCIONES_ACCION: { label: string; value: AccionBitacora | null }[] = [
  { label: 'Todas', value: null },
  ...ACCIONES_BITACORA.map((accion) => ({ label: ETIQUETAS_ACCION[accion], value: accion })),
];

export const OPCIONES_RESULTADO: { label: string; value: ResultadoBitacora | null }[] = [
  { label: 'Todos', value: null },
  ...RESULTADOS_BITACORA.map((resultado) => ({
    label: ETIQUETAS_RESULTADO[resultado],
    value: resultado,
  })),
];

const ETIQUETAS_VALOR: Partial<Record<string, Record<string, string>>> = {
  rol: {
    administrador: 'Administrador',
    ventas: 'Ventas',
    encargado: 'Encargado de área',
    cliente: 'Cliente',
  },
  categoria: { metal: 'Metal', moldeo: 'Moldeo', empaque: 'Empaque' },
};

const ENTIDADES: Record<EntidadBitacora, { nombre: string; femenino: boolean }> = {
  usuario: { nombre: 'Usuario', femenino: false },
  producto: { nombre: 'Producto', femenino: false },
  insumo: { nombre: 'Insumo', femenino: false },
  area: { nombre: 'Área', femenino: true },
  modulo: { nombre: 'Módulo', femenino: false },
};

const PARTICIPIO = { crear: 'creado', actualizar: 'actualizado', eliminar: 'eliminado' } as const;

/** Texto de la píldora: "Usuario actualizado", "Inicio de sesión", "Módulo activado"… */
export const etiquetaAccion = (
  evento: Pick<EventoAuditoria, 'accion' | 'entidad' | 'datos'>,
): string => {
  if (!evento.accion) return 'Evento';

  switch (evento.accion) {
    case 'crear':
    case 'actualizar':
    case 'eliminar': {
      const entidad = ENTIDADES[evento.entidad];
      if (!entidad) return ETIQUETAS_ACCION[evento.accion];
      const participio = PARTICIPIO[evento.accion];
      const flexion = entidad.femenino ? participio.replace(/o$/, 'a') : participio;
      return `${entidad.nombre} ${flexion}`;
    }
    case 'cambiar_modulo':
      return evento.datos?.activo === false ? 'Módulo desactivado' : 'Módulo activado';
    default:
      return ETIQUETAS_ACCION[evento.accion] ?? String(evento.accion);
  }
};

// Colores de la paleta de Quasar, aproximados a los del Figma.
const COLOR_ACCION: Record<AccionBitacora, string> = {
  crear: 'positive',
  actualizar: 'info',
  eliminar: 'blue-grey-8',
  login: 'positive',
  logout: 'blue-grey-6',
  cerrar_sesiones: 'warning',
  cambiar_modulo: 'accent',
};

/** Un error siempre sale en rojo; si no, el color depende de la acción. */
export const colorAccion = (accion: AccionBitacora, resultado: ResultadoBitacora): string =>
  resultado === 'error' ? 'negative' : COLOR_ACCION[accion];

const ETIQUETAS_CAMPO: Record<string, string> = {
  name: 'Nombre',
  nombre: 'Nombre',
  email: 'Correo',
  password: 'Contraseña',
  contrasena: 'Contraseña',
  rol: 'Rol',
  areas: 'Áreas asignadas',
  encargados: 'Encargados',
  activo: 'Activo',
  estado_disponibilidad: 'Estado',
  tipo_area: 'Tipo de área',
  codigo: 'Código',
  descripcion: 'Descripción',
  categoria: 'Categoría',
  unidad: 'Unidad',
  material: 'Material',
  peso: 'Peso',
  existencia: 'Existencia',
  stock_minimo: 'Stock mínimo',
  costo_unitario: 'Costo unitario',
  precio_mayoreo: 'Precio de mayoreo',
  precio_menudeo: 'Precio de menudeo',
  recorrido: 'Recorrido por defecto',
  receta: 'Receta de insumos',
  publicado: 'Publicado',
  mostrar_cantidad: 'Mostrar cantidad en sitio web',
  especificaciones: 'Especificaciones',
  tarifa_mano_obra_hora: 'Tarifa mano de obra / h',
  costo_maquina_hora: 'Tarifa máquina / h',
  obligatoria: 'Obligatoria',
  orden_catalogo: 'Orden en catálogo',
  segundo_factor: 'Segundo factor',
  dado_de_baja_en: 'Dado de baja el',
  modulo: 'Módulo',
};

export const etiquetaCampoAuditoria = (campo: string): string =>
  ETIQUETAS_CAMPO[campo] ?? campo.charAt(0).toUpperCase() + campo.slice(1).replace(/_/g, ' ');

const CAMPOS_MONEDA = new Set([
  'costo_unitario',
  'precio_mayoreo',
  'precio_menudeo',
  'tarifa_mano_obra_hora',
  'costo_maquina_hora',
]);
const CAMPOS_CANTIDAD = new Set(['existencia', 'stock_minimo']);
const CAMPOS_SI_NO = new Set([
  'activo',
  'publicado',
  'mostrar_cantidad',
  'obligatoria',
  'segundo_factor',
]);
const FECHA_ISO = /^\d{4}-\d{2}-\d{2}T/;

const formatoFechaEvento = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const formatoFechaValor = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatearFechaEvento = (iso: string): string =>
  formatoFechaEvento.format(new Date(iso));

/** Traduce un valor crudo de `antes` o `despues` a algo legible. */
export const formatearValorCambio = (campo: string, valor: unknown, unidad?: string): string => {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';

  if (Array.isArray(valor)) {
    if (valor.length === 0) return '—';
    return valor
      .map((item) => {
        if (typeof item === 'object' && item !== null) {
          const obj = item as Record<string, unknown>;
          if (typeof obj.nombre === 'string') return obj.nombre;
          if (typeof obj.name === 'string') return obj.name;
        }
        return formatearValorCambio(campo, item, unidad);
      })
      .join(', ');
  }

  if (typeof valor === 'object') {
    const obj = valor as Record<string, unknown>;
    if (typeof obj.nombre === 'string') return obj.nombre;
    if (typeof obj.name === 'string') return obj.name;

    return Object.entries(obj)
      .filter(([clave]) => clave !== 'id')
      .map(
        ([clave, v]) =>
          `${etiquetaCampoAuditoria(clave)}: ${formatearValorCambio(clave, v, unidad)}`,
      )
      .join(' · ');
  }

  if (typeof valor === 'string' || typeof valor === 'number') {
    const etiquetado = ETIQUETAS_VALOR[campo]?.[String(valor)];
    if (etiquetado) return etiquetado;

    if (CAMPOS_SI_NO.has(campo) && ['1', '0'].includes(String(valor))) {
      return String(valor) === '1' ? 'Sí' : 'No';
    }
    if (CAMPOS_MONEDA.has(campo)) return formatearMoneda(valor);
    if (CAMPOS_CANTIDAD.has(campo)) {
      const base = formatearCantidad(valor);
      return unidad ? `${base} ${unidad}` : base;
    }
    if (typeof valor === 'string' && FECHA_ISO.test(valor)) {
      return formatoFechaValor.format(new Date(valor));
    }
    return String(valor);
  }

  return '—';
};
