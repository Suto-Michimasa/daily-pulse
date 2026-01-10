import type {
  FitbitActivityResponse,
  FitbitFoodResponse,
  FitbitSleepResponse,
  FitbitWeightResponse,
} from "./types.js";

const FITBIT_API_BASE = "https://api.fitbit.com";

export class FitbitClient {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  private async request<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${FITBIT_API_BASE}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Fitbit API error: ${response.status} - ${error}`);
    }

    return response.json() as Promise<T>;
  }

  /**
   * 指定日の睡眠データを取得
   */
  async getSleep(date: string): Promise<FitbitSleepResponse> {
    return this.request<FitbitSleepResponse>(
      `/1.2/user/-/sleep/date/${date}.json`
    );
  }

  /**
   * 指定日の体重データを取得
   */
  async getWeight(date: string): Promise<FitbitWeightResponse> {
    return this.request<FitbitWeightResponse>(
      `/1/user/-/body/log/weight/date/${date}.json`
    );
  }

  /**
   * 指定日の運動データを取得
   */
  async getActivities(date: string): Promise<FitbitActivityResponse> {
    return this.request<FitbitActivityResponse>(
      `/1/user/-/activities/date/${date}.json`
    );
  }

  /**
   * 指定日の食事データを取得
   */
  async getFood(date: string): Promise<FitbitFoodResponse> {
    return this.request<FitbitFoodResponse>(
      `/1/user/-/foods/log/date/${date}.json`
    );
  }
}
