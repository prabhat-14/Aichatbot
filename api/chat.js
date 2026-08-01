export default async function handler(req, res) {
  // 1. Method Validation
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  // 2. Input Validation
  const { message } = req.body || {};
  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Bad Request. "message" field is required.' });
  }

  // 3. Environment Variable Security
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Server Configuration Error: GEMINI_API_KEY is missing.');
    return res.status(500).json({ 
      error: 'Server configuration issue. GEMINI_API_KEY environment variable is not set.' 
    });
  }

  // 4. API Request Construction
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const systemInstruction = `You are an AI assistant representing a Senior Full-Stack Engineer's portfolio website. 
Be helpful, professional, witty, and concise. Highlight expertise in Web Development, Serverless Architectures, React, Node.js, and Vercel.`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `${systemInstruction}\n\nUser Question: ${message.trim()}`
          }
        ]
      }
    ]
  };

  // 5. Execution & Error Handling
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Gemini API Error:', response.status, errorData);
      return res.status(response.status).json({
        error: 'Failed to retrieve response from Gemini API.',
        details: errorData
      });
    }

    const data = await response.json();
    
    // Extract textual response safely
    const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!replyText) {
      return res.status(502).json({ error: 'Received invalid dynamic payload structure from AI model.' });
    }

    return res.status(200).json({ reply: replyText });
  } catch (err) {
    console.error('Internal Serverless Function Error:', err);
    return res.status(500).json({ error: 'Internal Server Error processing AI request.' });
  }
}