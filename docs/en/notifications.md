# Notifications

ZForge can show Windows notifications for game events while you are doing something else. They need a 3.3.5a client with WoWControlSDK.

![Notifications settings](assets/notifications.png)

| Event | Notification |
| --- | --- |
| Friend online or offline | Name, level, class and zone |
| Whisper | The message, with a text box and **Reply** that answers that whisper without opening the game |
| Group invitation | **Accept** and **Decline** |
| Summon | Who summons you and where, with **Accept** and **Decline** |
| Dungeon Finder | The dungeon and your role, with **Enter** and **Leave queue** |
| Trade request | **Accept** and **Decline** |
| Duel request | **Accept** and **Decline** |
| Battleground or arena ready | **Enter**, and **Leave queue** when the game allows it |

Answers are sent to the game through the same functions its buttons use. Clicking a notification brings the game to the front.

With **Only when the game is in the background**, nothing is notified while the game window is in front. Each kind of event can be turned off on its own under **Notify me about**.

With WoWControlSDK 2.4.0 or newer, notifications about another player show the portrait of their race and gender. Invitations and trade requests only carry a name, so their portrait appears when that player is in your friend list or your group.
