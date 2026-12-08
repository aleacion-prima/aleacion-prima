import type { Rol } from '@aleacion-prima/types';

export interface ElementoMenu {
  etiqueta: string;
  ruta: string;
  icono: string;
}

export interface SeccionMenu {
  titulo?: string;
  // Si se define, la sección solo se muestra cuando ese módulo está activo.
  modulo?: string;
  elementos: ElementoMenu[];
}

const principal: SeccionMenu = {
  elementos: [
    { etiqueta: 'Tablero', ruta: '/', icono: 'dashboard' },
    { etiqueta: 'Lotes', ruta: '/lotes', icono: 'precision_manufacturing' },
  ],
};

const inventario: SeccionMenu = {
  titulo: 'Inventario',
  elementos: [
    { etiqueta: 'Insumos', ruta: '/inventario/insumos', icono: 'inventory_2' },
    { etiqueta: 'Producto terminado', ruta: '/inventario/productos', icono: 'warehouse' },
  ],
};

const catalogos: SeccionMenu = {
  titulo: 'Catálogos',
  elementos: [
    { etiqueta: 'Áreas y tarifas', ruta: '/areas', icono: 'factory' },
    { etiqueta: 'Productos', ruta: '/productos', icono: 'category' },
    { etiqueta: 'Insumos', ruta: '/insumos', icono: 'grain' },
    { etiqueta: 'Usuarios y roles', ruta: '/usuarios', icono: 'manage_accounts' },
  ],
};

const ventas: SeccionMenu = {
  titulo: 'Ventas',
  modulo: 'ventas',
  elementos: [
    { etiqueta: 'Clientes', ruta: '/clientes', icono: 'groups' },
    { etiqueta: 'Pedidos', ruta: '/pedidos', icono: 'receipt_long' },
    { etiqueta: 'Reporte de ventas', ruta: '/reportes/ventas', icono: 'bar_chart' },
    { etiqueta: 'Cotizaciones', ruta: '/cotizaciones', icono: 'request_quote' },
  ],
};

const notificaciones: SeccionMenu = {
  elementos: [
    { etiqueta: 'Notificaciones', ruta: '/notificaciones', icono: 'notifications' },
    { etiqueta: 'Auditoría', ruta: '/auditoria', icono: 'history' },
  ],
};

export const MENU_POR_ROL: Record<Rol, SeccionMenu[]> = {
  administrador: [principal, inventario, catalogos, notificaciones, ventas],
  ventas: [
    { elementos: [{ etiqueta: 'Lotes', ruta: '/lotes', icono: 'precision_manufacturing' }] },
    inventario,
    {
      titulo: 'Catálogos',
      elementos: [{ etiqueta: 'Productos', ruta: '/productos', icono: 'category' }],
    },
    ventas,
  ],
  encargado: [
    {
      elementos: [
        { etiqueta: 'Mi área', ruta: '/mi-area', icono: 'handyman' },
        { etiqueta: 'Lotes', ruta: '/lotes', icono: 'precision_manufacturing' },
      ],
    },
  ],
  cliente: [
    {
      modulo: 'ventas',
      elementos: [{ etiqueta: 'Cotizaciones', ruta: '/cotizaciones', icono: 'chat' }],
    },
  ],
};
