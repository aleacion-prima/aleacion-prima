<script setup lang="ts">
import { OPCIONES_ACCION, OPCIONES_RESULTADO } from '@/catalogos/auditoria';
import { useAuditoria } from '@/composables/auditoria';
import EstadoVacio from '@/components/comunes/EstadoVacio.vue';
import FilaAuditoria from '@/components/auditoria/FilaAuditoria.vue';

const {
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
} = useAuditoria();
</script>

<template>
  <q-page padding>
    <div class="entrada-escalonada">
      <h1 class="text-h4 q-my-none catalogo-titulo">Auditoría</h1>
      <div class="text-secundario q-mb-lg">Inicios de sesión y cambios en el sistema</div>

      <div class="row items-end q-gutter-md q-mb-md">
        <div class="filtro">
          <div class="text-caption text-weight-medium text-secundario q-mb-xs">Acción</div>
          <q-select
            v-model="filtros.accion"
            :options="OPCIONES_ACCION"
            emit-value
            map-options
            outlined
            dense
            aria-label="Filtrar por acción"
          />
        </div>
        <div class="filtro">
          <div class="text-caption text-weight-medium text-secundario q-mb-xs">Resultado</div>
          <q-select
            v-model="filtros.resultado"
            :options="OPCIONES_RESULTADO"
            emit-value
            map-options
            outlined
            dense
            aria-label="Filtrar por resultado"
          />
        </div>
        <div class="filtro">
          <div class="text-caption text-weight-medium text-secundario q-mb-xs">Usuario</div>
          <q-select
            v-model="filtros.usuario"
            :options="usuarios"
            emit-value
            map-options
            outlined
            dense
            aria-label="Filtrar por usuario"
          />
        </div>
        <div class="filtro filtro--fecha">
          <div class="text-caption text-weight-medium text-secundario q-mb-xs">Desde</div>
          <q-input
            v-model="filtros.desde"
            type="date"
            outlined
            dense
            :max="filtros.hasta || undefined"
            aria-label="Fecha inicial"
          />
        </div>
        <div class="filtro filtro--fecha">
          <div class="text-caption text-weight-medium text-secundario q-mb-xs">Hasta</div>
          <q-input
            v-model="filtros.hasta"
            type="date"
            outlined
            dense
            hide-bottom-space
            :min="filtros.desde || undefined"
            :error="rangoInvalido"
            error-message="No puede ser anterior a la fecha inicial"
            aria-label="Fecha final"
          />
        </div>
        <q-toggle
          v-model="filtros.ocultarLogins"
          color="primary"
          label="Ocultar inicios de sesión"
        />
      </div>

      <q-card
        flat
        bordered
        class="catalogo-tarjeta overflow-hidden relative-position tarjeta-tabla"
      >
        <q-markup-table v-if="eventos.length > 0" flat separator="horizontal" wrap-cells>
          <thead>
            <tr>
              <th class="text-left">Fecha</th>
              <th class="text-left">Usuario</th>
              <th class="text-left">Acción</th>
              <th class="text-left">Detalle</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <FilaAuditoria v-for="evento in eventos" :key="evento.id" :evento="evento" />
          </tbody>
        </q-markup-table>

        <EstadoVacio
          v-else-if="!cargando && fallo"
          icono="cloud_off"
          titulo="No se pudo cargar la auditoría"
        >
          <q-btn flat color="primary" label="Reintentar" @click="cargar()" />
        </EstadoVacio>
        <EstadoVacio v-else-if="!cargando" icono="history" titulo="Sin eventos con esos filtros" />

        <div v-if="meta && meta.total > 0" class="row items-center justify-between q-pa-md">
          <span class="text-caption text-secundario">{{ rango }}</span>
          <q-pagination
            v-model="pagina"
            :max="ultimaPagina"
            :max-pages="5"
            direction-links
            flat
            color="grey-8"
            active-design="unelevated"
            active-color="primary"
            active-text-color="white"
          />
        </div>

        <q-inner-loading :showing="cargando">
          <q-spinner color="primary" size="40px" />
        </q-inner-loading>
      </q-card>
    </div>
  </q-page>
</template>

<style scoped>
.filtro {
  width: 180px;
}

.filtro--fecha {
  width: 150px;
}

.tarjeta-tabla {
  min-height: 160px;
}
</style>
