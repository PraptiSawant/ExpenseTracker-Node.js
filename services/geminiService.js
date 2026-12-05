const { GoogleGenAI, Type } = require('@google/genai');

const ai = new GoogleGenAI({});

exports.categorizeExpense = async (description) => {

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Categorize this expense description into the single best matching category: "${description}"`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              enum: ['Food', 'Fuel', 'Electricity', 'Movie', 'Shopping', 'Travel', 'Other']
            }
          },
          required: ['category']
        }
      }
    });

    const parsed = JSON.parse(response.text);
    return parsed.category;
  } catch (err) {
    console.error('Gemini Categorization Error:', err.message);
    return 'Other'; 
  }
};