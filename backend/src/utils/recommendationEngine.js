// backend/src/utils/recommendationEngine.js

export function getRecommendations({ calories, water, workouts, goals }) {
  const suggestions = [];

  // --- Calorie Based Recommendations ---
  if (calories.todayIntake < goals.dailyCalories) {
    suggestions.push("You are below your target calories. Add one more healthy meal.");
  } else if (calories.todayIntake > goals.dailyCalories + 200) {
    suggestions.push("You consumed higher calories today. Reduce sugar or fried food.");
  } else {
    suggestions.push("Great! You are close to your calorie goal.");
  }

  // --- Water Based Recommendations ---
  if (water.todayIntake < goals.dailyWater) {
    suggestions.push("Increase your water intake. You are below today’s goal.");
  } else {
    suggestions.push("Good job staying hydrated!");
  }

  // --- Workout Based Recommendations ---
  if (workouts.totalMinutes < goals.dailyWorkout) {
    suggestions.push("Consider adding a short walk or stretching session.");
  } else {
    suggestions.push("Great workout today! You're staying active.");
  }

  return suggestions;
}
