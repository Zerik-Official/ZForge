# Accounts

Saved accounts let ZForge log in, pick the realm and enter the world with a character for you. They need a 3.3.5a client with WoWControlSDK.

![Accounts](assets/accounts.png)

## Adding an account

Settings › Accounts › **Add account**:

| Field | Description |
| --- | --- |
| Server (realm list) | The logon address. Known servers are suggested with their logo; `localhost` is offered for a server on your own computer |
| Login name and password | The password is stored in the Windows Credential Manager, never in the launcher database |
| Name shown | Optional label, for example *Main* |
| Default realm | The realm to enter. For local servers, the default names of TrinityCore (`Trinity`) and AzerothCore (`AzerothCore`) are suggested |
| Default character | The character to enter the world with; empty stops at character selection |

Accounts are grouped by server. Every time the launcher logs in with an account it saves the characters of the selection screen, with their portrait, class, race and level, grouped by realm.

## Launching with an account

The launch choice next to **Play** picks the account, realm and character for the selected game, and is remembered per game. With a character chosen, **Start in the background** keeps the game window out of sight until the character is in the world.

![Launch choice](assets/launch.png)

The launcher then:

1. starts the game through the SDK injector;
2. waits for the login screen and logs in, answering the realm list with the chosen realm;
3. reads the characters and saves them;
4. enters the world with the character, retrying when the client goes back to the character list.

## Verification codes

When the server asks for a code during the login, such as the code of an authenticator or a PIN, the launcher asks you for it:

- a Windows notification with a code box and **Send** always appears, also when the game starts in the background;
- with the launcher on screen, a window asks for the same code, with **Send** and **Cancel login**.

![Verification code](assets/auth-code.png)

The code goes to the game as if you typed it, and the login goes on. Both close by themselves once the code is sent from either one or typed in the game. A security matrix can only be answered in the game, so the launcher shows the game window and asks you to answer it there. Verification codes need WoWControlSDK 2.4.1 or newer.

When a step fails, the reason is shown under the Play button, for example a wrong password, a server that is down, a character that does not exist or a world that did not load in time.
