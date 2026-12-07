<script setup lang="ts">
import type { Comparacion } from '@/composables/cambiosAuditoria';
import { etiquetaCampoAuditoria, formatearValorCambio } from '@/catalogos/auditoria';

defineProps<{ comparacion: Comparacion }>();
</script>

<template>
  <div class="cambios">
    <q-card
      v-if="comparacion.hayAntes"
      flat
      bordered
      class="catalogo-tarjeta q-pa-md"
      role="group"
      aria-label="Antes"
    >
      <div class="text-caption text-secundario q-mb-xs">Antes</div>
      <dl class="campos">
        <template v-for="campo in comparacion.campos" :key="campo.campo">
          <dt class="text-secundario">{{ etiquetaCampoAuditoria(campo.campo) }}</dt>
          <dd>{{ formatearValorCambio(campo.campo, campo.antes, comparacion.unidad) }}</dd>
        </template>
      </dl>
    </q-card>

    <q-card
      v-if="comparacion.hayDespues"
      flat
      bordered
      class="catalogo-tarjeta q-pa-md"
      role="group"
      aria-label="Después"
    >
      <div class="text-caption text-secundario q-mb-xs">Después</div>
      <dl class="campos">
        <template v-for="campo in comparacion.campos" :key="campo.campo">
          <dt class="text-secundario">{{ etiquetaCampoAuditoria(campo.campo) }}</dt>
          <dd :class="{ 'text-deep-orange-9 text-weight-medium': campo.cambiado }">
            {{ formatearValorCambio(campo.campo, campo.despues, comparacion.unidad) }}
          </dd>
        </template>
      </dl>
    </q-card>
  </div>
</template>

<style scoped>
.cambios {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  padding: 4px 0 8px;
}

.campos {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 6px 16px;
  margin: 0;
  font-size: 0.875rem;
}

.campos dd {
  margin: 0;
}
</style>
