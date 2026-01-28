export interface LotteryDraw {
  issue: string;
  date: string;
  red: number[];
  blue: number;
}

export interface Prediction {
  red: number[];
  blue: number;
  reasoning?: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  FETCHING_HISTORY = 'FETCHING_HISTORY',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}