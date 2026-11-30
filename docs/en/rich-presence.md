# Rich Presence

With Rich Presence on, Discord shows what you are doing in the game on your profile. It needs Discord running on the same computer and, for the details, a 3.3.5a client with WoWControlSDK; without the SDK it shows that you are playing.

![Rich Presence settings](assets/rich-presence.png)

## What Discord shows

| Moment | First line | Second line | Images |
| --- | --- | --- | --- |
| Starting | Starting World of Warcraft | | WoW icon |
| Login, realm list, character selection, character creation | The screen | | WoW icon, with the logo of the server or of its core (AzerothCore, TrinityCore) as the small image |
| Loading screen | On a loading screen | Loading percentage | The loading screen image |
| In the world | Name, level and experience | Status and group, such as *Away · In a party (2 of 5)* | The zone, with the class icon as the small image |

Hovering the large image shows the zone and sub-zone, or the dungeon with its difficulty; hovering the small one shows the race and class. The time since the game started counts up next to it.

Updates follow Discord's rate limit (one every few seconds), so a change in the game can take a moment to appear. Right after a loading screen, the loading screen image stays until the zone is known.

## Preview

The Rich Presence tab draws the activity as Discord shows it on a profile. The sequence plays every moment of a sample session (starting, login, realms, characters, character creation, loading, in the world, in a party or raid, a heroic dungeon, in combat, away and dead); the controls step through it or keep one moment on screen. While you play, **Right now** shows your real session.

## Privacy

| Option | Effect |
| --- | --- |
| Location | **Exact** (zone, sub-zone and difficulty), **Zone only**, **Random zone** or **Hidden** |
| Character name | Without it only the level is shown |
| Level and experience | The level, and the percentage to the next one below the level cap |
| Race and class | The class icon with the race and class on hover |
| Status | In combat, dead, ghost or away |
| Group | Party or raid and its size |
| Elapsed time | How long the game has been running |

**Random zone** shows a zone of your expansion instead of the real one, picked again every time you change zone, so other players cannot find you from Discord. With **Random zone** or **Hidden**, loading screens do not show where you are going either.
