import React from 'react';
import { Scene01_Hook_Chips_vs_Potatoes } from './Scene01_Hook_Chips_vs_Potatoes';
import { Scene02_Bliss_Point_Engineering } from './Scene02_Bliss_Point_Engineering';
import { Scene03_Stripping_Satiety_Signals } from './Scene03_Stripping_Satiety_Signals';
import { Scene04_Whole_vs_Processed_Comparison } from './Scene04_Whole_vs_Processed_Comparison';
import { Scene05_Targeting_Children } from './Scene05_Targeting_Children';
import { Scene06_Food_Deserts_Low_Income_Communities } from './Scene06_Food_Deserts_Low_Income_Communities';
import { Scene07_Industry_Funded_Science } from './Scene07_Industry_Funded_Science';
import { Scene08_Lean_Washing } from './Scene08_Lean_Washing';
import { Scene09_It_s_Just_Business } from './Scene09_It_s_Just_Business';
import { Scene10_Coca_Cola_Growth_Opportunity } from './Scene10_Coca_Cola_Growth_Opportunity';
import { Scene11_That_s_the_Problem } from './Scene11_That_s_the_Problem';
import { Scene12_Fight_Back } from './Scene12_Fight_Back';
export const SCENE_COMPONENTS: Record<string, React.FC> = {
  'hook': Scene01_Hook_Chips_vs_Potatoes,
  'bliss-point': Scene02_Bliss_Point_Engineering,
  'satiety-removal': Scene03_Stripping_Satiety_Signals,
  'comparison': Scene04_Whole_vs_Processed_Comparison,
  'children-targeting': Scene05_Targeting_Children,
  'food-deserts': Scene06_Food_Deserts_Low_Income_Communities,
  'funded-science': Scene07_Industry_Funded_Science,
  'lean-washing': Scene08_Lean_Washing,
  'business-logic': Scene09_It_s_Just_Business,
  'coke-quote': Scene10_Coca_Cola_Growth_Opportunity,
  'problem-statement': Scene11_That_s_the_Problem,
  'fight-back': Scene12_Fight_Back,
};
