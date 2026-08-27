export default async function handler(req, res) {
  // Vercel automatically injects that existing key right here safely!
  const apiKey = process.env.GEMINI_API_KEY; 
  const { prompt } = JSON.parse(req.body || '{}');

  try {
    // The server talks to Google AI Studio securely behind the scenes
    const response = await fetch(`https://googleapis.com{apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });

    const data = await response.json();
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

    // Send the clean answer back to your frontend website
    return res.status(200).json({ text: aiText });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
