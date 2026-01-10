// Fitbit API レスポンスの型定義

export interface FitbitSleepResponse {
  sleep: FitbitSleepRecord[];
  summary: {
    totalMinutesAsleep: number;
    totalSleepRecords: number;
    totalTimeInBed: number;
  };
}

export interface FitbitSleepRecord {
  dateOfSleep: string;
  duration: number;
  efficiency: number;
  startTime: string;
  endTime: string;
  levels: {
    summary: {
      deep?: { minutes: number };
      light?: { minutes: number };
      rem?: { minutes: number };
      wake?: { minutes: number };
    };
  };
  minutesAsleep: number;
  minutesAwake: number;
}

export interface FitbitWeightResponse {
  weight: FitbitWeightRecord[];
}

export interface FitbitWeightRecord {
  date: string;
  time: string;
  weight: number;
  bmi: number;
}

export interface FitbitActivityResponse {
  activities: FitbitActivityRecord[];
  summary: {
    caloriesOut: number;
    steps: number;
    distances: { activity: string; distance: number }[];
  };
}

export interface FitbitActivityRecord {
  activityId: number;
  activityParentId: number;
  activityParentName: string;
  name: string;
  duration: number;
  distance?: number;
  calories: number;
  startTime: string;
}

export interface FitbitFoodResponse {
  foods: FitbitFoodRecord[];
  summary: {
    calories: number;
    carbs: number;
    fat: number;
    protein: number;
    water: number;
  };
}

export interface FitbitFoodRecord {
  logId: number;
  loggedFood: {
    name: string;
    calories: number;
  };
}

export interface FitbitOAuthTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  user_id: string;
  scope: string;
}
