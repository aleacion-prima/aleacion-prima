<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\Rol;
use App\Events\UsuarioActualizado;
use App\Events\UsuarioCreado;
use App\Observers\UserObserver;
use Carbon\CarbonImmutable;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

/**
 * @property string|null $pregunta_secreta
 * @property string|null $respuesta_secreta
 * @property string|null $email_baja
 * @property CarbonImmutable|null $dado_de_baja_en
 * @property bool $segundo_factor
 */
#[Fillable(['name', 'email', 'password', 'activo', 'pregunta_secreta', 'segundo_factor'])]
#[Hidden(['password', 'remember_token', 'respuesta_secreta'])]
#[ObservedBy([UserObserver::class])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasRoles, Notifiable;

    /**
     * Los eventos del modelo que serán mapeados a eventos personalizados.
     */
    protected $dispatchesEvents = [
        'created' => UsuarioCreado::class,
        'updated' => UsuarioActualizado::class,
    ];

    /**
     * @return BelongsToMany<Area, $this>
     */
    public function areas(): BelongsToMany
    {
        return $this->belongsToMany(Area::class);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'activo' => 'boolean',
            'dado_de_baja_en' => 'immutable_datetime',
            'segundo_factor' => 'boolean',
        ];
    }

    public function veCostos(): bool
    {
        return $this->tokenCan('panel') && $this->hasAnyRole([Rol::Administrador, Rol::Ventas]);
    }

    public function veSemaforo(): bool
    {
        return $this->tokenCan('panel') && $this->hasRole(Rol::Administrador);
    }
}
