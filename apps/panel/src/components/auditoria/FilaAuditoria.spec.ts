import { mount } from '@vue/test-utils';
import { Quasar } from 'quasar';
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import type { EventoAuditoria } from '@aleacion-prima/types';
import FilaAuditoria from './FilaAuditoria.vue';

const evento = (parcial: Partial<EventoAuditoria> = {}): EventoAuditoria => ({
  id: 'e1',
  accion: 'login',
  resultado: 'exito',
  entidad: 'usuario',
  entidad_id: 1,
  descripcion: 'Juan inició sesión',
  usuario: { id: 1, nombre: 'Juan Pérez' },
  datos: {},
  fecha: '2026-11-20T09:42:00.000000Z',
  ...parcial,
});

// La fila devuelve <tr>: se monta dentro de una tabla.
const montar = (e: EventoAuditoria) =>
  mount(
    defineComponent({
      render: () => h('table', [h('tbody', [h(FilaAuditoria, { evento: e })])]),
    }),
    { global: { plugins: [Quasar] } },
  );

const insumo = {
  codigo: 'INS-1',
  nombre: 'Chatarra',
  activo: true,
  categoria: 'metal',
  unidad: 'kg',
  existencia: '100.000',
};

const actualizacion = evento({
  accion: 'actualizar',
  entidad: 'insumo',
  descripcion: 'Juan actualizó el insumo Chatarra',
  datos: { antes: insumo, despues: { ...insumo, existencia: '90.000' } },
});

describe('FilaAuditoria', () => {
  it('un inicio de sesión no se despliega', async () => {
    const wrapper = montar(evento());

    expect(wrapper.find('button').exists()).toBe(false);

    await wrapper.find('tr').trigger('click');

    expect(wrapper.findAll('tr')).toHaveLength(1);
  });

  it('una fila con cambios se despliega y se pliega', async () => {
    const wrapper = montar(actualizacion);

    expect(wrapper.findAll('tr')).toHaveLength(1);

    await wrapper.find('tr').trigger('click');
    expect(wrapper.findAll('tr')).toHaveLength(2);
    expect(wrapper.text()).toContain('Antes');
    expect(wrapper.text()).toContain('Después');

    await wrapper.find('button').trigger('click');
    expect(wrapper.findAll('tr')).toHaveLength(1);
  });

  it('resalta en "Después" solo lo que cambió', async () => {
    const wrapper = montar(actualizacion);
    await wrapper.find('tr').trigger('click');

    expect(wrapper.findAll('[aria-label="Antes"] .text-deep-orange-9')).toHaveLength(0);
    expect(wrapper.findAll('[aria-label="Después"] .text-deep-orange-9')).toHaveLength(1);
  });

  it('muestra "—" cuando el evento no trae usuario', () => {
    const wrapper = montar(evento({ usuario: null }));

    expect(wrapper.findAll('td')[1]?.text()).toBe('—');
  });
});
