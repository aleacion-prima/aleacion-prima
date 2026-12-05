<?php

namespace App\Http\Requests;

use App\Enums\EstadoLote;
use App\Enums\TipoImprevisto;
use App\Models\Lote;
use App\Models\LoteArea;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class RegistrarImprevistoRequest extends CapturaParadaRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'tipo' => ['required', Rule::enum(TipoImprevisto::class)],
            'descripcion' => ['required', 'string', 'max:1000'],
            'maquina' => ['nullable', 'string', 'max:120'],
            'piezas_afectadas' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'duracion_minutos' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'resuelto' => ['sometimes', 'boolean'],
            'ocurrido_en' => ['nullable', 'date', 'before_or_equal:now'],
        ];
    }

    /**
     * Un imprevisto se liga a un lote abierto y a un área que ya empezó:
     *
     * - Un lote terminado o cancelado ya no admite imprevistos (error en `lote`).
     * - Sin entrada registrada no hay dónde ligarlo (error en `parada`).
     * - Un `ocurrido_en` anterior a la entrada de esa parada es imposible (error en `ocurrido_en`).
     *
     * Las paradas ya terminadas de un lote abierto sí aceptan imprevistos (se capturan con retraso).
     * Cada regla corta a la siguiente para no apilar mensajes sobre el mismo problema.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validador): void {
                $lote = $this->route('lote');
                $parada = $this->route('parada');

                if (! $lote instanceof Lote || ! $parada instanceof LoteArea) {
                    return;
                }

                if (in_array($lote->estado, [EstadoLote::Terminado, EstadoLote::Cancelado], true)) {
                    $validador->errors()->add('lote', "El lote está {$lote->estado->value}: ya no admite imprevistos.");

                    return;
                }

                if ($parada->entrada_ocurrido_en === null) {
                    $validador->errors()->add('parada', 'Esa área aún no empieza: registra primero su entrada.');

                    return;
                }

                // Si la hora ya falló su propia regla (no es fecha o es futura), no se vuelve a juzgar.
                if (! $this->filled('ocurrido_en') || $validador->errors()->has('ocurrido_en')) {
                    return;
                }

                $ocurrido = $this->ocurridoEn();

                if ($ocurrido !== null && $ocurrido->lessThan($parada->entrada_ocurrido_en)) {
                    $validador->errors()->add('ocurrido_en', 'El imprevisto no puede ser antes de la entrada a esa área.');
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            'tipo.required' => 'Elige el tipo de imprevisto.',
            'tipo.enum' => 'El tipo debe ser falla de máquina, retraso de material, pieza defectuosa u otro.',
            'descripcion.required' => 'Describe qué pasó.',
            'descripcion.max' => 'La descripción no puede pasar de :max caracteres.',
            'maquina.max' => 'La máquina no puede pasar de :max caracteres.',
            'piezas_afectadas.integer' => 'Las piezas afectadas deben ser un número entero.',
            'piezas_afectadas.min' => 'Las piezas afectadas no pueden ser negativas.',
            'duracion_minutos.integer' => 'La duración debe ser un número entero de minutos.',
            'duracion_minutos.min' => 'La duración no puede ser negativa.',
        ];
    }
}
