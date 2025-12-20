import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY});

export async function getNutritionFromAI(foodName, quantity) {
  const prompt = `
  Provide estimated calories and protein ONLY in JSON format for:
  ${quantity} ${foodName}

  Response format:
  {
    "calories": number,
    "protein": number
  }
  `;

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return result;
  } catch (err) {
    console.log("OpenAI Nutrition Error:", err);
    return { calories: 0, protein: 0 };
  }
}
