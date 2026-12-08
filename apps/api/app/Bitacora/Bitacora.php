<?php

namespace App\Bitacora;

use App\Enums\AccionBitacora;
use App\Enums\EntidadBitacora;
use App\Enums\ResultadoBitacora;
use App\Enums\TipoEventoBitacora;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Único punto de entrada de la bitácora: eventos del lote y auditoría general
 * (usuarios, catálogos, sesiones y módulos). Arma el documento (quién, cuándo,
 * la marca de captura tardía) y encola su escritura para después del commit,
 * delegándola en el escritor del contenedor (Mongo en producción, fake en
 * pruebas).
 *
 * Se llama dentro de la transacción de cada servicio. La escritura se difiere
 * con DB::afterCommit, así que solo corre si la operación hace commit: un
 * rollback nunca deja un documento huérfano (RNF-05, ADR-0003). Además va
 * envuelta en try/catch: la bitácora es secundaria y un fallo al escribirla
 * (p. ej. Mongo caído) nunca debe reventar la operación, que para entonces ya
 * confirmó.
 *
 * Una misma operación puede avisar dos veces (el observer del modelo y el
 * controlador, que audita lo que el observer no ve: roles, áreas, encargados).
 * Los avisos de crear o actualizar sobre la misma entidad y el mismo actor,
 * dentro de una transacción, se funden en un solo documento.
 *
 * T-43 (imprevistos) y T-45 (ajustes de lote terminado) reúsan este mismo punto.
 */
class Bitacora
{
    /**
     * Claves que nunca se guardan en `datos`, ni siquiera dentro de `antes` o
     * `despues`: los snapshot de auditoría incluyen atributos completos.
     *
     * @var list<string>
     */
    private const CLAVES_SENSIBLES = [
        'password',
        'password_confirmation',
        'respuesta_secreta',
        'remember_token',
        'token',
    ];

    /**
     * Eventos de auditoría que esperan el commit, por entidad y actor.
     *
     * @var array<string, array<string, mixed>>
     */
    private static array $pendientes = [];

    /**
     * @param  array<string, mixed>  $datos
     */
    public static function registrar(
        ?TipoEventoBitacora $tipo,
        string $descripcion,
        ?int $loteId = null,
        ?int $areaId = null,
        array $datos = [],
        ?int $userId = null,
        ?CarbonInterface $ocurridoEn = null,
        ?CarbonInterface $registradoEn = null,
        ?AccionBitacora $accion = null,
        ?ResultadoBitacora $resultado = null,
        ?EntidadBitacora $entidad = null,
        ?int $entidadId = null,
    ): void {
        $registrado = $registradoEn ?? CarbonImmutable::now();
        $ocurrido = $ocurridoEn ?? $registrado;
        $datos = self::limpiarDatos($datos);
        $actorId = $userId ?? auth()->id();

        $doc = [
            'lote_id' => $loteId,
            'area_id' => $areaId,
            'tipo' => $tipo?->value,
            'accion' => $accion?->value,
            'resultado' => $resultado?->value,
            'entidad' => $entidad?->value,
            'entidad_id' => $entidadId,
            'descripcion' => $descripcion,
            'datos' => $datos,
            'user_id' => $actorId,
            'ocurrido_en' => $ocurrido,
            'registrado_en' => $registrado,
            'captura_tardia' => $ocurrido->diffInMinutes($registrado) > (int) config('planta.umbral_captura_tardia'),
        ];

        if (
            $entidad !== null
            && $entidadId !== null
            && in_array($accion, [AccionBitacora::Crear, AccionBitacora::Actualizar], true)
        ) {
            self::encolarFusionable($entidad->value.':'.$entidadId.':'.$actorId, $doc);

            return;
        }

        DB::afterCommit(function () use ($doc): void {
            self::escribir($doc);
        });
    }

