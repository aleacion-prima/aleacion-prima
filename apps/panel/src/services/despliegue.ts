const CLAVE = 'recargado-tras-despliegue';

export const recargarTrasDespliegue = (
  almacen: Storage = sessionStorage,
  recargar: () => void = () => window.location.reload(),
): boolean => {
  if (almacen.getItem(CLAVE)) return false;
  almacen.setItem(CLAVE, '1');
  recargar();
  return true;
};

export const marcarCargaCorrecta = (almacen: Storage = sessionStorage): void => {
  almacen.removeItem(CLAVE);
};
