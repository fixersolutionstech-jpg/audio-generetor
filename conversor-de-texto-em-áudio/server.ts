import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Helper to convert raw PCM (24000Hz, 16bit, mono) into playable and downloadable WAV format
function pcmToWav(pcmBuffer: Buffer, sampleRate: number = 24000): Buffer {
  const bufferSize = pcmBuffer.length;
  const wavBuffer = Buffer.alloc(44 + bufferSize);

  // RIFF-WAVE header
  wavBuffer.write("RIFF", 0);
  wavBuffer.writeUInt32LE(36 + bufferSize, 4); // Chunk size
  wavBuffer.write("WAVE", 8);
  wavBuffer.write("fmt ", 12);
  wavBuffer.writeUInt32LE(16, 16); // Subchunk1Size
  wavBuffer.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
  wavBuffer.writeUInt16LE(1, 22); // NumChannels (1 mono)
  wavBuffer.writeUInt32LE(sampleRate, 24); // SampleRate
  wavBuffer.writeUInt32LE(sampleRate * 2, 28); // ByteRate (SampleRate * NumChannels * BitsPerSample/8)
  wavBuffer.writeUInt16LE(2, 32); // BlockAlign (NumChannels * BitsPerSample/8)
  wavBuffer.writeUInt16LE(16, 34); // BitsPerSample
  wavBuffer.write("data", 36);
  wavBuffer.writeUInt32LE(bufferSize, 40); // Subchunk2Size

  pcmBuffer.copy(wavBuffer, 44);
  return wavBuffer;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  // API endpoint for Text-to-Speech
  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voice = "Kore", accent = "pt-BR", style = "documentary", customStyle = null } = req.body;

      if (!text || text.trim().length === 0) {
        return res.status(400).json({ error: "Por favor, digite um texto para converter em áudio." });
      }

      if (text.length > 5000) {
        return res.status(400).json({ error: "O texto inserido é muito longo. O limite máximo é de 5000 caracteres." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "A chave API do Gemini (GEMINI_API_KEY) não está configurada. Por favor, configure-a no painel de Secrets." 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Default Style attributes
      let styleInfo = {
        tone: "Deep, calm, authoritative, reflective",
        emotion: "Subtle motivation, intellectual intensity",
        pacing: "Slow to medium, with deliberate pauses",
        delivery: "Cinematic, immersive, like a philosophical documentary",
        instructions: "Speak with gravity and clarity. Emphasize key philosophical ideas. Use pauses after important sentences. Maintain a controlled, confident tone. Avoid exaggeration — keep it intelligent, grounded, and powerful."
      };

      if (style === "storyteller") {
        styleInfo = {
          tone: "Mágico, caloroso, misterioso e bastante acolhedor",
          emotion: "Curiosidade, admiração profunda, suspense leve",
          pacing: "Médio, porém expressivo, marcando tensões narrativas com sutileza",
          delivery: "Convidativo, como uma história narrada à beira da lareira, rica em entonações",
          instructions: "Adote um tom caloroso, aconchegante e amigável. Use pequenas mudanças de ritmo para simular mistério e surpresa. Use pausas expressivas para reter a imaginação de quem ouve."
        };
      } else if (style === "speaker") {
        styleInfo = {
          tone: "Enérgico, dinâmico, confiante, acolhedor e altamente inspirador",
          emotion: "Forte entusiasmo, otimismo indestrutível, determinação",
          pacing: "Médio a rápido, enérgico, direto e imponente",
          delivery: "Discurso motivacional e carismático, com alto impacto, como uma palestra TEDx de liderança",
          instructions: "Fale com vigor, entusiasmo visível e paixão contagiante. Utilize uma cadência viva para motivar o espectador. Mantenha-se confiante, acolhedor e focado na clareza."
        };
      } else if (style === "meditation") {
        styleInfo = {
          tone: "Extremamente gentil, sereno, com tom suave, sussurrado e profundamente pacífico",
          emotion: "Paz absoluta, calmaria, relaxamento corporal e mental total",
          pacing: "Bastante lento, com pausas intencionalmente longas e espaçadas para respiração",
          delivery: "Sussurrado de perto, intimista, suave, etéreo e reconfortante",
          instructions: "Fale num sussurro suave e ultra pacífico. Mantenha a voz mansa, doce e desacelerada. Crie pausas de 2 a 3 segundos entre orações para permitir a simulação de respiração guiada."
        };
      } else if (style === "informative") {
        styleInfo = {
          tone: "Neutro, límpido, estritamente profissional, informativo e de absoluta credibilidade",
          emotion: "Imparcialidade, sobriedade, objetividade científica",
          pacing: "Médio, linear, firme e cadenciado",
          delivery: "Estilo padrão de locução jornalística tradicional de rádio clássico ou jornal nacional",
          instructions: "Fale com altíssima clareza de articulação das palavras. Evite inflexões emotivas ou carismáticas. Mantenha um ritmo constante, polido e contínuo, transmitindo seriedade e objetividade."
        };
      } else if (style === "custom" && customStyle) {
        styleInfo = {
          tone: customStyle.tone || "Neutral",
          emotion: customStyle.emotion || "None",
          pacing: customStyle.pacing || "Medium",
          delivery: customStyle.delivery || "Standard speaking",
          instructions: customStyle.instructions || "Speak clearly."
        };
      }

      const accentLabel = accent === "pt-BR" 
        ? "Português do Brasil (Sotaque brasileiro padrão límpido, com pronúncia harmônica padrão das vogais e sonoridade quente brasileira)" 
        : "Português de Portugal (Sotaque lusitano europeu autêntico, pronúncia típica de Portugal continental, com correta redução de vogais átonas e ritmo característico português)";

      const systemPrompt = `Você é um gerador de áudio Text-to-Speech profissional que compreende com perfeição o controle de prosódia, nuances afetivas e ritmo.
IDIOMA E ACENTO: Você falará exclusivamente em ${accentLabel}.
É de extrema importância que as inflexões, expressões e sonoridades sejam 100% autênticas deste território selecionado da língua portuguesa.

ESTILO E LOCUÇÃO REQUERIDOS:
- Tom de Voz Principal: ${styleInfo.tone}
- Emoção Dominante: ${styleInfo.emotion}
- Ritmo de Fala (Pacing): ${styleInfo.pacing}
- Estilo de Entrega: ${styleInfo.delivery}
- Instruções Específicas: ${styleInfo.instructions}

Agora, leia em português o seguinte texto de maneira totalmente profissional e expressiva, adotando à risca todas as diretrizes de sotaque, tom e ritmo configurados acima. Não inclua observações, saudações próprias nem conclusões como "Certo, aqui está". Apenas comece a ler a mensagem solicitada imediatamente e encerre assim que terminar de ler o texto.

Texto a ser convertido em áudio:
"${text}"`;

      // Make API call to the Gemini TTS model
      const ttsResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: systemPrompt }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice }, // Puck, Charon, Kore, Fenrir, Zephyr
            },
          },
        },
      });

      const rawBase64 = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!rawBase64) {
        console.error("Gemini Response debug:", JSON.stringify(ttsResponse, null, 2));
        return res.status(500).json({ 
          error: "O modelo não retornou dados de áudio válidos. Experimente ajustar o texto ou escolher outro estilo narrativo." 
        });
      }

      // Convert raw PCM bytes to WAV format
      const rawPcmBuffer = Buffer.from(rawBase64, "base64");
      const playableWavBuffer = pcmToWav(rawPcmBuffer, 24000);
      const outputBase64 = playableWavBuffer.toString("base64");

      res.json({
        success: true,
        audio: outputBase64,
        mimeType: "audio/wav",
        voice,
        accent,
        style,
        textLength: text.length
      });

    } catch (error: any) {
      console.error("Error generating TTS:", error);
      res.status(500).json({ 
        error: error?.message || "Ocorreu um erro no servidor ao processar o seu áudio." 
      });
    }
  });

  // Serve static files / integration with Vite
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server and Vite working on port http://localhost:${PORT}`);
  });
}

startServer();
