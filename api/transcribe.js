import { Configuration, OpenAIApi } from "openai";

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});

const openai = new OpenAIApi(configuration);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { audioUrl } = req.body;

    if (!audioUrl) {
      return res.status(400).json({ error: "No audio URL provided" });
    }

    const transcription = await openai.audio.transcriptions.create({
      file: audioUrl,
      model: "whisper-1",
    });

    // Remove fillers and extra spaces
    let text = transcription.text
      .replace(/\b(erm|uh|ah)\b/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();

    res.status(200).json({ transcription: text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Transcription failed" });
  }
}
