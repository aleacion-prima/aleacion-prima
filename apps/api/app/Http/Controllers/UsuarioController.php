<?php

namespace App\Http\Controllers;

use App\Bitacora\Bitacora;
use App\Enums\AccionBitacora;
use App\Enums\EntidadBitacora;
use App\Enums\ResultadoBitacora;
use App\Enums\Rol;
use App\Events\UsuarioActualizado;
use App\Http\Requests\GuardarUsuarioRequest;
use App\Http\Resources\UsuarioResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class UsuarioController extends Controller
{
    /**
     * Los correos de baja viven en un dominio reservado para que nadie los reciba.
     */
    private const DOMINIO_BAJA = 'baja.aleacionprima.invalid';

    public function index(Request $request): JsonResponse
    {
        return response()->json(UsuarioResource::collection(
            User::query()
                ->with('areas')
                ->when(
                    ! $request->boolean('incluir_bajas'),
                    fn ($consulta) => $consulta->whereNull('dado_de_baja_en'),
                )
                ->orderBy('name')
                ->get(),
        ));
    }

    public function store(GuardarUsuarioRequest $request): JsonResponse
    {
        return DB::transaction(function () use ($request): JsonResponse {
            $datos = $request->validated();
            $areas = $this->idsDeAreas($datos);
            $usuario = User::query()->create($this->atributos($datos));
            $usuario->syncRoles($datos['rol']);
            $usuario->areas()->sync($areas);
            $this->auditarAccesos($usuario, null);

            return (new UsuarioResource($usuario->load('areas', 'roles')))
                ->response()
                ->setStatusCode(Response::HTTP_CREATED);
        });
    }

    public function update(GuardarUsuarioRequest $request, User $usuario): JsonResponse
    {
        $datos = $request->validated();

        abort_if(
            $usuario->dado_de_baja_en !== null,
            Response::HTTP_UNPROCESSABLE_ENTITY,
            'Un usuario dado de baja ya no se edita.'
        );

        abort_if(
            array_key_exists('activo', $datos)
                && ! $request->boolean('activo')
                && $this->esElUsuarioAutenticado($request, $usuario),
            Response::HTTP_UNPROCESSABLE_ENTITY,
            'No puedes desactivarte a ti mismo.'
        );

        abort_if(
            $this->esElUsuarioAutenticado($request, $usuario)
                && $datos['rol'] !== Rol::Administrador->value,
            Response::HTTP_UNPROCESSABLE_ENTITY,
            'No puedes quitarte el rol de administrador.'
        );

        return DB::transaction(function () use ($datos, $usuario): JsonResponse {
            $antes = $this->instantaneaAccesos($usuario);

            $usuario->update($this->atributos($datos, false));
            $usuario->syncRoles($datos['rol']);
            $areas = $this->idsDeAreas($datos);
            $usuario->areas()->sync($areas);
            $this->auditarAccesos($usuario, $antes);
            UsuarioActualizado::dispatch($usuario->id);

            return (new UsuarioResource($usuario->load('areas', 'roles')))->response();
        });
    }

    public function destroy(Request $request, User $usuario): Response
    {
        abort_if(
            $this->esElUsuarioAutenticado($request, $usuario),
            Response::HTTP_UNPROCESSABLE_ENTITY,
            'No puedes darte de baja a ti mismo.'
        );

        abort_if(
            $usuario->dado_de_baja_en !== null,
            Response::HTTP_UNPROCESSABLE_ENTITY,
            'Ese usuario ya está dado de baja.'
        );

        DB::transaction(function () use ($usuario): void {
            // La baja conserva la cuenta y su historial, pero libera el correo
            // (es único) y lo archiva para poder consultarlo después.
            $usuario->forceFill([
                'activo' => false,
                'dado_de_baja_en' => now(),
                'email_baja' => $usuario->email,
                'email' => "baja.{$usuario->id}@".self::DOMINIO_BAJA,
            ])->save();
            $usuario->tokens()->delete();
            UsuarioActualizado::dispatch($usuario->id);
        });

        return response()->noContent();
    }

    private function esElUsuarioAutenticado(Request $request, User $usuario): bool
    {
        return $request->user()?->getAuthIdentifier() === $usuario->getKey();
    }

    /**
     * @param  array<string, mixed>  $datos
     * @return array<string, mixed>
     */
    private function atributos(array $datos, bool $esNuevo = true): array
    {
        $atributos = [
            'name' => $datos['name'],
            'email' => $datos['email'],
        ];

        if ($esNuevo || isset($datos['password'])) {
            $atributos['password'] = $datos['password'];
        }

        if (array_key_exists('activo', $datos)) {
            $atributos['activo'] = $datos['activo'];
        }

        return $atributos;
    }

    /**
     * @param  array<string, mixed>  $datos
     * @return array<int, int>
     */
    private function idsDeAreas(array $datos): array
    {
        return $datos['rol'] === Rol::Encargado->value
            ? array_map('intval', $datos['area_ids'] ?? [])
            : [];
    }

    /**
     * Rol y nombres de las áreas, leídos de la base (no de relaciones ya
     * cargadas, que quedan desactualizadas tras sincronizar).
     *
     * @return array{rol: string|null, areas: list<string>}
     */
    private function instantaneaAccesos(User $usuario): array
    {
        $rol = $usuario->roles()->value('name');

        return [
            'rol' => is_string($rol) ? $rol : null,
            'areas' => $usuario->areas()
                ->orderBy('areas.nombre')
                ->pluck('areas.nombre')
                ->map(fn (mixed $nombre): string => (string) $nombre)
                ->values()
                ->all(),
        ];
    }

    /**
     * Roles y áreas no son atributos del modelo: los observers no los ven, así
     * que se auditorizan aquí, donde se sincronizan. Con `$antes` en null (usuario
     *  recién creado) se registra solo el estado de después.
     *
     * @param  array{rol: string|null, areas: list<string>}|null  $antes
     */
    private function auditarAccesos(User $usuario, ?array $antes): void
    {
        $despues = $this->instantaneaAccesos($usuario);

        $sinCambios = $antes === null
            ? $despues['rol'] === null && $despues['areas'] === []
            : $antes === $despues && ! $usuario->wasChanged();

        if ($sinCambios) {
            return;
        }

        $estado = ['activo' => (bool) User::query()->whereKey($usuario->getKey())->value('activo')];
        $actor = auth()->user()->name ?? 'Sistema';

        $datos = ['despues' => $despues + $estado];

        if ($antes !== null) {
            $datos['antes'] = $antes + $estado;
        }

        Bitacora::auditar(
            AccionBitacora::Actualizar,
            ResultadoBitacora::Exito,
            EntidadBitacora::Usuario,
            $usuario->id,
            $antes === null
                ? "{$actor} asignó rol y áreas a {$usuario->name}"
                : "{$actor} actualizó el rol y las áreas de {$usuario->name}",
            $datos,
        );
    }
}
