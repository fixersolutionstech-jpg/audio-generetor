import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Pause, 
  Download, 
  Sparkles, 
  Volume2, 
  Languages, 
  Music, 
  Sliders, 
  User, 
  RotateCcw, 
  FileText, 
  History, 
  BookOpen, 
  Check, 
  X, 
  Info,
  Loader2,
  Trash2,
  Bookmark
} from "lucide-react";

// Types
interface CustomStyle {
  tone: string;
  emotion: string;
  pacing: string;
  delivery: string;
  instructions: string;
}

interface HistoryItem {
  id: string;
  text: string;
  voice: string;
  accent: string;
  style: string;
  audioUrl: string;
  timestamp: string;
  textLength: number;
}

// Preset Samples
const SAMPLES = {
  documentary: "A consciência humana é um farol solitário no vasto oceano cósmico. Olhamos para as estrelas não apenas para contemplar a sua beleza física, mas para decifrar a nossa própria história. O tempo, este rio invisível, molda impiedosamente cada montanha, cada império e cada lágrima, transformando o efêmero em eterno.",
  storyteller: "Era uma vez, nos confins de uma floresta sussurrante em Sintra, uma pequena lanterna de prata que se acendia sozinha sempre que a lua cheia tocava as copas das árvores. Diziam os antigos que aquela luz não iluminava o caminho físico, mas sim os sonhos esquecidos de quem ousasse caminhar por ali sem bússola.",
  speaker: "O teu maior adversário nunca será o mundo lá fora, mas sim aquela voz interna de dúvida que sussurra que ainda não estás preparado. Esquece as desculpas! Cada pequena ação de hoje constrói o gigante de amanhã. Levanta-te, foca no teu propósito e domina a tua jornada agora mesmo!",
  meditation: "Fecha os olhos suavemente... Sente o ar entrar pelas tuas narinas, trazendo frescura e serenidade. Ao expirar, deixa ir toda a tensão acumulada nos ombros, na mente. Nada para fazer agora, nenhum lugar onde ir. Apenas respira... aqui e agora... em paz profunda.",
  informative: "A Agência de Investigação Científica divulgou hoje o novo relatório sobre sustentabilidade urbana nas metrópoles da Lusofonia. De acordo com o documento oficial, a transição para energias renováveis reduziu em dezoito por cento as emissões poluentes nas principais capitais europeias e da América do Sul."
};

const STYLES_INFO = {
  documentary: {
    name: "Narrador de Documentário",
    description: "Cinematográfico, reflexivo e imersivo com gravidade intelectual.",
    tone: "Profundo, calmo, autoritário e contemplativo",
    emotion: "Motivação sutil, intensidade filosófica",
    pacing: "Lento a médio, com pausas dramáticas ponderadas",
    delivery: "Voz firme com presença cênica imersiva e inteligente",
    instructions: "Fale com peso e clareza. Destaque ideias profundas. Deixe silêncios breves após frases fortes."
  },
  storyteller: {
    name: "Contador de Histórias",
    description: "Mágico, emotivo, convidativo e envolvente de ficção.",
    tone: "Caloroso, misterioso, suave e intimista",
    emotion: "Curiosidade, admiração profunda, encanto sonhador",
    pacing: "Médio, expressivo, modulando tensões narrativas",
    delivery: "Acolhedor, carregado de entonação afetiva e pausas curiosas",
    instructions: "Adote um tom doce baseado em mistério. Traga variações no ritmo para prender a imaginação."
  },
  speaker: {
    name: "Palestrante Motivacional",
    description: "Altamente enérgico, inspirador, confiante e persuasivo.",
    tone: "Enérgico, dinâmico, confiante, caloroso e imponente",
    emotion: "Forte entusiasmo, paixão, atitude otimista",
    pacing: "Médio-rápido, rítmico, direto, focado na força das palavras",
    delivery: "Locução convincente de liderança, inspirando ação imediata",
    instructions: "Sopre energia e paixão na fala. Use cadência vigorosa, mantendo foco na clareza inspiradora."
  },
  meditation: {
    name: "Guia de Meditação",
    description: "Sussurrado, ultra suave, pacífico e desacelerado.",
    tone: "Extremamente gentil, sereno, com tom sussurrado e doce",
    emotion: "Relaxamento profundo, acolhimento absoluto, calmaria",
    pacing: "Bastante lento, com pausas generosas para simular respiração",
    delivery: "Focado no relaxamento consciente, místico e pacificador",
    instructions: "Fale de forma mansa e sussurrada. Use pausas nítidas de 2 a 3 segundos entre as orações."
  },
  informative: {
    name: "Informativo / Jornal",
    description: "Sério, claro, contínuo, neutro e de alta credibilidade.",
    tone: "Neutro, límpido, polido, estritamente corporativo e direto",
    emotion: "Imparcialidade acadêmica, sobriedade profissional",
    pacing: "Médio, linear, firme e cadenciado",
    delivery: "Clássico radialista de notícias ou jornalismo impresso falado",
    instructions: "Zele pela articulação irrepreensível. Evite floreios dramáticos. Ritmo perfeitamente constante."
  },
  custom: {
    name: "Personalizado (Engenharia Vocal)",
    description: "Ajuste manualmente todas as nuances da voz com instruções diretas.",
    tone: "Seu tom preferido",
    emotion: "Sua emoção preferida",
    pacing: "Média",
    delivery: "Sua forma de locução",
    instructions: "Suas diretrizes específicas."
  }
};

