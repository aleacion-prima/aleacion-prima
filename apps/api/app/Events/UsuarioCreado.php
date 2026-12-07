<?php

namespace App\Events;

use App\Http\Resources\UsuarioResource;
use App\Models\User;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Foundation\Events\Dispatchable;

class UsuarioCreado implements ShouldBroadcastNow, ShouldDispatchAfterCommit
{
    use Dispatchable, InteractsWithSockets;

    public User $usuario;

    public function __construct(User $usuario)
    {
        $this->usuario = $usuario;
    }

    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel("App.Models.User.{$this->usuario->id}");
    }

    public function broadcastAs(): string
    {
        return 'usuario.creado';
    }

    public function broadcastWith(): array
    {
        $this->usuario->load('roles', 'areas');

        return [
            'id' => $this->usuario->id,
            'usuario' => new UsuarioResource($this->usuario),
        ];
    }
}
