<?php

namespace App\Observers;

use App\Bitacora\Bitacora;
use App\Enums\AccionBitacora;
use App\Enums\EntidadBitacora;
use App\Enums\ResultadoBitacora;
use Illuminate\Database\Eloquent\Model;

/**
 * Parte común de los observers de catálogos y usuarios. Cada observer solo
 * define qué entidad audita y cómo se llama; el registro pasa siempre por
 * Bitacora::auditar().
 */
trait RegistraAuditoria
{
    abstract protected function entidad(): EntidadBitacora;

    abstract protected function nombre(Model $modelo): string;

    public function created(Model $modelo): void
    {
        Bitacora::auditar(
            AccionBitacora::Crear,
            ResultadoBitacora::Exito,
            $this->entidad(),
            (int) $modelo->getKey(),
            $this->actor().' creó el '.$this->entidad()->value.' '.$this->nombre($modelo),
            ['despues' => $modelo->getAttributes()],
        );
    }

    public function updated(Model $modelo): void
    {
        $cambios = $modelo->getChanges();
        unset($cambios['updated_at'], $cambios['remember_token']);

        if ($cambios === []) {
            return;
        }

        $original = $modelo->getOriginal();
        $despues = array_merge($original, $cambios);

        if (array_key_exists('password', $cambios)) {
            $despues['contrasena_cambiada'] = true;
        }

        Bitacora::auditar(
            AccionBitacora::Actualizar,
            ResultadoBitacora::Exito,
            $this->entidad(),
            (int) $modelo->getKey(),
            $this->actor().' actualizó el '.$this->entidad()->value.' '.$this->nombre($modelo),
            [
                'antes' => $original,
                'despues' => $despues,
            ],
        );
    }

    public function deleted(Model $modelo): void
    {
        Bitacora::auditar(
            AccionBitacora::Eliminar,
            ResultadoBitacora::Exito,
            $this->entidad(),
            (int) $modelo->getKey(),
            $this->actor().' eliminó el '.$this->entidad()->value.' '.$this->nombre($modelo),
            ['antes' => $modelo->getOriginal()],
        );
    }

    private function actor(): string
    {
        return auth()->user()->name ?? 'Sistema';
    }
}
