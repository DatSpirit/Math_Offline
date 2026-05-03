export type StageType = 'regular' | 'boss';

export interface CampaignStage {
  id: number;
  type: StageType;
  name: string;
  theme: string;
  quote: string;
  targetScore: number; // For scripting/target range
  bossId?: number;
  rewards: {
    gold: number;
    gems: number;
    packType: 'R' | 'SR' | 'UR' | 'OPERATOR' | null;
  };
  isSideBranch?: boolean;
  parentStageId?: number;
}

export interface UserStageProgress {
  stageId: number;
  stars: number; // 0, 1, 2, 3
  isUnlocked: boolean;
  bestScore: number;
}

export interface CampaignState {
  currentStageId: number | null;
  progress: Record<number, UserStageProgress>;
  stages: CampaignStage[];
}
