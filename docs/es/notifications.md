# Notificaciones

ZForge puede mostrar notificaciones de Windows de los eventos del juego mientras haces otra cosa. Necesitan un cliente 3.3.5a con WoWControlSDK.

![Ajustes de notificaciones](assets/notifications.png)

| Evento | Notificación |
| --- | --- |
| Amigo conectado o desconectado | Nombre, nivel, clase y zona |
| Susurro | El mensaje, con una caja de texto y **Responder** que contesta ese susurro sin abrir el juego |
| Invitación a grupo | **Aceptar** y **Rechazar** |
| Invocación | Quién te invoca y a dónde, con **Aceptar** y **Rechazar** |
| Buscador de mazmorras | La mazmorra y tu rol, con **Entrar** y **Abandonar la cola** |
| Solicitud de comercio | **Aceptar** y **Rechazar** |
| Solicitud de duelo | **Aceptar** y **Rechazar** |
| Campo de batalla o arena listo | **Entrar**, y **Abandonar la cola** cuando el juego lo permite |

Las respuestas se envían al juego con las mismas funciones que usan sus botones. Pulsar una notificación trae el juego al frente.

Con **Solo cuando el juego está en segundo plano** no se avisa de nada mientras la ventana del juego está al frente. Cada tipo de evento se puede desactivar por separado en **Avisarme de**.

Con WoWControlSDK 2.4.0 o posterior, las notificaciones sobre otro jugador muestran el retrato de su raza y sexo. Las invitaciones y las solicitudes de comercio solo traen un nombre, así que su retrato aparece cuando ese jugador está en tu lista de amigos o en tu grupo.
