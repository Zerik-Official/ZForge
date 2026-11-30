# Cuentas

Las cuentas guardadas permiten que ZForge inicie sesión, elija el reino y entre al mundo con un personaje por ti. Necesitan un cliente 3.3.5a con WoWControlSDK.

![Cuentas](assets/accounts.png)

## Añadir una cuenta

Ajustes › Cuentas › **Añadir cuenta**:

| Campo | Descripción |
| --- | --- |
| Servidor (realmlist) | La dirección de inicio de sesión. Los servidores conocidos se sugieren con su logo; `localhost` se ofrece para un servidor en tu propio equipo |
| Usuario y contraseña | La contraseña se guarda en el Administrador de credenciales de Windows, nunca en la base de datos del launcher |
| Nombre mostrado | Etiqueta opcional, por ejemplo *Main* |
| Reino por defecto | El reino al que entrar. Para servidores locales se sugieren los nombres por defecto de TrinityCore (`Trinity`) y AzerothCore (`AzerothCore`) |
| Personaje por defecto | El personaje con el que entrar al mundo; vacío se queda en la selección de personaje |

Las cuentas se agrupan por servidor. Cada vez que el launcher inicia sesión con una cuenta guarda los personajes de la pantalla de selección, con su retrato, clase, raza y nivel, agrupados por reino.

## Lanzar con una cuenta

La elección de lanzamiento junto a **Jugar** elige la cuenta, el reino y el personaje del juego elegido, y se recuerda por juego. Con un personaje elegido, **Iniciar en segundo plano** mantiene oculta la ventana del juego hasta que el personaje está en el mundo.

![Elección de lanzamiento](assets/launch.png)

Después el launcher:

1. inicia el juego con el inyector del SDK;
2. espera la pantalla de inicio de sesión e inicia sesión, respondiendo la lista de reinos con el reino elegido;
3. lee los personajes y los guarda;
4. entra al mundo con el personaje, reintentando si el cliente vuelve a la lista de personajes.

## Códigos de verificación

Cuando el servidor pide un código durante el inicio de sesión, como el de un autenticador o un PIN, el launcher te lo pide:

- siempre aparece una notificación de Windows con una caja para el código y **Enviar**, también cuando el juego se inicia en segundo plano;
- con el launcher a la vista, una ventana pide el mismo código, con **Enviar** y **Cancelar inicio de sesión**.

![Código de verificación](assets/auth-code.png)

El código llega al juego como si lo escribieras tú y el inicio de sesión sigue. Las dos se cierran solas en cuanto el código se envía desde cualquiera de ellas o se escribe en el juego. La matriz de seguridad solo se puede responder en el juego, así que el launcher muestra la ventana del juego y te pide que la respondas allí. Los códigos de verificación necesitan WoWControlSDK 2.4.1 o posterior.

Si un paso falla, el motivo aparece bajo el botón Jugar, por ejemplo una contraseña incorrecta, un servidor caído, un personaje que no existe o un mundo que no cargó a tiempo.
