// Scene registry: id (as in storyboard.ts) -> component. All ids are pre-registered; builders replace the stub files.
import type React from "react";
import type { SceneProps } from "../types";
import Hook from "./hook";
import Chimera from "./chimera";
import Reveal from "./reveal";
import Swipe from "./swipe";
import Mirror from "./mirror";
import Sim from "./sim";
import Report from "./report";
import Group from "./group";
import Limits from "./limits";
import Close from "./close";

export const scenes: Record<string, React.FC<SceneProps>> = {
  "hook": Hook,
  "chimera": Chimera,
  "reveal": Reveal,
  "swipe": Swipe,
  "mirror": Mirror,
  "sim": Sim,
  "report": Report,
  "group": Group,
  "limits": Limits,
  "close": Close,
};
