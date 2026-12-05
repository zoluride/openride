export interface StabilisationInput {
  earnings: number;
  hoursOnline: number;
  tripsCompleted: number;
  acceptanceRate: number;
}

export interface StabilisationResult {
  eligible: boolean;
  reason?: string;
  shortfall: number;
  bonus: number;
  totalPayout: number;
}

const STABILISATION_CONFIG = {
  MINIMUM_GROSS_FLOOR: 20000,
  MAXIMUM_BONUS_CAP: 3000,
  MINIMUM_HOURS_ONLINE: 10,
  MINIMUM_TRIPS_COMPLETED: 8,
  MINIMUM_ACCEPTANCE_RATE: 60,
  MAXIMUM_USES_PER_MONTH: 5,
};

export function calculateStabilisation(input: StabilisationInput): StabilisationResult {
  const { earnings, hoursOnline, tripsCompleted, acceptanceRate } = input;

  // Check eligibility
  if (hoursOnline < STABILISATION_CONFIG.MINIMUM_HOURS_ONLINE) {
    return {
      eligible: false,
      reason: `Minimum ${STABILISATION_CONFIG.MINIMUM_HOURS_ONLINE} hours online required`,
      shortfall: 0,
      bonus: 0,
      totalPayout: earnings,
    };
  }

  if (tripsCompleted < STABILISATION_CONFIG.MINIMUM_TRIPS_COMPLETED) {
    return {
      eligible: false,
      reason: `Minimum ${STABILISATION_CONFIG.MINIMUM_TRIPS_COMPLETED} trips completed required`,
      shortfall: 0,
      bonus: 0,
      totalPayout: earnings,
    };
  }

  if (acceptanceRate < STABILISATION_CONFIG.MINIMUM_ACCEPTANCE_RATE) {
    return {
      eligible: false,
      reason: `Minimum ${STABILISATION_CONFIG.MINIMUM_ACCEPTANCE_RATE}% acceptance rate required`,
      shortfall: 0,
      bonus: 0,
      totalPayout: earnings,
    };
  }

  // Calculate shortfall
  const shortfall = Math.max(0, STABILISATION_CONFIG.MINIMUM_GROSS_FLOOR - earnings);

  // Calculate bonus (capped at maximum)
  const bonus = Math.min(shortfall, STABILISATION_CONFIG.MAXIMUM_BONUS_CAP);

  return {
    eligible: shortfall > 0,
    shortfall,
    bonus,
    totalPayout: earnings + bonus,
  };
}
