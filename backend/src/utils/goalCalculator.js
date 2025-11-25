// src/utils/goalCalculator.js

/**
 * Calculate BMR using Mifflin-St Jeor Formula
 * @param {number} weight - in kg
 * @param {number} height - in cm
 * @param {number} age
 * @param {string} gender - "male" / "female"
 */

export function calculateBMR(weight, height, age, gender) {
  if (!weight || !height || !age || !gender) return null;

  if (gender === "male") {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

/**
 * Returns activity multiplier for TDEE calculation
 */
export function getActivityMultiplier(level) {
  const map = {
    low: 1.2,
    medium: 1.55,
    high: 1.725,
  };
  return map[level] || 1.55;
}

/**
 * Calculate Daily Calorie Goal based on fitness objective
 * @param {number} tdee
 * @param {string} goal
 */
export function adjustCaloriesForGoal(tdee, goal) {
  if (!tdee) return null;

  switch (goal) {
    case "weight_loss":
      return Math.round(tdee - 400); // deficit
    case "muscle_gain":
      return Math.round(tdee + 300); // surplus
    case "maintenance":
    default:
      return Math.round(tdee);
  }
}

/**
 * Calculate macronutrient targets
 * @param {number} calorieGoal
 */
export function calculateMacros(calorieGoal) {
  if (!calorieGoal) return null;

  // Protein: 30%, Carbs: 40%, Fats: 30%
  const proteinCalories = calorieGoal * 0.30;
  const carbsCalories = calorieGoal * 0.40;
  const fatCalories = calorieGoal * 0.30;

  return {
    protein: Math.round(proteinCalories / 4),  // 4 calories per gram
    carbs: Math.round(carbsCalories / 4),
    fats: Math.round(fatCalories / 9), // 9 calories per gram
  };
}

/**
 * Master Goal Calculator (used in Goal Controller)
 * @param {Object} profile - user profile object
 */
export function generateGoalTargets(profile) {
  if (!profile) return null;

  const { weight, height, age, gender, activityLevel, fitnessGoal } = profile;

  const bmr = calculateBMR(weight, height, age, gender);
  const tdee = bmr * getActivityMultiplier(activityLevel);

  const calorieGoal = adjustCaloriesForGoal(tdee, fitnessGoal);
  const macros = calculateMacros(calorieGoal);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calorieGoal,
    macros, // { protein, carbs, fats }
  };
}
