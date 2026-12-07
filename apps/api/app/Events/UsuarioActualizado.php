<?php

namespace App\Events;

use App\Http\Resources\UsuarioResource;
use App\Models\User;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Foundation\Events\Dispatchable;

class UsuarioActualizado implements ShouldBroadcastNow, ShouldDispatchAfterCommit
{
    use Dispatchable, InteractsWithSockets;

    public int $id;

    public ?User $usuario = null;

    public function __construct(User|int $usuario)
    {
        if ($usuario instanceof User) {
            $this->usuario = $usuario;
            $this->id = (int) $usuario->id;
        } else {
            $this->id = $usuario;
            $this->usuario = User::query()->find($usuario);
        }
    }

    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel("App.Models.User.{$this->id}");
    }

    public function broadcastAs(): string
    {
        return 'usuario.actualizado';
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        if (! $this->usuario) {
            return ['id' => $this->id];
        }

        $this->usuario->load('roles', 'areas');

        return [
            'id' => $this->id,
            'usuario' => new UsuarioResource($this->usuario),
        ];
    }
}
