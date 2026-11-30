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
| Comprobación de listos | Quién comprueba y los segundos que quedan, con **Listo** y **No listo** |

Las respuestas se envían al juego con las mismas funciones que usan sus botones. Pulsar una notificación trae el juego al frente.

Con **Solo cuando el juego está en segundo plano** no se avisa de nada mientras la ventana del juego está al frente. Cada tipo de evento se puede desactivar por separado en **Avisarme de**.

## Comprobaciones de listos

Cuando el líder del grupo comprueba quién está listo, la notificación muestra quién pregunta y cuántos segundos quedan, con **Listo** y **No listo**. Si quedan diez segundos y no has respondido, vuelve como recordatorio, para que no aparezcas como ausente. Desaparece en cuanto respondes, desde la notificación o en el juego, o cuando termina la comprobación. Las comprobaciones que inicias tú no se notifican. Las comprobaciones de listos necesitan WoWControlSDK 2.5.0 o posterior.

## Retratos

Con WoWControlSDK 2.4.0 o posterior, las notificaciones sobre otro jugador muestran el retrato de su raza y sexo. Las invitaciones y las solicitudes de comercio solo traen un nombre, así que su retrato aparece cuando ese jugador está en tu lista de amigos o en tu grupo.
