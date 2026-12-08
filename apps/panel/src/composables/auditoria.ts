import { computed, onMounted, reactive, ref, watch } from 'vue';
import type {
  AccionBitacora,
  EventoAuditoria,
  MetaPaginacion,
  RespuestaPaginada,
  ResultadoBitacora,
  Usuario,
} from '@aleacion-prima/types';
import { useApi } from '@/services/api';

export interface FiltrosAuditoriaUi {
  accion: AccionBitacora | null;
  resultado: ResultadoBitacora | null;
  usuario: number | null;
  desde: string;
  hasta: string;
  ocultarLogins: boolean;
}

export const construirParametros = (
  filtros: FiltrosAuditoriaUi,
  pagina: number,
): URLSearchParams => {
  const parametros = new URLSearchParams();
  if (filtros.accion) parametros.set('accion', filtros.accion);
  if (filtros.resultado) parametros.set('resultado', filtros.resultado);
  if (filtros.usuario !== null) parametros.set('usuario', String(filtros.usuario));
  if (filtros.desde) parametros.set('desde', filtros.desde);
  if (filtros.hasta) parametros.set('hasta', filtros.hasta);
  if (filtros.ocultarLogins) parametros.set('ocultar_logins', '1');
  parametros.set('page', String(pagina));
  return parametros;
};

export const useAuditoria = () => {
  const filtros = reactive<FiltrosAuditoriaUi>({
    accion: null,
    resultado: null,
    usuario: null,
    desde: '',
    hasta: '',
    ocultarLogins: false,
  });
  const pagina = ref(1);
  const eventos = ref<EventoAuditoria[]>([]);
  const meta = ref<MetaPaginacion | null>(null);
  const cargando = ref(true);
  const fallo = ref(false);
  const usuarios = ref<{ label: string; value: number | null }[]>([
    { label: 'Todos', value: null },
  ]);

  // La API rechaza con 422 un rango invertido: ni siquiera se pide.
  const rangoInvalido = computed(
    () => filtros.desde !== '' && filtros.hasta !== '' && filtros.hasta < filtros.desde,
  );
  const ultimaPagina = computed(() => meta.value?.last_page ?? 1);
  const rango = computed(() =>
    meta.value && meta.value.total > 0
      ? `${meta.value.from}–${meta.value.to} de ${meta.value.total}`
      : '',
  );

  // Una respuesta lenta de un filtro anterior no debe pisar a la más reciente.
  let ultimaSolicitud = 0;

  const cargar = async (): Promise<void> => {
    if (rangoInvalido.value) return;
    const solicitud = ++ultimaSolicitud;
    cargando.value = true;
    const { data, error } = await useApi<RespuestaPaginada<EventoAuditoria>>(
      `/bitacora?${construirParametros(filtros, pagina.value)}`,
    ).json<RespuestaPaginada<EventoAuditoria>>();
    if (solicitud !== ultimaSolicitud) return;
    cargando.value = false;

    const respuesta = error.value ? null : data.value;
    fallo.value = respuesta === null;
    eventos.value = respuesta?.data ?? [];
    meta.value = respuesta?.meta ?? null;
  };

  // Incluye usuarios dados de baja: sus eventos siguen en la bitácora.
  const cargarUsuarios = async (): Promise<void> => {
    const { data, error } = await useApi<Usuario[] | RespuestaPaginada<Usuario>>(
      '/usuarios?incluir_bajas=1',
    ).json<Usuario[] | RespuestaPaginada<Usuario>>();
    if (error.value || !data.value) return;
    const lista = Array.isArray(data.value) ? data.value : data.value.data;
    usuarios.value = [
      { label: 'Todos', value: null },
      ...lista.map((usuario) => ({ label: usuario.name, value: usuario.id })),
    ];
  };

  watch(
    () => [
      filtros.accion,
      filtros.resultado,
      filtros.usuario,
      filtros.desde,
      filtros.hasta,
      filtros.ocultarLogins,
    ],
    () => {
      // Cambiar un filtro vuelve a la primera página; si ya estaba ahí, recarga directo.
      if (pagina.value !== 1) pagina.value = 1;
      else void cargar();
    },
  );
  watch(pagina, () => void cargar());

  onMounted(() => {
    void cargar();
    void cargarUsuarios();
  });

  return {
    filtros,
    pagina,
    eventos,
    meta,
    cargando,
    fallo,
    usuarios,
    rangoInvalido,
    ultimaPagina,
    rango,
    cargar,
  };
};
