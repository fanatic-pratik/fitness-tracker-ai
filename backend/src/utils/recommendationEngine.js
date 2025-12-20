export function getRecommendations({ today, weekly, goals, consistency = {} }) {
  const rec = [];

  // =====================
  // DAILY CALORIE ANALYSIS
  // =====================
  const calorieDiff = today.calories - goals.dailyCalories;
  if (calorieDiff < -150) {
    rec.push({
      type: "nutrition",
      priority: "high",
      message: `You're ${Math.abs(calorieDiff)} calories under today's target. Add a balanced snack with protein.`,
      action: "Add a healthy snack"
    });
  } else if (calorieDiff > 200) {
    rec.push({
      type: "nutrition",
      priority: "medium",
      message: `You've exceeded your calorie goal by ${calorieDiff}. Light meals for the rest of the day.`,
      action: "Choose low-calorie foods"
    });
  } else if (calorieDiff >= -150 && calorieDiff <= 200) {
    rec.push({
      type: "nutrition",
      priority: "low",
      message: "Your calorie intake is perfectly balanced today! Keep it up.",
      action: "Maintain current eating"
    });
  }

  // =====================
  // MACRO BALANCE
  // =====================
  const proteinGoal = goals.protein || 150;
  const carbsGoal = goals.carbs || 300;
  const fatsGoal = goals.fats || 70;
  
  if (today.protein && today.protein < proteinGoal * 0.8) {
    rec.push({
      type: "nutrition",
      priority: "high",
      message: `Low protein intake today. Add chicken, fish, eggs, or dairy.`,
      action: "Increase protein sources"
    });
  }

  // =====================
  // WATER ANALYSIS
  // =====================
  const waterGoal = goals.water || 3000;
  const waterPercentage = (today.water / waterGoal) * 100;
  
  if (today.water < waterGoal * 0.7) {
    rec.push({
      type: "hydration",
      priority: "high",
      message: `Only ${waterPercentage.toFixed(0)}% of your water goal. Drink 500ml now!`,
      action: "Drink water immediately"
    });
  } else if (today.water < waterGoal) {
    rec.push({
      type: "hydration",
      priority: "medium",
      message: `${waterPercentage.toFixed(0)}% of water goal. Keep sipping!`,
      action: "Continue drinking water"
    });
  } else {
    rec.push({
      type: "hydration",
      priority: "low",
      message: "Excellent hydration! You've met your water goal.",
      action: "Maintain hydration"
    });
  }

  // =====================
  // WEEKLY TRENDS
  // =====================
  if (weekly.food) {
    const avgCalories = weekly.food.total / 7;
    if (avgCalories > goals.dailyCalories * 1.2) {
      rec.push({
        type: "trend",
        priority: "high",
        message: `Weekly average: ${Math.round(avgCalories)} cal/day. That's ${Math.round(avgCalories - goals.dailyCalories)} above goal.`,
        action: "Control portion sizes"
      });
    } else if (avgCalories < goals.dailyCalories * 0.8) {
      rec.push({
        type: "trend",
        priority: "high",
        message: `Weekly average: ${Math.round(avgCalories)} cal/day. Eating too little may slow progress.`,
        action: "Increase calorie intake slightly"
      });
    }
  }

  // =====================
  // WORKOUT CONSISTENCY
  // =====================
  const workoutGoal = goals.workoutsPerWeek || 4;
  if (weekly.workouts) {
    const workoutCount = weekly.workouts.count || 0;
    const workoutPercentage = (workoutCount / workoutGoal) * 100;
    
    if (workoutCount === 0) {
      rec.push({
        type: "fitness",
        priority: "high",
        message: "No workouts this week! Start with a 20-minute walk or light exercise today.",
        action: "Do any workout"
      });
    } else if (workoutPercentage < 75) {
      rec.push({
        type: "fitness",
        priority: "medium",
        message: `${workoutPercentage.toFixed(0)}% of weekly workout goal. ${workoutGoal - workoutCount} more sessions needed.`,
        action: "Schedule more workouts"
      });
    } else if (workoutPercentage >= 100) {
      rec.push({
        type: "fitness",
        priority: "low",
        message: `Great job! You've hit ${workoutPercentage.toFixed(0)}% of your weekly workout goal.`,
        action: "Maintain momentum"
      });
    }
  }

  // =====================
  // TODAY'S ACTIVITY
  // =====================
  const caloriesBurned = today.caloriesBurned || 0;
  if (caloriesBurned === 0 && new Date().getHours() > 12) {
    rec.push({
      type: "fitness",
      priority: "medium",
      message: "No workouts logged today. A quick 15-minute session can boost your progress.",
      action: "Start a quick workout"
    });
  }

  // =====================
  // MOTIVATIONAL INSIGHTS
  // =====================
  if (consistency.streak >= 7) {
    rec.push({
      type: "motivation",
      priority: "low",
      message: `🔥 ${consistency.streak}-day streak! You're building amazing habits.`,
      action: "Keep the streak going"
    });
  }

  if (weekly.food && weekly.workouts && weekly.food.count >= 4 && weekly.workouts.count >= 3) {
    rec.push({
      type: "motivation",
      priority: "low",
      message: "Perfect balance this week! Your dedication is showing results.",
      action: "Celebrate your progress"
    });
  }

  // Return sorted by priority
  return rec.sort((a, b) => {
    const priorityMap = { high: 1, medium: 2, low: 3 };
    return priorityMap[a.priority] - priorityMap[b.priority];
  }).slice(0, 5); // Return top 5 recommendations
}

export function getSuggestion(fitnessGoal, progress) {
  if (fitnessGoal === "weight_loss") {
    if (progress > 0.8) return "On track for weight loss! Maintain your calorie deficit.";
    if (progress > 0.5) return "Good progress! Push harder with workouts.";
    return "Need to increase deficit. Check your calories and add workouts.";
  }
  
  if (fitnessGoal === "muscle_gain") {
    if (progress > 0.8) return "Excellent gains! Keep up protein and heavy lifting.";
    if (progress > 0.5) return "Good progress! Increase protein intake.";
    return "Need more consistency. Lift heavier and eat more protein.";
  }
  
  if (fitnessGoal === "maintenance") {
    if (progress > 0.7) return "Perfect balance maintained! Keep your routine steady.";
    return "Stay consistent with your current routine.";
  }
  
  return "Keep tracking your progress daily!";
}
