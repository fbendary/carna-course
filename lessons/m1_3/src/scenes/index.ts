import React from 'react';
import { Scene01_Hook } from './Scene01_Hook';
import { Scene02_Objection } from './Scene02_Objection';
import { Scene03_Math } from './Scene03_Math';
import { Scene04_Comparison } from './Scene04_Comparison';
import { Scene05_Reframe } from './Scene05_Reframe';
import { Scene06_Priority } from './Scene06_Priority';
import { Scene07_PlanningGap } from './Scene07_PlanningGap';
import { Scene08_Willpower } from './Scene08_Willpower';
import { Scene09_Cycle } from './Scene09_Cycle';
import { Scene10_Umbrella } from './Scene10_Umbrella';
import { Scene11_FoodEnvironment } from './Scene11_FoodEnvironment';
import { Scene12_WrongTool } from './Scene12_WrongTool';
import { Scene13_ChangeEnvironment } from './Scene13_ChangeEnvironment';
import { Scene14_Cooking } from './Scene14_Cooking';
import { Scene15_Skill } from './Scene15_Skill';
import { Scene16_Payoff } from './Scene16_Payoff';
import { Scene17_NotAChef } from './Scene17_NotAChef';
import { Scene18_RealPicture } from './Scene18_RealPicture';
import { Scene19_Close } from './Scene19_Close';

export const SCENE_COMPONENTS: Record<string, React.FC> = {
  s01: Scene01_Hook,
  s02: Scene02_Objection,
  s03: Scene03_Math,
  s04: Scene04_Comparison,
  s05: Scene05_Reframe,
  s06: Scene06_Priority,
  s07: Scene07_PlanningGap,
  s08: Scene08_Willpower,
  s09: Scene09_Cycle,
  s10: Scene10_Umbrella,
  s11: Scene11_FoodEnvironment,
  s12: Scene12_WrongTool,
  s13: Scene13_ChangeEnvironment,
  s14: Scene14_Cooking,
  s15: Scene15_Skill,
  s16: Scene16_Payoff,
  s17: Scene17_NotAChef,
  s18: Scene18_RealPicture,
  s19: Scene19_Close,
};
