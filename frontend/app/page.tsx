"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, Zap, ChevronRight, User, Brain, Code, Eye, FileText, X } from "lucide-react";

// --- TYPES ---
type LogEntry = {
  message: string;
  type: 'user' | 'system' | 'error' | 'info';
  timestamp: string;
};

type QuestionObj = {
    text: string;
    suggestion: string;
};

// --- AGENT CONFIG ---
const agents = [
    { id: 'pm', name: 'PM Agent', icon: User, color: 'text-blue-400' },
    { id: 'architect', name: 'Architect', icon: Brain, color: 'text-purple-400' },
    { id: 'coder', name: 'Coder', icon: Code, color: 'text-green-400' },
    { id: 'reviewer', name: 'Reviewer', icon: Eye, color: 'text-yellow-400' },
    { id: 'docs', name: 'Docs', icon: FileText, color: 'text-pink-400' },
];

export default function Home() {
  const [input, setInput] = useState("");
  const [activeAgent, setActiveAgent] = useState<string>("idle");
  
  // Stages: idle -> brainstorming -> interview -> building
  const [stage, setStage] = useState<'idle' | 'brainstorming' | 'interview' | 'building'>('idle');
  const [originalIdea, setOriginalIdea] = useState("");
  
  // Interview States
  const [questions, setQuestions] = useState<QuestionObj[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  
  // Code View States
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [currentFile, setCurrentFile] = useState<string>("");
  const [projectData, setProjectData] = useState<any>(null);

  const [logs, setLogs] = useState<LogEntry[]>([
    { message: "INITIALIZING T.A.S.H. PROTOCOLS...", type: 'info', timestamp: "SYSTEM" },
    { message: "READY. PLEASE STATE YOUR PROJECT IDEA.", type: 'info', timestamp: "READY" },
  ]);
  
  const [loading, setLoading] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const addLog = (msg: string, type: LogEntry['type']) => {
    setLogs((prev) => [...prev, {
      message: msg,
      type: type,
      timestamp: new Date().toLocaleTimeString([], { hour12: false }) 
    }]);
  };

  const getHumanAck = () => {
    const acks = ["Got it.", "Understood.", "Interesting.", "Noted.", "Makes sense."];
    return acks[Math.floor(Math.random() * acks.length)];
  };

  // --- START BUILDING SEQUENCE ---
  const startBuildingProcess = async (idea: string, answers: string[]) => {
    setGeneratedCode(null); 
    const combinedContext = `Idea: ${idea}. Client Answers: ${answers.join(". ")}`;
    
    try {
        
        // 1. PM (ANALYZE)
        setActiveAgent("pm");
        addLog("GENERATING FINAL REQUIREMENTS (PRD)...", 'info');
        const resA = await fetch("http://127.0.0.1:8000/api/analyze", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idea: combinedContext })
        });
        const prdData = await resA.json();
        
        if (!resA.ok || prdData.project_name === "Project Alpha (Error Mode)") {
            addLog(`> ERROR: PRD Generation failed. Using Fallback Data.`, 'error');
        } else {
             addLog(`> PROJECT LOCKED: ${prdData.project_name}`, 'system');
             addLog(`> VIBE: ${prdData.vibe_analysis}`, 'system');
        }
        setProjectData(prdData);

        // 2. Architect
        setActiveAgent("architect");
        addLog("HANDING OVER TO ARCHITECT...", 'info');
        await new Promise(r => setTimeout(r, 1000));
        const resB = await fetch("http://127.0.0.1:8000/api/architect", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(prdData)
        });
        const archData = await resB.json();
        
        addLog("> ARCHITECTURE BLUEPRINT READY.", 'system');
        if (archData.folder_structure) {
            for (const file of archData.folder_structure) {
               await new Promise(r => setTimeout(r, 50));
               addLog(`+ FILE: ${file.filepath}${file.filename}`, 'system');
            }
        }

        // 3. Coder (REAL API CALL)
        setActiveAgent("coder");
        addLog("ACTIVATING CODER AGENT...", 'info');
        
        let finalCode = "// Code generation failed."; 
        
        if (archData.folder_structure && archData.folder_structure.length > 0) {
            const mainFile = archData.folder_structure[0]; 
            setCurrentFile(mainFile.filename);
            addLog(`> WRITING CODE FOR: ${mainFile.filename}...`, 'system');
            
            const resC = await fetch("http://127.0.0.1:8000/api/code", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    filename: mainFile.filename, 
                    tech_stack_suggestion: prdData.tech_stack_suggestion,
                    project_name: combinedContext 
                })
            });
            const codeData = await resC.json();
            
            finalCode = codeData.code;
            setGeneratedCode(finalCode); 
            addLog("> CODE GENERATED SUCCESSFULLY.", 'system');
        }

        // 4. Reviewer
        await new Promise(r => setTimeout(r, 1000));
        
        setActiveAgent("reviewer");
        addLog("ACTIVATING AGENT D (REVIEWER)...", 'info');
        
        const reviewRes = await fetch("http://127.0.0.1:8000/api/review", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: finalCode, filename: currentFile }) 
        });
        const reviewData = await reviewRes.json();
        
        await new Promise(r => setTimeout(r, 800));

        if (reviewData.status === "PASS") {
            addLog(`> REVIEW STATUS: PASS. Quality: ${reviewData.summary}`, 'system');
        } else if (reviewData.critical_issues && reviewData.critical_issues.length > 0) {
            addLog(`> REVIEW STATUS: FAILED. Found ${reviewData.critical_issues.length} Issue(s).`, 'error');
            addLog(`> AGENT D INITIATING SELF-CORRECTION...`, 'info');
        } else {
            addLog(`> REVIEW STATUS: FAILED. ${reviewData.summary || "Unknown error during review."}`, 'error');
        }

        // 5. Finish
        setActiveAgent("completed");
        addLog("✅ PROJECT DEPLOYMENT READY.", 'info');
        
        // Reset States
        setStage('idle');
        setQuestions([]);
        setUserAnswers([]);
        setCurrentQuestionIndex(0);
        setLoading(false);

    } catch (error) {
        console.error(error); 
        addLog("[CRITICAL ERROR] SYSTEM HALTED.", 'error');
        setLoading(false);
        setStage('idle'); 
    }
  };

  // --- MAIN HANDLER (Interview Logic) ---
  const handleCommand = async () => {
    if (!input.trim()) return;
    const userInput = input;
    setInput("");
    addLog(`[USER]: ${userInput}`, 'user');
    
    // STAGE 1: BRAINSTORM
    if (stage === 'idle') {
        setLoading(true);
        setActiveAgent("pm");
        setOriginalIdea(userInput);
        setStage('brainstorming');
        addLog("PM AGENT ANALYZING REQUEST...", 'info');

        try {
            const res = await fetch("http://127.0.0.1:8000/api/brainstorm", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idea: userInput })
            });
            const data = await res.json();
            setQuestions(data.questions);
            
            await new Promise(r => setTimeout(r, 800));
            addLog(`> I HAVE 3 QUESTIONS TO REFINE THE STRATEGY:`, 'system');
            
            await new Promise(r => setTimeout(r, 1000));
            addLog(`[PM]: ${data.questions[0].text}`, 'system');
            addLog(`(💡 Recommendation: ${data.questions[0].suggestion})`, 'info');
            
            setStage('interview');
            setCurrentQuestionIndex(0);
            setLoading(false);
        } catch (error) {
            console.error(error); 
            addLog("[ERROR]: CONNECTION FAILED.", 'error');
            setStage('idle');
        }
        return;
    }

    // STAGE 2: INTERVIEW
    if (stage === 'interview') {
        setLoading(true);
        const newAnswers = [...userAnswers, userInput];
        setUserAnswers(newAnswers);

        await new Promise(r => setTimeout(r, 1000));

        if (currentQuestionIndex < questions.length - 1) {
            const nextIndex = currentQuestionIndex + 1;
            setCurrentQuestionIndex(nextIndex);
            
            addLog(`> ${getHumanAck()}`, 'system'); 
            await new Promise(r => setTimeout(r, 800));

            addLog(`[PM]: ${questions[nextIndex].text}`, 'system');
            addLog(`(💡 Recommendation: ${questions[nextIndex].suggestion})`, 'info');
            setLoading(false);
        } else {
            // Last Question Answered
            setStage('building');
            addLog(`> SPECS GATHERED. INITIATING AUTONOMOUS BUILD SEQUENCE...`, 'system');
            await new Promise(r => setTimeout(r, 800));
            startBuildingProcess(originalIdea, newAnswers);
        }
    }
  };


  // --- JSX RENDER ---
  return (
    // FIX: main tag set to flex-col (mobile) and md:flex-row (desktop)
    <main className="min-h-screen w-full flex flex-col md:flex-row items-center justify-center p-4 md:p-10 relative scanline overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-green-500/10 blur-[100px] rounded-full pointer-events-none" />
      
      {/* Main Terminal (Size adjusts when code viewer opens) */}
      <motion.div 
        layout
        // FIX: Mobile w-full, Desktop w-1/2
        className={`h-[85vh] glass-panel rounded-xl flex flex-col overflow-hidden relative z-10 transition-all duration-500 
        ${generatedCode ? 'md:w-1/2 w-full max-w-5xl' : 'w-full max-w-5xl'}`}
      >
        {/* TOP BAR: Logo & Agents */}
        <div className="bg-black/60 border-b border-white/10 p-2 flex flex-col shrink-0">
             <div className="flex items-center gap-2 px-4 py-2 border-b border-white/5 mb-2">
                <Cpu className="w-5 h-5 text-green-500" />
                <span className="text-green-500 font-bold tracking-widest text-sm">T.A.S.H. OS v2.0</span>
             </div>

            {/* Agent Dashboard */}
            <div className="flex justify-around items-center">
                {agents.map((agent) => {
                    const isActive = activeAgent === agent.id;
                    const isPast = activeAgent === 'completed';
                    return (
                        <div key={agent.id} className="flex flex-col items-center gap-1">
                            <motion.div 
                                animate={isActive ? { scale: 1.1, color: "#00ff41", boxShadow: "0 0 10px rgba(0,255,65,0.4)" } : { scale: 1 }}
                                className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                                    isActive ? 'border-green-400 bg-green-900/20' : 
                                    isPast ? 'border-green-700 text-green-700' : 
                                    'border-gray-800 text-gray-700'
                                }`}
                            >
                                <agent.icon className="w-4 h-4" />
                            </motion.div>
                            <span className="text-[8px] uppercase text-gray-500">{agent.name}</span>
                        </div>
                    )
                })}
            </div>
        </div>

        {/* Logs */}
        <div className="flex-1 overflow-y-auto p-6 font-mono text-sm space-y-3 scrollbar-hide">
          {logs.map((log, index) => (
            <motion.div key={index} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={`p-2 border-l-2 ${
                log.type === 'user' ? "border-blue-500 text-blue-300 bg-blue-500/5" :
                log.type === 'error' ? "border-red-500 text-red-400 bg-red-500/5" :
                "border-green-500 text-green-300"
            }`}>
              <span className="opacity-50 mr-2 text-xs">[{log.timestamp}]</span>
              {log.message}
            </motion.div>
          ))}
          {loading && <div className="text-gray-500 animate-pulse pl-2">_ PROCESSING...</div>}
          <div ref={logsEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-black/60 border-t border-white/10 shrink-0 flex gap-3">
            <ChevronRight className="w-5 h-5 text-green-500" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCommand()}
              placeholder={stage === 'idle' ? "Describe your dream software..." : "Type your answer..."}
              className="flex-1 bg-transparent border-none outline-none font-mono text-green-400 placeholder-gray-600"
              style={{ caretColor: '#00ff41' }}
              autoFocus autoComplete="off"
            />
            <button onClick={handleCommand} className="text-green-500 hover:text-green-300 transition-colors">
                <Zap className="w-5 h-5" />
            </button>
        </div>
      </motion.div>

      {/* CODE VIEW PANEL (FIX: Mobile Full Overlay, Desktop Side) */}
      <AnimatePresence>
        {generatedCode && (
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                // Added fixed inset-0 for mobile overlay and z-20 to ensure it covers main terminal
                className="fixed inset-0 md:relative md:w-1/2 h-full md:h-[85vh] md:ml-4 glass-panel rounded-xl flex flex-col overflow-hidden z-20 bg-black/95"
            >
                <div className="bg-black/80 border-b border-white/10 p-4 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-green-400 font-mono text-sm">
                        <FileText className="w-4 h-4" />
                        {currentFile}
                    </div>
                    <button onClick={() => setGeneratedCode(null)} className="text-gray-500 hover:text-red-400">
                        <X className="w-4 h-4" />
                    </button>
                </div>
                <div className="flex-1 overflow-auto p-4">
                    <pre className="font-mono text-xs text-blue-300 whitespace-pre-wrap">
                        {generatedCode}
                    </pre>
                </div>
            </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}