    /**
     * Atajo para los eventos de auditoría, que no tienen tipo de evento de lote.
     * Todo sigue pasando por registrar(): aquí solo se fijan los argumentos que
     * no aplican a la auditoría.
     *
     * @param  array<string, mixed>  $datos
     */
    public static function auditar(
        AccionBitacora $accion,
        ResultadoBitacora $resultado,
        EntidadBitacora $entidad,
        ?int $entidadId,
        string $descripcion,
        array $datos = [],
        ?int $userId = null,
    ): void {
        self::registrar(
            tipo: null,
            descripcion: $descripcion,
            loteId: null,
            accion: $accion,
            resultado: $resultado,
            entidad: $entidad,
            entidadId: $entidadId,
            datos: $datos,
            userId: $userId,
        );
    }

    /**
     * Reemplaza el escritor del contenedor por un fake en memoria y lo devuelve
     * para hacer aserciones en los tests. El after-commit de registrar() sigue
     * vigente: el fake solo captura eventos de operaciones que hacen commit.
     */
    public static function fake(): EscritorBitacoraFake
    {
        self::$pendientes = [];

        $fake = new EscritorBitacoraFake;
        app()->instance(EscritorBitacora::class, $fake);

        return $fake;
    }

    /**
     * Un rollback descarta los eventos que esperaban el commit: sin esto, un
     * pendiente huérfano se fundiría con el siguiente evento de la entidad.
     */
    public static function descartarPendientes(): void
    {
        self::$pendientes = [];
    }

    /**
     * @param  array<string, mixed>  $doc
     */
    private static function encolarFusionable(string $clave, array $doc): void
    {
        self::$pendientes[$clave] = isset(self::$pendientes[$clave])
            ? self::fusionar(self::$pendientes[$clave], $doc)
            : $doc;

        // Cada aviso registra su cierre; el primero en correr escribe el documento
        // ya fundido y los demás no encuentran nada.
        DB::afterCommit(function () use ($clave): void {
            $doc = self::$pendientes[$clave] ?? null;
            unset(self::$pendientes[$clave]);

            if ($doc !== null) {
                self::escribir($doc);
            }
        });
    }

    /**
     * `antes` lo manda el primer aviso (el estado real previo; el controlador
     * solo agrega las claves que faltan) y `despues` el último (el estado final).
     * Una creación absorbe a la actualización y no lleva "antes".
     *
     * @param  array<string, mixed>  $base
     * @param  array<string, mixed>  $nuevo
     * @return array<string, mixed>
     */
    private static function fusionar(array $base, array $nuevo): array
    {
        $datos = is_array($base['datos'] ?? null) ? $base['datos'] : [];
        $datosNuevos = is_array($nuevo['datos'] ?? null) ? $nuevo['datos'] : [];

        $antes = (is_array($datos['antes'] ?? null) ? $datos['antes'] : [])
            + (is_array($datosNuevos['antes'] ?? null) ? $datosNuevos['antes'] : []);

        $despues = array_replace(
            is_array($datos['despues'] ?? null) ? $datos['despues'] : [],
            is_array($datosNuevos['despues'] ?? null) ? $datosNuevos['despues'] : [],
        );

        if ($antes !== []) {
            $datos['antes'] = $antes;
        }

        if ($despues !== []) {
            $datos['despues'] = $despues;
        }

        if ($nuevo['accion'] === AccionBitacora::Crear->value) {
            $base['accion'] = $nuevo['accion'];
            $base['descripcion'] = $nuevo['descripcion'];
        }

        if ($base['accion'] === AccionBitacora::Crear->value) {
            unset($datos['antes']);
        }

        $base['datos'] = $datos;

        return $base;
    }

    /**
     * @param  array<string, mixed>  $doc
     */
    private static function escribir(array $doc): void
    {
        try {
            app(EscritorBitacora::class)->escribir($doc);
        } catch (Throwable $e) {
            Log::error('No se pudo escribir en la bitácora', [
                'tipo' => $doc['tipo'] ?? $doc['accion'] ?? null,
                'lote_id' => $doc['lote_id'] ?? null,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $datos
     * @return array<string, mixed>
     */
    private static function limpiarDatos(array $datos): array
    {
        $limpios = [];

        foreach ($datos as $clave => $valor) {
            if (in_array($clave, self::CLAVES_SENSIBLES, true)) {
                continue;
            }

            $limpios[$clave] = is_array($valor) ? self::limpiarDatos($valor) : $valor;
        }

        return $limpios;
    }
}
