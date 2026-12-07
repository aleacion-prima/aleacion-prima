<?php

namespace App\Providers;

use App\Bitacora\Bitacora;
use App\Bitacora\EscritorBitacora;
use App\Bitacora\EscritorBitacoraMongo;
use App\Bitacora\LectorBitacora;
use App\Bitacora\LectorBitacoraMongo;
use App\Events\ImprevistoRegistrado;
use App\Events\LoteActualizado;
use App\Events\StockMinimoAlcanzado;
use App\Imprevistos\AlmacenImprevistos;
use App\Imprevistos\AlmacenImprevistosMongo;
use App\Listeners\AuditarCierreSesion;
use App\Listeners\AuditarInicioSesion;
use App\Listeners\AuditarIntentoFallido;
use App\Listeners\DifundirModulos;
use App\Listeners\NotificarImprevisto;
use App\Listeners\NotificarLotePorConfirmar;
use App\Listeners\NotificarLoteRojo;
use App\Listeners\NotificarStockMinimo;
use App\Models\User;
use App\Support\Modulos;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Events\TransactionRolledBack;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Pennant\Events\FeatureUpdated;
use Laravel\Pennant\Events\FeatureUpdatedForAllScopes;
use Laravel\Pennant\Feature;
use Laravel\Pennant\Middleware\EnsureFeaturesAreActive;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Escritor de bitácora por defecto: inserta en Mongo después del commit
        // de Postgres. Los tests lo reemplazan con un fake vía Bitacora::fake().
        $this->app->singleton(EscritorBitacora::class, EscritorBitacoraMongo::class);
    }

    public function boot(): void
    {
        JsonResource::withoutWrapping();

        // Notificaciones en tiempo real a los administradores.
        Event::listen(StockMinimoAlcanzado::class, NotificarStockMinimo::class);
        Event::listen(LoteActualizado::class, NotificarLotePorConfirmar::class);
        Event::listen(LoteActualizado::class, NotificarLoteRojo::class);
        Event::listen(ImprevistoRegistrado::class, NotificarImprevisto::class);

        // Auditoría de accesos: Auth::login dispara Login y logout dispara Logout;
        // Failed se despacha desde LoginRequest porque Auth::validate no lo emite.
        Event::listen(Login::class, AuditarInicioSesion::class);
        Event::listen(Failed::class, AuditarIntentoFallido::class);
        Event::listen(Logout::class, AuditarCierreSesion::class);

        // Política de contraseñas del proyecto: mínimo 8, letras, mayúsculas y
        // minúsculas, y números. Se usa en la recuperación y en el alta/edición
        // de usuarios. El máximo de 72 (límite de bcrypt) se agrega como regla
        // 'max:72' junto a Password::defaults() en cada Form Request.
        Password::defaults(fn () => Password::min(8)->letters()->mixedCase()->numbers());

        // El enlace del correo de recuperación apunta al panel (SPA), no a la API.
        ResetPassword::createUrlUsing(function (User $usuario, string $token): string {
            $base = rtrim((string) config('panel.url'), '/');
            $correo = urlencode($usuario->getEmailForPasswordReset());

            return "{$base}/nueva-contrasena?token={$token}&email={$correo}";
        });

        RateLimiter::for('login', function (Request $request) {
            $correo = mb_strtolower($request->string('email')->toString());

            return Limit::perMinute(5)
                ->by($correo.'|'.$request->ip())
                ->response(fn (Request $request, array $headers) => response()->json(
                    ['message' => __('auth.throttle', ['seconds' => $headers['Retry-After'] ?? 60])],
                    429,
                    $headers,
                ));
        });

        // Bloqueo por cuenta: 5 intentos fallidos y 15 minutos bloqueada, contando
        // solo por correo (no por IP), para frenar el adivinado de la respuesta.
        RateLimiter::for('pregunta-secreta', function (Request $request) {
            $correo = mb_strtolower($request->string('email')->toString());

            return Limit::perMinutes(15, 5)
                ->by($correo)
                ->response(fn (Request $request, array $headers) => response()->json(
                    ['message' => __('auth.throttle', ['seconds' => $headers['Retry-After'] ?? 60])],
                    429,
                    $headers,
                ));
        });

        RateLimiter::for('recuperacion', function (Request $request) {
            $correo = mb_strtolower($request->string('email')->toString());

            return Limit::perMinute(5)
                ->by($correo.'|'.$request->ip())
                ->response(fn (Request $request, array $headers) => response()->json(
                    ['message' => __('auth.throttle', ['seconds' => $headers['Retry-After'] ?? 60])],
                    429,
                    $headers,
                ));
        });

        // Verificación del segundo factor: por la sesión pendiente (o IP), para
        // frenar el adivinado del código además del tope de intentos por código.
        RateLimiter::for('verificar', function (Request $request) {
            $pendiente = $request->session()->get('acceso.pendiente');

            return Limit::perMinute(10)
                ->by('2fa|'.(is_int($pendiente) ? $pendiente : (string) $request->ip()))
                ->response(fn (Request $request, array $headers) => response()->json(
                    ['message' => __('auth.throttle', ['seconds' => $headers['Retry-After'] ?? 60])],
                    429,
                    $headers,
                ));
        });

        // Reenvío del código: límite de frecuencia por la sesión pendiente (o IP).
        RateLimiter::for('reenviar', function (Request $request) {
            $pendiente = $request->session()->get('acceso.pendiente');

            return Limit::perMinute(1)
                ->by('2fa|'.(is_int($pendiente) ? $pendiente : (string) $request->ip()))
                ->response(fn (Request $request, array $headers) => response()->json(
                    ['message' => __('auth.throttle', ['seconds' => $headers['Retry-After'] ?? 60])],
                    429,
                    $headers,
                ));
        });

        // --- Módulos (feature flags con Pennant) ---
        // Scope global: una bandera vale igual para todos, no por usuario.
        Feature::resolveScopeUsing(fn () => null);

        // Una ruta de un módulo apagado no debe revelar que existe: responde 404
        // (no existe) en vez del 400 por defecto de EnsureFeaturesAreActive.
        EnsureFeaturesAreActive::whenInactive(function (Request $request, array $features) {
            abort(404);
        });

        // Cada módulo arranca apagado.
        foreach (Modulos::nombres() as $modulo) {
            Feature::define($modulo, fn () => false);
        }

        // Al cambiar una bandera, difundir el estado de los módulos por Reverb.
        Event::listen(FeatureUpdated::class, DifundirModulos::class);
        Event::listen(FeatureUpdatedForAllScopes::class, DifundirModulos::class);

        // Un rollback descarta los eventos de auditoría que esperaban el commit: sin
        // esto, un pendiente huérfano se fundiría con el siguiente evento de la entidad.
        Event::listen(TransactionRolledBack::class, fn () => Bitacora::descartarPendientes());
    }

    public array $bindings = [
        AlmacenImprevistos::class => AlmacenImprevistosMongo::class,
        LectorBitacora::class => LectorBitacoraMongo::class,
    ];
}
