<script setup lang="ts">
import { computed, ref } from 'vue';
import type { EventoAuditoria } from '@aleacion-prima/types';
import { colorAccion, etiquetaAccion, formatearFechaEvento } from '@/catalogos/auditoria';
import { compararCambios } from '@/composables/cambiosAuditoria';
import ComparacionCambios from '@/components/auditoria/ComparacionCambios.vue';

const props = defineProps<{ evento: EventoAuditoria }>();

const abierto = ref(false);
// Sin antes ni después (inicio de sesión, sesiones cerradas…) la fila no se despliega.
const comparacion = computed(() => compararCambios(props.evento.datos, props.evento.entidad));

const alternar = (): void => {
  if (comparacion.value) abierto.value = !abierto.value;
};
</script>

<template>
  <tr :class="{ 'cursor-pointer': comparacion }" @click="alternar">
    <td class="text-no-wrap text-secundario">{{ formatearFechaEvento(evento.fecha) }}</td>
    <td>{{ evento.usuario?.nombre ?? '—' }}</td>
    <td>
      <q-badge
        rounded
        :color="colorAccion(evento.accion, evento.resultado)"
        :label="etiquetaAccion(evento)"
        class="q-px-sm q-py-xs text-weight-medium"
      />
    </td>
    <td>{{ evento.descripcion }}</td>
    <td class="text-right">
      <q-btn
        v-if="comparacion"
        flat
        round
        dense
        size="sm"
        :icon="abierto ? 'expand_less' : 'expand_more'"
        :aria-label="abierto ? 'Ocultar cambios' : 'Ver cambios'"
        :aria-expanded="abierto"
        @click.stop="alternar"
      />
    </td>
  </tr>
  <tr v-if="abierto && comparacion">
    <td colspan="3" />
    <td colspan="2">
      <ComparacionCambios :comparacion="comparacion" />
    </td>
  </tr>
</template>
