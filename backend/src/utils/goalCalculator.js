export function calculateBMR(weight, height, age, gender) {
  if (gender === "male") {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  }
  return 10 * weight + 6.25 * height - 5 * age - 161;
}

export function getActivityMultiplier(level) {
  return { low: 1.2, medium: 1.55, high: 1.725 }[level] || 1.55;
}

export function generateGoalTargets(profile) {
  const { weight, height, age, gender, activityLevel, fitnessGoal } = profile;

  const bmr = calculateBMR(weight, height, age, gender);
  const tdee = bmr * getActivityMultiplier(activityLevel);

  let dailyCalories = tdee;
  if (fitnessGoal === "weight_loss") dailyCalories -= 400;
  if (fitnessGoal === "muscle_gain") dailyCalories += 300;

  dailyCalories = Math.round(dailyCalories);

  return {
    dailyCalories,
    protein: Math.round((dailyCalories * 0.3) / 4),
    carbs: Math.round((dailyCalories * 0.4) / 4),
    fats: Math.round((dailyCalories * 0.3) / 9),
    water: weight * 35,
    stepGoal: fitnessGoal === "weight_loss" ? 10000 : 8000,
    workoutsPerWeek: fitnessGoal === "muscle_gain" ? 5 : 4
  };
}
