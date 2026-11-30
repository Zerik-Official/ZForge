import { call } from "../bridge";
import type { LaunchChoice } from "@/types/domains/accounts";
import type { SessionSnapshot } from "@/types/domains/session";

export class SessionApi {
  getSession(): Promise<SessionSnapshot> {
    return call("get_session");
  }

  /** Start a game; progress and late errors arrive through `session://changed`. */
  launchGame(gameId: string, choice?: LaunchChoice): Promise<void> {
    return call("launch_game", { gameId, choice: choice ?? null });
  }

  /** Send the code the login server asks for; the login goes on with it. */
  submitAuthCode(code: string): Promise<void> {
    return call("submit_auth_code", { code });
  }

  /** Close the code dialog and cancel the login. */
  cancelAuth(): Promise<void> {
    return call("cancel_auth");
  }
}

export const sessionApi = new SessionApi();
