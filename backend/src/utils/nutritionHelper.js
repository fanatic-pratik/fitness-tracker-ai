import fetch from "node-fetch";

export async function getNutritionFromAPI(query) {
  try {
    const apiKey = process.env.CALORIE_NINJAS_API_KEY;
    if (!apiKey) {
      console.error("❌ Missing CALORIE_NINJAS_API_KEY in .env");
      return null;
    }

    const trimmedKey = apiKey.trim();
    const url = `https://api.calorieninjas.com/v1/nutrition?query=${encodeURIComponent(query)}`;

    console.log("🔍 Fetching nutrition for:", query);
    console.log("🌐 API URL:", url);

    const response = await fetch(url, {
      headers: { "X-Api-Key": trimmedKey },
    });

    console.log("📊 Response Status:", response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Nutrition API Error:", response.statusText, errorText);
      return null;
    }

    const data = await response.json();
    console.log("📦 API Response Data:", data);

    // Handle both old array format and new items format
    let items = Array.isArray(data) ? data : data.items;
    
    if (!Array.isArray(items) || items.length === 0) {
      console.warn("⚠️ No nutrition data found for query:", query);
      return null;
    }

    const item = items[0]; // first food result

    const carbs = Number(item.carbohydrates_total_g) || 0;
    const fat = Number(item.fat_total_g) || 0;
    const fiber = Number(item.fiber_g) || 0;
    const protein = Number(item.protein_g) || 0;

    // Auto calories calculation (proper formula: carbs & protein = 4 cal/g, fat = 9 cal/g)
    const calories = Math.round((carbs * 4) + (protein * 4) + (fat * 9));

    console.log("✅ Nutrition data extracted successfully");

    return {
      foodName: item.name || "Unknown Food",
      calories: calories || 0,
      carbs: item.carbohydrates_total_g || 0,
      protein: item.protein_g || 0,
      fats: item.fat_total_g || 0,
      sugar: item.sugar_g || 0,
      fiber: fiber || 0,
      raw: item
    };

  } catch (err) {
    console.error("❌ CalorieNinjas fetch error:", err.message);
    console.error("Stack:", err.stack);
    return null;
  }
}
