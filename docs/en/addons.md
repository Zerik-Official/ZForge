# Addons

**Addons** manages the addons installed in a game's `Interface\AddOns` folder.

![Addons](assets/addons.png)

## Manager

1. Pick the game, the account and, optionally, a character. Accounts and characters come from the game's `WTF\Account` folders, so log in once with the game first. Both lists have a search box.
2. Turn addons on or off. The launcher writes `Name: enabled` or `Name: disabled` in the same `AddOns.txt` the game's addon list uses: the account's, or the character's for a single character. Every other line of the file is kept.
3. Use the search box and the **All**, **Enabled**, **Disabled** and **With problems** filters, and **Enable shown** / **Disable shown** for the visible addons.

Each addon shows its title, version, author and notes, with tags for load on demand, another interface version and missing dependencies.

| Action | Effect |
| --- | --- |
| **Install zip** | Installs every folder of the zip that has a `.toc` with its own name, up to four levels deep, replacing addons with the same name. Archives larger than 1 GiB or with more than 50,000 entries are refused |
| **Delete** | Removes the addon folder after a confirmation. Its saved settings in `WTF` are kept |
| **Open folder** | Opens `Interface\AddOns` |

Close the game before changing addons: it writes the addon list again when it closes. The view warns while the selected game is running.

## Addon check

On boot, ZForge reads the code of the installed addons looking for `.toc` problems and calls that can act on your items, gold or guild without you noticing. Results are cached per addon and only addons whose files changed are read again. It can be turned off in Settings › General.

Addons with findings get a badge by severity; opening it shows each finding with the file, the line and the code where it appears, and what the rule means.

| Severity | Rules |
| --- | --- |
| Risk | Deletes items (`DeleteCursorItem`); sends gold by mail (`SetSendMailMoney`); hands over gold (`PickupPlayerMoney`, `AddTradeMoney`, `SetTradeMoney`); withdraws guild bank gold; confirms dialogs for you (`StaticPopup_OnClick`) |
| Review | Manages the guild (removes, demotes, changes the leader, disbands); accepts trades; runs code received from other players; packed or obfuscated code |
| Check | Sends mail; runs generated code (`loadstring`, `RunScript`); logs out or quits; uses the auction house; changes function environments (`setfenv`) |
| `.toc` | Missing `.toc`, files listed but missing, no interface version, missing dependencies, made for another version |

The check only counts real calls to the game functions, ignoring comments and text. Many of these calls have legitimate uses, such as a *delete gray items* option you turn on or a mail addon sending what you type, so a finding is a reason to look, not proof that an addon is harmful.