const VOICES = [
  { id: "Kore", name: "Kore", gender: "Feminino", desc: "Suave & Altamente Emotiva", color: "from-pink-500/20 to-rose-500/20 text-rose-300" },
  { id: "Puck", name: "Puck", gender: "Masculino", desc: "Jovem e Moderadamente Enérgico", color: "from-blue-500/20 to-teal-500/20 text-teal-300" },
  { id: "Charon", name: "Charon", gender: "Masculino", desc: "Profundo, Solene e Sombrio", color: "from-purple-500/20 to-indigo-500/20 text-indigo-300" },
  { id: "Fenrir", name: "Fenrir", gender: "Masculino", desc: "Imponente, Robusto e Forte", color: "from-amber-500/20 to-orange-500/20 text-orange-300" },
  { id: "Zephyr", name: "Zephyr", gender: "Feminino", desc: "Leve, Acolhedora e Calma", color: "from-emerald-500/20 to-cyan-500/20 text-cyan-300" }
];

export default function App() {
  const [text, setText] = useState(SAMPLES.documentary);
  const [voice, setVoice] = useState("Kore");
  const [accent, setAccent] = useState("pt-BR");
  const [style, setStyle] = useState("documentary");
  
  // Custom states
  const [customTone, setCustomTone] = useState("Fascinante, ameno e futurista");
  const [customEmotion, setCustomEmotion] = useState("Curiosidade tecnológica e mistério leve");
  const [customPacing, setCustomPacing] = useState("Médio com ligeiras acelerações poéticas");
  const [customDelivery, setCustomDelivery] = useState("Como um assistente virtual consciente");
  const [customInstructions, setCustomInstructions] = useState("Mantenha uma cadência levemente sintética e futurista, de forma carismática.");

  // Generation status
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active audio state
  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [audioVolume, setAudioVolume] = useState(0.8);
  const [loopEnabled, setLoopEnabled] = useState(false);

  // History state
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Refs
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Setup sample text when style changes
  const applyPresetSample = (presetStyle: string) => {
    if (presetStyle !== "custom" && SAMPLES[presetStyle as keyof typeof SAMPLES]) {
      setText(SAMPLES[presetStyle as keyof typeof SAMPLES]);
    }
  };

  // Loading steps animation
  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev >= 3) return 3;
          return prev + 1;
        });
      }, 1500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Loading text steps
  const stepsLabels = [
    "Iniciando síntese de Inteligência Vocal...",
    "Configurando acentuação regional e prosódia física...",
    "Computando expressividade emocional e pausas de respiração...",
    "Renderizando arquivo de áudio WAV masterizado..."
  ];

  // Sync controls with audio ref
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioVolume;
    }
  }, [audioVolume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = loopEnabled;
    }
  }, [loopEnabled]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.error("Falha ao tocar áudio:", err));
    }
  };

  // Handle setting active audio url
  const handleSelectAudioFromHistory = (item: HistoryItem) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setActiveAudioUrl(item.audioUrl);
    setIsPlaying(false);
    setCurrentTime(0);
    setVoice(item.voice);
    setAccent(item.accent);
    setStyle(item.style);
    setText(item.text);
    
    // Auto play
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.load();
        audioRef.current.play()
          .then(() => setIsPlaying(true))
          .catch((e) => console.log("Auto-play error handle:", e));
      }
    }, 150);
  };

  // Audio Event Handlers
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSeek = (value: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  // Generation call
  const generateVoice = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    setCurrentTime(0);
    setIsPlaying(false);

    try {
      const payload = {
        text,
        voice,
        accent,
        style,
        customStyle: style === "custom" ? {
          tone: customTone,
          emotion: customEmotion,
          pacing: customPacing,
          delivery: customDelivery,
          instructions: customInstructions,
        } : null
      };

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Ocorreu um erro ao gerar o áudio.");
      }

      // Format data url
      const dataUrl = `data:${data.mimeType};base64,${data.audio}`;
      setActiveAudioUrl(dataUrl);

      // Add to session history list
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        text,
        voice,
        accent,
        style,
        audioUrl: dataUrl,
        timestamp: new Date().toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        textLength: text.length
      };

      setHistory(prev => [newItem, ...prev]);

      // Trigger automatic load
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.load();
          audioRef.current.play()
            .then(() => setIsPlaying(true))
            .catch(err => console.log("O playback automático falhou, toque play manualmente:", err));
        }
      }, 200);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || "Houve uma falha inesperada de sintetização.");
    } finally {
      setIsGenerating(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
  };

  // Helpers to render labels of options
  const getStyleLabel = (styleId: string) => {
    return STYLES_INFO[styleId as keyof typeof STYLES_INFO]?.name || styleId;
  };

  // Fast format timer
  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const currentStyleData = STYLES_INFO[style as keyof typeof STYLES_INFO];

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Background radial atmosphere */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-35">
        <div className="absolute top-[-10%] left-[-15%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-15%] w-[60%] h-[60%] rounded-full bg-purple-500/10 blur-[140px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/60 backdrop-blur-md border-b border-slate-800/80 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/10">
            <Sparkles className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight text-white flex items-center gap-2">
              VozStudio <span className="text-indigo-400 font-sans">AI</span>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-300 font-mono py-0.5 px-2 rounded-full border border-indigo-500/20">
                Gemini Multi-Vozes
              </span>
            </h1>
            <p className="text-xs text-slate-400">Transformação natural de textos com controle de sotaques e sintonias dramáticas</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span className="text-xs font-medium text-slate-300 uppercase tracking-widest font-mono">Sistema Ativo</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
            <span>Sotaques: 🇧🇷 Brasil / 🇵🇹 Portugal</span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        
        {/* Left Column: Form Settings (spanning 7 cols) */}
        <section className="col-span-1 lg:col-span-7 flex flex-col gap-6" id="settings-panel">
          
          {/* Accent and Dialect Card */}
          <div className="bg-slate-900/40 backdrop-blur border border-slate-800 rounded-2xl p-5 flex flex-col gap-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-300 font-display uppercase tracking-wider flex items-center gap-2">
              <Languages className="w-4 h-4 text-indigo-400" />
              1. Escolha o Idioma / Sotaque (Accent)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                id="accent-br"
                onClick={() => setAccent("pt-BR")}
                className={`py-3 px-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition outline-none cursor-pointer ${
                  accent === "pt-BR"
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/10"
                    : "bg-slate-800/40 border-slate-750 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                <span className="text-2xl">🇧🇷</span>
                <span className="font-semibold text-sm">Português (Brasil)</span>
                <span className="text-[10px] opacity-75">Sotaque Brasileiro Natural</span>
              </button>

              <button
                id="accent-pt"
                onClick={() => setAccent("pt-PT")}
                className={`py-3 px-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition outline-none cursor-pointer ${
                  accent === "pt-PT"
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/10"
                    : "bg-slate-800/40 border-slate-750 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                <span className="text-2xl">🇵🇹</span>
                <span className="font-semibold text-sm">Português (Portugal)</span>
                <span className="text-[10px] opacity-75">Sotaque Lusitano Clássico</span>
              </button>
            </div>
          </div>

          {/* Voices Characters Selection */}
          <div className="bg-slate-900/40 backdrop-blur border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-slate-300 font-display uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-400" />
              2. Selecione a Personagem de Voz
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-5 gap-2">
              {VOICES.map((v) => {
                const isSelected = voice === v.id;
                return (
                  <button
                    key={v.id}
                    id={`voice-${v.id}`}
                    onClick={() => setVoice(v.id)}
                    className={`p-3 rounded-xl border flex flex-col items-center text-center transition cursor-pointer select-none ${
                      isSelected
                        ? "bg-indigo-500/10 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-500/5"
                        : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${v.color} flex items-center justify-center font-bold text-xs mb-2 border border-slate-850 shadow-inner`}>
                      {v.name[0]}
                    </div>
                    <span className="font-semibold text-xs tracking-tight">{v.name}</span>
                    <span className="text-[9px] text-slate-500 mt-0.5">{v.gender}</span>
                    <span className="text-[8px] leading-tight text-slate-500 mt-1 block font-mono h-[32px] overflow-hidden">
                      {v.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Style Narrative Selection */}
          <div className="bg-slate-900/40 backdrop-blur border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-300 font-display uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                3. Estilo Narrativo da Locução
              </h2>
              {style !== "custom" && (
                <button
                  onClick={() => applyPresetSample(style)}
                  className="text-[10px] text-indigo-400 font-mono flex items-center gap-1 hover:text-indigo-300 cursor-pointer bg-indigo-500/5 px-2 py-1 rounded border border-indigo-500/10"
                >
                  <BookOpen className="w-3 h-3" />
                  Carregar Amostra Geral
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.entries(STYLES_INFO).map(([key, value]) => {
                const isSelected = style === key;
                return (
                  <button
                    key={key}
                    id={`style-${key}`}
                    onClick={() => {
                      setStyle(key);
                      applyPresetSample(key);
                    }}
                    className={`p-3 rounded-xl border flex flex-col gap-1 items-start text-left transition h-full cursor-pointer ${
                      isSelected
                        ? "bg-indigo-500/10 border-indigo-500 text-indigo-300 ring-1 ring-indigo-500/20"
                        : "bg-slate-950/30 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300"
                    }`}
                  >
                    <span className="font-semibold text-xs text-white pb-0.5 border-b border-slate-800 w-full block">
                      {value.name}
                    </span>
                    <span className="text-[10px] leading-normal opacity-75 mt-1 text-slate-400">
                      {value.description}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom narrative parameters */}
            <AnimatePresence>
              {style === "custom" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden bg-slate-950/50 rounded-xl border border-slate-800/80 p-4 mt-2 flex flex-col gap-3 text-xs"
                >
                  <div className="text-xs text-indigo-400/80 font-mono mb-1 flex items-center gap-1">
                    <Sliders className="w-3 h-3" />
                    Console de Ajustes Personalizados:
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Tom de Voz (Tone)</label>
                      <input 
                        type="text"
                        value={customTone}
                        onChange={(e) => setCustomTone(e.target.value)}
                        placeholder="Ex: Profundo, sério, intimista"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Emoção Requerida (Emotion)</label>
                      <input 
                        type="text"
                        value={customEmotion}
                        onChange={(e) => setCustomEmotion(e.target.value)}
                        placeholder="Ex: Mistério leve, fascínio científico"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Ritmo de Fala (Pacing)</label>
                      <input 
                        type="text"
                        value={customPacing}
                        onChange={(e) => setCustomPacing(e.target.value)}
                        placeholder="Ex: Lento com pausas estratégicas"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Estilo de Locução (Delivery)</label>
                      <input 
                        type="text"
                        value={customDelivery}
                        onChange={(e) => setCustomDelivery(e.target.value)}
                        placeholder="Ex: Como um narrador clássico de rádio"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Instruções Extras de Estilo</label>
                    <textarea 
                      rows={2}
                      value={customInstructions}
                      onChange={(e) => setCustomInstructions(e.target.value)}
                      placeholder="Instruções para a voz, ex: Pronuncie as palavras com calma extrema. Destaque as pausas após pontos."
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Text input area */}
          <div className="bg-slate-900/40 backdrop-blur border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-semibold text-slate-300 font-display uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                4. Insira o Texto em Português
              </h2>
              <span className="text-[11px] text-slate-500 font-mono">
                {text.length}/5000 caract.
              </span>
            </div>

            <textarea
              id="speech-text-input"
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 5000))}
              placeholder="Digite ou cole aqui o texto que deseja transformar em áudio de alta fidelidade..."
              className="w-full bg-slate-950/70 border border-slate-800 rounded-xl p-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm leading-relaxed"
            />

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-rose-400 text-xs flex gap-2 items-start">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Falha de Sintetização:</span>
                  {errorMsg}
                </div>
              </div>
            )}

            {/* Submit button */}
            <button
              id="generate-button"
              onClick={generateVoice}
              disabled={isGenerating || text.trim().length === 0}
              className={`w-full py-4 px-6 rounded-xl font-display font-semibold text-sm flex items-center justify-center gap-2 tracking-wide cursor-pointer transition select-none ${
                isGenerating || text.trim().length === 0
                  ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                  : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold hover:brightness-110 active:scale-[0.98] shadow-lg shadow-indigo-500/20"
              }`}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-white" />
                  Sintetizando locução...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-white" />
                  Gerar Locução de Voz (TTS)
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right Column: Audio Players, Config Info & Session History (spanning 5 cols) */}
        <section className="col-span-1 lg:col-span-5 flex flex-col gap-6" id="audio-panel">
          
          {/* Main Visual Player */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-900/60 backdrop-blur border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl" />

            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono tracking-wider text-indigo-400 uppercase flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5" />
                Reprodutor de Voz do Estúdio
              </span>
              <span className="text-xs font-mono text-slate-400 bg-slate-950 py-1 px-2.5 rounded border border-slate-800">
                WAV HD (24kHz)
              </span>
            </div>

            {/* Audio Waveform visualization */}
            <div className="h-24 bg-slate-950 border border-slate-800/80 rounded-2xl flex items-center justify-center gap-1 relative overflow-hidden group">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-2 px-4 text-center">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                  <motion.p 
                    key={loadingStep}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[10px] font-mono text-indigo-400"
                  >
                    {stepsLabels[loadingStep]}
                  </motion.p>
                </div>
              ) : activeAudioUrl ? (
                <div className="flex items-center justify-center gap-[4px] h-full w-full px-6">
                  {/* Visual Soundwave nodes */}
                  <div className={`w-[3px] bg-indigo-400/80 rounded-full ${isPlaying ? "animate-wave-1" : "h-[10px]"}`} style={{ animationDelay: "0.1s" }} />
                  <div className={`w-[3px] bg-indigo-500/80 rounded-full ${isPlaying ? "animate-wave-2" : "h-[16px]"}`} style={{ animationDelay: "0.3s" }} />
                  <div className={`w-[3px] bg-purple-400/80 rounded-full ${isPlaying ? "animate-wave-3" : "h-[24px]"}`} style={{ animationDelay: "0.5s" }} />
                  <div className={`w-[3px] bg-purple-500/80 rounded-full ${isPlaying ? "animate-wave-2" : "h-[14px]"}`} style={{ animationDelay: "0.2s" }} />
                  <div className={`w-[3px] bg-indigo-400/80 rounded-full ${isPlaying ? "animate-wave-4" : "h-[32px]"}`} style={{ animationDelay: "0.4s" }} />
                  <div className={`w-[3px] bg-indigo-500/80 rounded-full ${isPlaying ? "animate-wave-1" : "h-[18px]"}`} style={{ animationDelay: "0.6s" }} />
                  <div className={`w-[3px] bg-purple-400/80 rounded-full ${isPlaying ? "animate-wave-3" : "h-[8px]"}`} style={{ animationDelay: "0.1s" }} />
                  <div className={`w-[3px] bg-purple-500/80 rounded-full ${isPlaying ? "animate-wave-2" : "h-[12px]"}`} style={{ animationDelay: "0.3s" }} />
                  <div className={`w-[3px] bg-indigo-400/80 rounded-full ${isPlaying ? "animate-wave-4" : "h-[20px]"}`} style={{ animationDelay: "0.5s" }} />
                  <div className={`w-[3px] bg-indigo-500/80 rounded-full ${isPlaying ? "animate-wave-1" : "h-[14px]"}`} style={{ animationDelay: "0.2s" }} />
                  <div className={`w-[3px] bg-purple-400/80 rounded-full ${isPlaying ? "animate-wave-3" : "h-[26px]"}`} style={{ animationDelay: "0.4s" }} />
                  <div className={`w-[3px] bg-purple-500/80 rounded-full ${isPlaying ? "animate-wave-2" : "h-[12px]"}`} style={{ animationDelay: "0.1s" }} />
                  <div className={`w-[3px] bg-indigo-400/80 rounded-full ${isPlaying ? "animate-wave-4" : "h-[6px]"}`} style={{ animationDelay: "0.3s" }} />
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5 px-4 text-center">
                  <Volume2 className="w-5 h-5 text-slate-600 animate-pulse" />
                  <p className="text-[11px] text-slate-500 font-mono">Pronto para conversão</p>
                </div>
              )}

              {/* Behind the scenes HTML audio */}
              {activeAudioUrl && (
                <audio
                  ref={audioRef}
                  src={activeAudioUrl}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onEnded={handleAudioEnded}
                  style={{ display: "none" }}
                />
              )}
            </div>

            {/* Custom Interactive Player Controls */}
            {activeAudioUrl && !isGenerating && (
              <div className="flex flex-col gap-4">
                
                {/* Seek Slider and timers */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={(e) => handleSeek(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Controls board */}
                <div className="flex items-center justify-between gap-4 mt-1 bg-slate-950/40 p-2.5 rounded-xl border border-slate-900">
                  
                  {/* Loop control */}
                  <button
                    onClick={() => setLoopEnabled(!loopEnabled)}
                    title="Repetir áudio automaticamente"
                    className={`p-2 rounded-lg transition text-xs flex items-center justify-center cursor-pointer ${
                      loopEnabled 
                        ? "bg-indigo-500/10 text-indigo-400" 
                        : "text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  {/* Play Main Button */}
                  <button
                    id="play-pause-btn"
                    onClick={togglePlay}
                    className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-bold rounded-full flex items-center justify-center transition hover:scale-105 active:scale-95 shadow-md shadow-indigo-500/20 cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-white text-white" />
                    ) : (
                      <Play className="w-5 h-5 fill-white text-white translate-x-[1px]" />
                    )}
                  </button>

                  {/* Playback speed switcher */}
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Veloc.:</span>
                    <select
                      value={playbackRate}
                      onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                      className="bg-slate-900 border border-slate-850 text-slate-300 text-xs rounded p-1 outline-none font-mono focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="0.75">0.75x</option>
                      <option value="1">1.0x</option>
                      <option value="1.25">1.25x</option>
                      <option value="1.5">1.5x</option>
                      <option value="2">2.0x</option>
                    </select>
                  </div>
                </div>

                {/* Sub controls: Volume Slider */}
                <div className="flex items-center gap-3 px-1">
                  <Volume2 className="w-4 h-4 text-slate-500" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={audioVolume}
                    onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
                    className="w-full accent-indigo-400 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500 font-mono w-6 text-right">
                    {Math.round(audioVolume * 100)}%
                  </span>
                </div>

                {/* Action buttons: Download */}
                <div className="grid grid-cols-1 gap-2 border-t border-slate-800 pt-4 mt-2">
                  <a
                    id="download-link"
                    href={activeAudioUrl}
                    download={`locucao-${voice}-${style}-${accent}.wav`}
                    className="py-3 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 tracking-wide transition active:scale-[0.99]"
                  >
                    <Download className="w-4 h-4 text-indigo-400" />
                    Baixar Áudio (.WAV / MP3)
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Active Style parameter preview */}
          <div className="bg-slate-900/40 backdrop-blur border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-3.5">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-widest font-mono flex items-center gap-1.5 border-b border-slate-800 pb-2.5">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              Parâmetros de Prosódia Ativos
            </h3>

            <div className="flex flex-col gap-2.5 text-xs text-slate-400 leading-relaxed">
              <div>
                <strong className="text-slate-200 block text-[10px] uppercase font-mono tracking-wider opacity-90">Estilo Geral:</strong>
                {currentStyleData?.name} — {currentStyleData?.description}
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-slate-800/50 pt-2.5">
                <div>
                  <strong className="text-slate-300 block text-[9px] uppercase font-mono tracking-wider opacity-75">Tom Vocal:</strong>
                  <span className="text-[11px] text-slate-200">
                    {style === "custom" ? customTone : currentStyleData?.tone}
                  </span>
                </div>
                <div>
                  <strong className="text-slate-300 block text-[9px] uppercase font-mono tracking-wider opacity-75">Sentimento:</strong>
                  <span className="text-[11px] text-slate-200">
                    {style === "custom" ? customEmotion : currentStyleData?.emotion}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-800/50 pt-2.5">
                <div>
                  <strong className="text-slate-300 block text-[9px] uppercase font-mono tracking-wider opacity-75">Ritmo:</strong>
                  <span className="text-[11px] text-slate-200">
                    {style === "custom" ? customPacing : currentStyleData?.pacing}
                  </span>
                </div>
                <div>
                  <strong className="text-slate-300 block text-[9px] uppercase font-mono tracking-wider opacity-75">Entrega:</strong>
                  <span className="text-[11px] text-slate-200">
                    {style === "custom" ? customDelivery : currentStyleData?.delivery}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-800/50 pt-2.5">
                <strong className="text-slate-300 block text-[9px] uppercase font-mono tracking-wider opacity-75">Instruções de Síntese:</strong>
                <span className="text-[11px] block italic text-slate-500">
                  "{style === "custom" ? customInstructions : currentStyleData?.instructions}"
                </span>
              </div>
            </div>
          </div>

          {/* Prompt History / Session Library */}
          <div className="bg-slate-900/40 backdrop-blur border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-300 font-display uppercase tracking-wider flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-400" />
                Histórico da Sessão ({history.length})
              </h2>
              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="text-[10px] text-slate-500 hover:text-rose-400 font-mono flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Limpar
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="border border-dashed border-slate-800 rounded-xl p-6 text-center text-slate-600 flex flex-col items-center gap-2">
                <Bookmark className="w-5 h-5 text-slate-700" />
                <span className="text-xs">Nenhum áudio gerado nesta sessão ainda</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
                {history.map((item) => {
                  const isActive = activeAudioUrl === item.audioUrl;
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-lg border text-left transition relative group overflow-hidden ${
                        isActive 
                          ? "bg-indigo-500/5 border-indigo-500/50" 
                          : "bg-slate-950/40 border-slate-850 hover:border-slate-800"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div 
                          className="flex-1 cursor-pointer"
                          onClick={() => handleSelectAudioFromHistory(item)}
                        >
                          <div className="flex flex-wrap gap-1.5 items-center mb-1">
                            <span className="text-[9px] bg-slate-900 text-slate-400 font-mono py-0.5 px-1.5 rounded uppercase">
                              {item.voice}
                            </span>
                            <span className="text-[9px] bg-slate-900 text-slate-400 font-mono py-0.5 px-1.5 rounded uppercase">
                              {item.accent === "pt-BR" ? "🇧🇷 BR" : "🇵🇹 PT"}
                            </span>
                            <span className="text-[9px] bg-indigo-500/10 text-indigo-400 font-mono py-0.5 px-1.5 rounded">
                              {getStyleLabel(item.style)}
                            </span>
                            <span className="ml-auto text-[8px] text-slate-600 font-mono">{item.timestamp}</span>
                          </div>
                          
                          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                            "{item.text}"
                          </p>
                        </div>
                        
                        <div className="flex flex-col gap-1 shrink-0">
                          {/* Play inside list */}
                          <button
                            onClick={() => handleSelectAudioFromHistory(item)}
                            title="Tocar este arquivo"
                            className={`p-1.5 rounded-md border transition cursor-pointer ${
                              isActive && isPlaying 
                                ? "bg-indigo-600 border-indigo-500 text-white" 
                                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                            }`}
                          >
                            {isActive && isPlaying ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current" />
                            )}
                          </button>

                          {/* Quick download */}
                          <a
                            href={item.audioUrl}
                            download={`locucao-${item.voice}-${item.style}-${item.accent}.wav`}
                            title="Download deste áudio"
                            className="p-1.5 rounded-md border bg-slate-900 border-slate-800 text-slate-400 hover:text-white transition flex items-center justify-center"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

      </main>

      {/* Footer info/creds */}
      <footer className="w-full bg-slate-950 border-t border-slate-850/80 py-6 px-8 mt-12 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <div>
          <span>Desenvolvido utilizando as capacitações de áudio do modelo </span>
          <span className="text-slate-400 font-mono">gemini-3.1-flash-tts-preview</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Estúdio Vocal • © 2026</span>
          <a
            href="https://ai.studio"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline text-indigo-450/70 flex items-center gap-1"
          >
            Google AI Studio
          </a>
        </div>
      </footer>
    </div>
  );
}
