# Games

## Home

Home shows the selected game with its background video and logo. The bar at the bottom has, from left to right:

- **Launch choice**: the account, realm and character the game starts with, or none to start at the login screen. See [Accounts](accounts.md).
- **Play**: starts the game. While it runs, the button shows the phase of the session: starting, login, choosing a realm, character selection, loading or in the world.
- **Game settings** (gear): the settings described below.
- **Dock**: one icon per game shown on Home, when there is more than one. Click an icon to select that game; drag the icons to reorder them (it can be turned off in Settings › General).

![Home](assets/home.png)

When the selected game uses a WoWControlSDK whose files differ from its published release, Play asks before starting it. See [SDK integrity](settings.md#sdk).

## Games list

**Games** lists every client with its expansion and whether it is on Home. Each card can be edited, deleted and used to create a desktop shortcut.

![Games](assets/games.png)

### Adding or editing a game

The game dialog has a live preview on the left and the form on the right:

| Field | Description |
| --- | --- |
| Expansion | Classic, The Burning Crusade or Wrath of the Lich King. Picking one fills in its default media |
| Name | Shown on Home, in the sidebar and in shortcuts |
| Executable | The client's `Wow.exe` |
| Background video, logo, icon | Bundled media, or your own file with the upload button (copied to `assets/custom`) |
| Show on Home | Adds the game to the Home dock |

![Add game](assets/add-game.png)

## Game settings

The gear on Home opens the settings of the selected game, grouped in categories:

| Category | Content |
| --- | --- |
| Launch | Extra launch arguments, process priority and clearing the `Cache` folder before starting |
| Server | Realm list and realm. Realm lists that are not in the server catalog can be saved for later games |
| Graphics | Resolution, refresh rate, window mode, vertical sync and multisampling |
| Effects | View distance, environment and ground detail, shadows, textures and filtering, weather, particles, and the glow and death effects |
| Sound | What plays (effects, music, ambience, speech), output device, quality and channels, and the volumes |

The launcher writes these settings to the client's `WTF\Config.wtf` and `realmlist.wtf`, keeping every line it does not manage. On boot it compares them with the files: when the game changed its configuration, a dialog asks whether to keep the game's or the launcher's.

Themes can lay out the Graphics and Effects categories with their own panels; see [Themes](themes.md#layouts).

## Desktop shortcuts

**Create shortcut** on a game card writes a shortcut on the desktop with the game's icon:

| When opened | Effect |
| --- | --- |
| Open the launcher on this game | Opens ZForge, or brings it to the front, with the game selected on Home |
| Launch the game | Opens ZForge and starts the game right away, with the last launch choice of the game or with the account, realm and character picked in the dialog, optionally in the background |

Shortcuts pass the choice as command line arguments (`--game`, `--launch`, `--account`, `--realm`, `--character`, `--headless`). Only one ZForge runs at a time: opening a shortcut while it is open hands the arguments to the running launcher.
