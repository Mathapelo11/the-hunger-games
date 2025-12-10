import React, { useState, useEffect, useRef } from 'react';
import { jsPDF } from "jspdf";
import { THEMES, LENGTHS, Theme, TextLength, PerformanceMetrics } from './types';
import { generateCreativeWriting, generateIllustration } from './services/gemini';
import { GlassCard } from './components/GlassCard';
import { Button } from './components/Button';

// Constants for validation
const MAX_CONTEXT_LENGTH = 500;
const MIN_CONTEXT_LENGTH = 5;

// --- Icons ---
const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
  </svg>
);

const RefreshIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
  </svg>
);

const RegenerateIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3" />
  </svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

const MicIcon = ({ isListening }: { isListening: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill={isListening ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-5 h-5 ${isListening ? 'animate-pulse text-red-500' : ''}`}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
  </svg>
);

const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
  </svg>
);

const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
  </svg>
);

const StarIcon: React.FC<{ filled: boolean; onClick?: () => void }> = ({ filled, onClick }) => (
  <svg 
    onClick={onClick}
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill={filled ? "currentColor" : "none"} 
    stroke="currentColor" 
    strokeWidth={1.5} 
    className={`w-6 h-6 cursor-pointer transition-all duration-200 ${filled ? 'text-amber-400 scale-110' : 'text-slate-300 hover:text-amber-300 hover:scale-110'}`}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.545.044.77.77.346 1.174l-4.174 3.916a.563.563 0 00-.166.543l1.246 5.432c.13.566-.469 1.05-.965.748L12 18.663l-4.664 2.895c-.496.302-1.095-.182-.965-.748l1.246-5.432a.563.563 0 00-.166-.543L3.277 10.57c-.496.302-1.095-.182-.965-.748l1.246-5.432a.563.563 0 00-.166-.543L3.277 10.57c-.424-.405-.2-.113.346-1.174l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
  </svg>
);

// Theme Icons Map
const ThemeIcons: Record<Theme, React.ReactNode> = {
  'Fantasy': <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" /></svg>,
  'Sci-Fi': <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-2.25-1.313M21 7.5v2.25m0-2.25l-2.25 1.313M3 7.5l2.25-1.313M3 7.5l2.25 1.313M3 7.5v2.25m9 3l2.25-1.313M12 12.75l-2.25-1.313M12 12.75V15m0 6.75l2.25-1.313M12 21.75V19.5m0 2.25l-2.25-1.313m0-16.875L12 2.25l2.25 1.313M21 14.25v2.25l-2.25 1.313m-13.5 0L3 16.5v-2.25" /></svg>,
  'Mystery': <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>,
  'Romance': <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>,
  'Horror': <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>,
  'Poetry': <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>,
  'Historical': <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" /></svg>,
  'Philosophy': <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" /></svg>,
};

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [length, setLength] = useState<TextLength>('Standard (Medium)');
  const [context, setContext] = useState('');
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [rating, setRating] = useState(0);

  const resultRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleGenerate = async () => {
    const trimmedContext = context.trim();

    if (!theme) {
      setError("Please select a theme first.");
      return;
    }
    if (!trimmedContext) {
      setError("Please describe a brief context or idea.");
      return;
    }

    // Check for inputs that don't contain meaningful text (e.g. only numbers or symbols)
    if (!/[a-zA-Z]/.test(trimmedContext)) {
      setError("Please prompt content or specify the type of content you want for clear results.");
      return;
    }

    if (trimmedContext.length < MIN_CONTEXT_LENGTH) {
      setError(`Context must be at least ${MIN_CONTEXT_LENGTH} characters long.`);
      return;
    }
    if (trimmedContext.length > MAX_CONTEXT_LENGTH) {
      setError(`Context is too long. Please keep it under ${MAX_CONTEXT_LENGTH} characters.`);
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedText(null);
    setGeneratedImage(null);
    setMetrics(null);
    setShowExportMenu(false);
    setRating(0);

    try {
      // Execute both requests in parallel
      const [textResult, imageResult] = await Promise.all([
        generateCreativeWriting(theme, length, trimmedContext),
        generateIllustration(theme, trimmedContext)
      ]);
      
      setGeneratedText(textResult.text);
      setMetrics(textResult.metrics);
      setGeneratedImage(imageResult);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setGeneratedText(null);
    setGeneratedImage(null);
    setMetrics(null);
    setError(null);
    setShowExportMenu(false);
    setRating(0);
  };

  const handleExport = (format: 'txt' | 'md' | 'json' | 'pdf') => {
    if (!generatedText) return;

    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `muse-creation-${timestamp}`;

    if (format === 'pdf') {
      const doc = new jsPDF();
      let cursorY = 20;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(24);
      doc.setTextColor(40, 40, 40);
      doc.text(theme || "Creative Writing", 20, cursorY);
      cursorY += 10;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated by Muse • ${length}`, 20, cursorY);
      cursorY += 15;

      if (generatedImage) {
        try {
          const imgProps = doc.getImageProperties(generatedImage);
          const pdfWidth = doc.internal.pageSize.getWidth();
          const margin = 20;
          const maxImgWidth = pdfWidth - (margin * 2);
          const imgHeight = (imgProps.height * maxImgWidth) / imgProps.width;
          doc.addImage(generatedImage, 'PNG', margin, cursorY, maxImgWidth, imgHeight);
          cursorY += imgHeight + 15;
        } catch (e) {
          console.error("Failed to add image to PDF", e);
        }
      }

      doc.setFont("times", "roman");
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      
      const margin = 20;
      const maxWidth = 170;
      const splitText = doc.splitTextToSize(generatedText, maxWidth);
      
      splitText.forEach((line: string) => {
        if (cursorY > 280) {
          doc.addPage();
          cursorY = 20;
        }
        doc.text(line, margin, cursorY);
        cursorY += 7;
      });

      doc.save(`${filename}.pdf`);
      setShowExportMenu(false);
      return;
    }

    let content = '';
    let mimeType = '';
    let extension = '';

    switch (format) {
      case 'txt':
        content = generatedText;
        mimeType = 'text/plain';
        extension = 'txt';
        break;
      case 'md':
        content = `# ${theme || 'Creative Writing'}\n\n${generatedText}`;
        mimeType = 'text/markdown';
        extension = 'md';
        break;
      case 'json':
        content = JSON.stringify({
          theme,
          length,
          content: generatedText,
          metrics,
          generatedAt: new Date().toISOString()
        }, null, 2);
        mimeType = 'application/json';
        extension = 'json';
        break;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const currentLength = context.length;
      if (currentLength + transcript.length <= MAX_CONTEXT_LENGTH) {
         setContext((prev) => (prev ? prev + ' ' + transcript : transcript));
      } else {
         // Truncate if voice input exceeds limit
         const remaining = MAX_CONTEXT_LENGTH - currentLength;
         if (remaining > 0) {
             setContext((prev) => prev + ' ' + transcript.substring(0, remaining));
         }
      }
    };

    recognition.start();
  };

  // Helper to update context with manual limit check
  const handleContextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= MAX_CONTEXT_LENGTH) {
        setContext(newValue);
    }
  };

  useEffect(() => {
    if ((generatedText || error) && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [generatedText, error]);

  // Styles based on theme
  const appBackground = isLightMode 
    ? "bg-indigo-50 text-slate-800" 
    : "bg-slate-900 text-slate-100";

  const headingGradient = isLightMode
    ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600"
    : "bg-gradient-to-r from-white via-cyan-100 to-blue-200";

  const subTextColor = isLightMode ? "text-slate-600" : "text-slate-400";
  const sectionTitleColor = isLightMode ? "text-slate-700" : "text-slate-200";
  
  const isContextValid = context.trim().length >= MIN_CONTEXT_LENGTH && context.length <= MAX_CONTEXT_LENGTH;

  return (
    <div className={`min-h-screen ${appBackground} selection:bg-cyan-500 selection:text-white pb-20 transition-colors duration-500`}>
      {/* Background Gradient Orbs - Adjusted for Light Mode */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className={`absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] mix-blend-screen animate-pulse ${isLightMode ? 'bg-purple-300/30' : 'bg-purple-600/20'}`}></div>
        <div className={`absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[120px] mix-blend-screen ${isLightMode ? 'bg-cyan-300/30' : 'bg-cyan-600/20'}`}></div>
        <div className={`absolute top-[40%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[150px] mix-blend-screen ${isLightMode ? 'bg-blue-300/20' : 'bg-blue-600/10'}`}></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <header className="mb-12 relative">
          <div className="absolute top-0 right-0">
            <button 
              onClick={() => setIsLightMode(!isLightMode)}
              className={`p-2 rounded-full transition-all duration-300 ${isLightMode ? 'bg-white shadow-md text-amber-500 hover:bg-amber-50' : 'bg-white/10 text-cyan-300 hover:bg-white/20'}`}
              title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {isLightMode ? <MoonIcon /> : <SunIcon />}
            </button>
          </div>
          
          <div className="text-center">
            <div className={`inline-flex items-center justify-center p-3 rounded-2xl mb-4 border backdrop-blur-sm transition-colors ${isLightMode ? 'bg-white border-slate-200 shadow-sm text-indigo-600' : 'bg-white/5 border-white/10 text-slate-100'}`}>
              <SparklesIcon />
            </div>
            <h1 className={`text-4xl md:text-5xl font-bold bg-clip-text text-transparent tracking-tight mb-4 ${headingGradient}`}>
              Muse
            </h1>
            <p className={`text-lg max-w-2xl mx-auto font-light ${subTextColor}`}>
              Ignite your imagination with AI-powered creative writing. Select a theme, set the context, and let the words flow.
            </p>
          </div>
        </header>

        <main className="space-y-8">
          {/* Theme Selection */}
          <section>
            <h2 className={`text-xl font-medium mb-4 flex items-center gap-2 ${sectionTitleColor}`}>
              <span className="w-1.5 h-6 bg-cyan-500 rounded-full"></span>
              Choose a Theme
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {THEMES.map((t) => (
                <GlassCard 
                  key={t}
                  hoverEffect
                  isLightMode={isLightMode}
                  onClick={() => setTheme(t)}
                  className={`
                    text-center transition-all duration-300 py-6
                    flex flex-col items-center justify-center gap-3
                    ${theme === t 
                      ? (isLightMode ? 'bg-cyan-50 border-cyan-300 shadow-md ring-2 ring-cyan-200' : 'bg-cyan-500/20 border-cyan-400/50 shadow-cyan-500/10 scale-[1.02]') 
                      : (isLightMode ? 'opacity-90 hover:opacity-100' : 'opacity-70 hover:opacity-100')}
                  `}
                >
                  <div className={`p-2 rounded-lg ${theme === t ? (isLightMode ? 'bg-cyan-100 text-cyan-700' : 'bg-cyan-500/20 text-cyan-200') : (isLightMode ? 'bg-slate-100 text-slate-500' : 'bg-white/5 text-slate-300')}`}>
                    {ThemeIcons[t]}
                  </div>
                  <span className={`font-medium tracking-wide ${theme === t ? (isLightMode ? 'text-cyan-800' : '') : ''}`}>{t}</span>
                </GlassCard>
              ))}
            </div>
          </section>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Context Input */}
            <section className="flex flex-col h-full">
              <h2 className={`text-xl font-medium mb-4 flex items-center gap-2 ${sectionTitleColor}`}>
                 <span className="w-1.5 h-6 bg-purple-500 rounded-full"></span>
                 Set the Context
              </h2>
              <GlassCard isLightMode={isLightMode} className="flex-1 min-h-[250px] flex flex-col relative group">
                <textarea 
                  value={context}
                  onChange={handleContextChange}
                  placeholder={`Describe your idea... (Min ${MIN_CONTEXT_LENGTH} chars)`}
                  className={`w-full h-full bg-transparent border-none focus:ring-0 text-lg resize-none outline-none leading-relaxed pb-8 ${isLightMode ? 'placeholder-slate-400 text-slate-700' : 'placeholder-slate-500 text-slate-200'}`}
                />
                
                <div className="absolute bottom-4 left-4 text-xs font-mono transition-colors duration-200">
                   <span className={context.length > MAX_CONTEXT_LENGTH * 0.9 ? 'text-red-400' : (isLightMode ? 'text-slate-400' : 'text-slate-500')}>
                     {context.length} / {MAX_CONTEXT_LENGTH}
                   </span>
                </div>

                <div className="absolute bottom-4 right-4 z-20">
                  <button
                    onClick={startListening}
                    className={`p-3 rounded-full transition-all duration-300 shadow-lg ${
                      isListening 
                        ? 'bg-red-500/20 text-red-500 ring-2 ring-red-500 animate-pulse' 
                        : isLightMode 
                          ? 'bg-white text-slate-500 hover:text-cyan-600 hover:shadow-xl' 
                          : 'bg-white/10 text-slate-400 hover:text-white hover:bg-white/20'
                    }`}
                    title="Speak to type"
                  >
                    <MicIcon isListening={isListening} />
                  </button>
                </div>
              </GlassCard>
            </section>

            {/* Length & Actions */}
            <section className="flex flex-col justify-between">
              <div>
                <h2 className={`text-xl font-medium mb-4 flex items-center gap-2 ${sectionTitleColor}`}>
                  <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                  Length
                </h2>
                <div className="flex flex-col gap-3">
                  {LENGTHS.map((l) => (
                    <div 
                      key={l}
                      onClick={() => setLength(l)}
                      className={`
                        p-4 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between
                        ${length === l 
                          ? 'bg-blue-600/20 border-blue-400/50 ' + (isLightMode ? 'text-blue-700 bg-blue-50' : 'text-white')
                          : (isLightMode ? 'bg-white/60 border-slate-200 text-slate-600 hover:bg-white hover:shadow-sm' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:border-white/10')}
                      `}
                    >
                      <span className="font-medium">{l}</span>
                      {length === l && <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]"></div>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                {error && (
                  <div className={`mb-4 p-3 rounded-lg border text-sm ${isLightMode ? 'bg-red-50 border-red-200 text-red-600' : 'bg-red-500/10 border-red-500/20 text-red-200'}`}>
                    {error}
                  </div>
                )}
                
                <Button 
                  onClick={handleGenerate} 
                  isLoading={isLoading} 
                  className={`w-full text-lg ${isLightMode ? 'shadow-blue-200 shadow-xl' : 'shadow-cyan-900/50'}`}
                  disabled={!theme || !isContextValid}
                >
                  Generate Piece
                </Button>
              </div>
            </section>
          </div>

          {/* Result Area */}
          {generatedText && (
            <div ref={resultRef} className="pt-12 animate-in fade-in slide-in-from-bottom-8 duration-700 scroll-mt-8">
              <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                <h2 className={`text-2xl font-semibold tracking-tight ${isLightMode ? 'text-slate-800' : 'text-white'}`}>Your Creation</h2>
                
                <div className="flex items-center gap-3">
                  <Button 
                    variant="primary" 
                    onClick={handleGenerate} 
                    isLoading={isLoading}
                    className={`!py-2 !px-4 text-sm !shadow-none ${isLightMode ? 'hover:!brightness-105' : ''}`}
                  >
                    <RegenerateIcon />
                    Regenerate
                  </Button>
                  
                  <Button variant="secondary" onClick={handleReset} className={`!py-2 !px-4 text-sm ${isLightMode ? '!bg-white !text-slate-600 !border-slate-200 hover:!bg-slate-50' : ''}`}>
                    <RefreshIcon />
                    Start Over
                  </Button>
                </div>
              </div>
              
              <GlassCard isLightMode={isLightMode} className="!p-0 overflow-hidden">
                 {/* Generated Image Banner */}
                 {generatedImage ? (
                   <div className="w-full h-64 md:h-80 overflow-hidden relative group">
                     <img 
                       src={generatedImage} 
                       alt="Generated illustration" 
                       className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                     />
                     <div className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent opacity-60 ${isLightMode ? 'from-white' : 'from-slate-900'}`}></div>
                   </div>
                 ) : null}

                 <div className="p-8 md:p-12">
                   <div className={`prose prose-lg max-w-none font-light leading-loose whitespace-pre-wrap ${isLightMode ? 'text-slate-700 prose-headings:text-slate-900' : 'prose-invert text-slate-200'}`}>
                      {generatedText}
                   </div>
                 </div>
                 
                 <div className={`px-8 md:px-12 py-6 border-t flex flex-col gap-6 ${isLightMode ? 'bg-slate-50 border-slate-200' : 'bg-black/20 border-white/10'}`}>
                    
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                      {/* Left: Metadata */}
                      <div className="flex flex-col sm:flex-row items-center gap-4 text-sm text-slate-500 w-full md:w-auto justify-center md:justify-start">
                         <div className="flex items-center gap-2">
                           {theme && <span className={isLightMode ? "text-cyan-600" : "text-cyan-400"}>{ThemeIcons[theme]}</span>}
                           <span className={isLightMode ? "text-slate-600" : ""}>{theme} • {length.split(' ')[0]}</span>
                         </div>
                      </div>

                      {/* Center: Rating */}
                      <div className="flex flex-col items-center gap-2">
                         <div className={`text-xs uppercase tracking-wider font-medium ${isLightMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            {rating > 0 ? 'Thanks for rating!' : 'Rate this story'}
                         </div>
                         <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <StarIcon 
                                key={star} 
                                filled={star <= rating} 
                                onClick={() => setRating(star)}
                              />
                            ))}
                         </div>
                      </div>
                      
                      {/* Right: Actions */}
                      <div className="flex items-center gap-4 relative w-full md:w-auto justify-center md:justify-end">
                        <button 
                          onClick={() => navigator.clipboard.writeText(generatedText)}
                          className={`text-sm transition-colors flex items-center gap-2 px-3 py-2 rounded-lg ${isLightMode ? 'text-slate-500 hover:bg-white hover:text-cyan-600' : 'text-slate-400 hover:text-cyan-400 hover:bg-white/5'}`}
                        >
                          Copy Text
                        </button>

                        <div className="relative" ref={exportMenuRef}>
                          <button 
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            className={`text-sm transition-colors flex items-center gap-2 px-3 py-2 rounded-lg ${isLightMode ? 'text-slate-500 hover:bg-white hover:text-cyan-600' : 'text-slate-400 hover:text-cyan-400 hover:bg-white/5'}`}
                          >
                            <DownloadIcon />
                            Export
                          </button>

                          {showExportMenu && (
                            <div className={`absolute right-0 bottom-full mb-2 w-48 rounded-xl border shadow-xl overflow-hidden z-20 animate-in fade-in zoom-in-95 duration-200 ${isLightMode ? 'bg-white border-slate-200' : 'bg-slate-800 border-white/10'}`}>
                              <div className="p-1">
                                {['pdf', 'txt', 'md', 'json'].map((format) => (
                                  <button 
                                    key={format}
                                    onClick={() => handleExport(format as any)}
                                    className={`w-full text-left px-4 py-2 text-sm rounded-lg transition-colors flex items-center gap-2 uppercase ${isLightMode ? 'text-slate-600 hover:bg-slate-100' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
                                  >
                                    <span>{format === 'pdf' ? '📄' : format === 'txt' ? '📝' : format === 'md' ? '⬇️' : '{ }'}</span> 
                                    Export as {format}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Performance Metrics */}
                    {metrics && (
                      <div className={`text-xs font-mono pt-4 border-t flex flex-wrap gap-4 md:gap-8 justify-center opacity-70 ${isLightMode ? 'border-slate-200 text-slate-500' : 'border-white/5 text-slate-400'}`}>
                        <div className="flex items-center gap-1.5" title="Generation Time">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
                          </svg>
                          <span>{metrics.durationMs}ms</span>
                        </div>
                        <div className="flex items-center gap-1.5" title="Input Tokens">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                            <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
                          </svg>
                          <span>In: {metrics.inputTokens}</span>
                        </div>
                        <div className="flex items-center gap-1.5" title="Output Tokens">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                            <path d="M7 8a3 3 0 100-6 3 3 0 000 6zM14.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.615 16.428a1.224 1.224 0 01-.569-1.175 6.002 6.002 0 0111.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 017 18a9.953 9.953 0 01-5.385-1.572zM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 00-1.588-3.755 4.502 4.502 0 015.874 2.636.818.818 0 01-.36.98A7.465 7.465 0 0114.5 16z" />
                          </svg>
                          <span>Out: {metrics.outputTokens}</span>
                        </div>
                        <div className="flex items-center gap-1.5" title="Total Tokens">
                          <span>Total: {metrics.totalTokens}</span>
                        </div>
                      </div>
                    )}
                 </div>
              </GlassCard>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;