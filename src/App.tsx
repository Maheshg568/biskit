import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Send, Sparkles, Volume2, VolumeX } from 'lucide-react';
import AdminPanel from './admin/AdminPanel';

// --- CONFIGURATION ---
const CONFIG = {
  TITLE: "Hi dhanu 💖",
  LANDING_SUBTITLE: "",
  LOVE_MESSAGE: "How are DHANU 💕",
  SUCCESS_MESSAGE: "Your message is saved in my heart forever 💘",
  SIDE_MESSAGE: (name: string) => (
    <>
      Hey {name} 💕<br />
      This little page is made only for you.<br />
      I just wanted to make you smile today.
    </>
  ),
  MUSIC_URL: "https://www.chosic.com/wp-content/uploads/2021/04/Rain-and-Flowers-chosic.com_.mp3",
};

// --- COMPONENTS ---

// Floating Particles
const Particle = ({ type = "heart", index }: { type?: "heart" | "glow"; index?: number; key?: any }) => {
  const [coords] = useState({
    left: Math.random() * 100 + "%",
    size: type === "heart" ? Math.random() * 15 + 5 + "px" : Math.random() * 4 + 2 + "px",
    duration: Math.random() * 10 + 15 + "s",
    delay: Math.random() * 20
  });

  return (
    <motion.div
      key={index}
      initial={{ y: "110vh", opacity: 0 }}
      animate={{ 
        y: "-10vh", 
        opacity: [0, 0.4, 0.4, 0],
        x: [0, Math.random() * 100 - 50, 0]
      }}
      transition={{ 
        duration: parseFloat(coords.duration), 
        repeat: Infinity, 
        delay: coords.delay,
        ease: "linear" 
      }}
      className={`fixed pointer-events-none z-0 ${type === "heart" ? "text-rose-400" : "bg-orange-300 rounded-full blur-[2px]"}`}
      style={{ left: coords.left, fontSize: coords.size, width: type === "glow" ? coords.size : 'auto', height: type === "glow" ? coords.size : 'auto' }}
    >
      {type === "heart" && <Heart fill="currentColor" />}
    </motion.div>
  );
};

// Heart Tree Animation Component
const HeartTree = () => {
  const [showHearts, setShowHearts] = useState(false);
  
  useEffect(() => {
    // Tree starts growing on mount. 
    // Trunk takes 1.5s. Branches start at 0.5s.
    // Hearts start appearing at 1.5s.
    const timer = setTimeout(() => setShowHearts(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const heartLeaves = Array.from({ length: 80 }).map((_, i) => {
    // Generate positions that form a heart shape
    const t = Math.random() * 2 * Math.PI;
    const r = Math.pow(Math.random(), 0.5); 
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
    
    // Scale and adjust
    const posX = x * 7.5 * r;
    const posY = y * 7.5 * r;

    const colors = ["#ff4d6d", "#ff8fa3", "#ffb3c1", "#ffccd5", "#ff0000", "#ffd700", "#c084fc", "#ff9e00", "#ff4b2b", "#ff416c"];

    return {
      x: posX,
      y: posY - 100, 
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 1.5, // Reduced delay after tree grows
      scale: 0.5 + Math.random() * 1.0
    };
  });

  return (
    <div className="relative w-80 h-[400px] flex items-end justify-center">
      <svg width="240" height="400" viewBox="0 0 240 400" className="z-10 drop-shadow-[0_0_15px_rgba(251,146,60,0.5)]">
        <motion.path
          d="M120 400 Q120 300 120 180"
          stroke="#4a3728"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />
        <motion.path
          d="M120 280 Q100 240 70 220"
          stroke="#4a3728"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, delay: 0.5, ease: "easeInOut" }}
        />
        <motion.path
          d="M120 260 Q140 220 170 200"
          stroke="#4a3728"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, delay: 0.7, ease: "easeInOut" }}
        />
        <motion.path
          d="M120 220 Q110 160 85 140"
          stroke="#4a3728"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, delay: 1, ease: "easeInOut" }}
        />
        <motion.path
          d="M120 200 Q130 150 155 130"
          stroke="#4a3728"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, delay: 1.2, ease: "easeInOut" }}
        />
      </svg>

      <AnimatePresence>
        {showHearts && heartLeaves.map((leaf, idx) => (
          <motion.div
            key={idx}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: leaf.scale, opacity: 1 }}
            transition={{ duration: 1, delay: leaf.delay }}
            className="absolute left-1/2 bottom-[260px] pointer-events-none"
            style={{ 
              color: leaf.color,
              transform: `translate(${leaf.x}px, ${leaf.y}px)`
            }}
          >
            <Heart size={18} fill="currentColor" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const [userName, setUserName] = useState("");
  const [userReply, setUserReply] = useState("");
  const [page2Reply, setPage2Reply] = useState("");
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Secret admin trigger count
  const [footerClicks, setFooterClicks] = useState(0);

  useEffect(() => {
    // 1. Keyboard Shortcut: Alt + Shift + A
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        setShowAdmin(prev => !prev);
      }
    };

    // 2. URL Parameter: check for ?admin=true
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      setShowAdmin(true);
      // Clean up the URL without refreshing
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log("Audio block", e));
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  const handleOpenHeart = async () => {
    if (!userName.trim()) {
      alert("Please enter your beautiful name first 💕");
      return;
    }
    
    // Change page immediately for better UX
    setCurrentPage(2);

    // Create tracking session
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: userName, pageReached: 2 })
      });
      const data = await response.json();
      setSessionId(data.id);
    } catch (e) {
      console.error("Tracking failed", e);
    }
  };

  const handleNextPage = async () => {
    if (sessionId) {
      try {
        await fetch('/api/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            id: sessionId, 
            pageReached: 3,
            page2Message: page2Reply 
          })
        });
      } catch (e) {
        console.error("Update failed", e);
      }
    }
    setCurrentPage(3);
  };

  const handleSendLove = async () => {
    if (!userReply.trim()) {
      alert("Please write a message! 💕");
      return;
    }
    
    if (sessionId) {
      try {
        await fetch('/api/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            id: sessionId, 
            page3Message: userReply 
          })
        });
      } catch (e) {
        console.error("Message send failed", e);
      }
    }
    setIsSubmitted(true);
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-1000 ${currentPage === 2 ? 'dark-love-gradient' : 'love-gradient'}`}>
      <audio ref={audioRef} loop src={CONFIG.MUSIC_URL} />
      
      <div className="fixed inset-0 pointer-events-none z-0">
        {Array.from({ length: 25 }).map((_, i) => (
          <Particle key={i} index={i} type={i % 3 === 0 ? "heart" : "glow"} />
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleMusic}
        className="fixed top-6 right-6 z-50 bg-white/10 backdrop-blur-md p-3 rounded-full text-rose-400 flex items-center justify-center border border-white/20 shadow-lg"
      >
        {isMusicPlaying ? <Volume2 size={24} /> : <VolumeX size={24} />}
      </motion.button>

      <AnimatePresence mode="wait">
        {currentPage === 1 && (
          <motion.div
            key="page1"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
            className="z-10 w-full max-w-md bg-white/70 backdrop-blur-xl p-10 rounded-[3rem] shadow-2xl border-2 border-white text-center"
          >
            <motion.div animate={{ y: [-5, 5, -5] }} transition={{ duration: 4, repeat: Infinity }} className="mb-6 flex justify-center">
              <Heart size={80} fill="#ff4d6d" className="text-rose-500 drop-shadow-[0_0_15px_rgba(255,77,109,0.5)]" />
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2 font-romantic">{CONFIG.TITLE}</h1>
            {CONFIG.LANDING_SUBTITLE && <p className="text-rose-400 mb-10 font-medium italic">{CONFIG.LANDING_SUBTITLE}</p>}
            
            <div className="space-y-6 pt-6">
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your beautiful name..."
                className="w-full px-6 py-5 bg-white/90 rounded-2xl border-2 border-rose-100 outline-none focus:border-rose-400 text-rose-600 font-semibold text-center transition-all shadow-sm"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                onClick={handleOpenHeart}
                className="w-full py-5 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-2xl font-bold shadow-xl flex items-center justify-center gap-2"
              >
                Open 💘
              </motion.button>
            </div>
          </motion.div>
        )}

        {currentPage === 2 && (
          <motion.div
            key="page2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="z-10 w-full max-w-6xl flex flex-col items-center"
          >
            <div className="flex flex-col lg:flex-row items-center justify-center gap-12 w-full px-4">
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="lg:w-1/3 bg-black/40 backdrop-blur-md p-8 rounded-[2rem] border border-white/10 shadow-2xl relative"
              >
                <div className="absolute -top-3 -left-3 bg-orange-400 text-black px-3 py-1 rounded-lg font-mono text-xs font-bold shadow-lg">
                  console.log("love")
                </div>
                <p className="text-xl font-handwritten leading-relaxed text-orange-100/90 italic">
                  {CONFIG.SIDE_MESSAGE(userName)}
                </p>
                
                <div className="mt-8 space-y-3">
                  <p className="text-xs text-orange-400 font-bold uppercase tracking-widest pl-2">Quick Note to Me</p>
                  <input
                    type="text"
                    value={page2Reply}
                    onChange={(e) => setPage2Reply(e.target.value)}
                    placeholder="How do you feel?..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-orange-100 placeholder:text-white/10 focus:border-orange-400/50 outline-none transition-all"
                  />
                </div>

                <div className="mt-4 flex justify-end">
                   <Sparkles className="text-orange-400/50" />
                </div>
              </motion.div>

              <motion.div className="relative">
                <HeartTree />
              </motion.div>

              <div className="hidden lg:block lg:w-1/3"></div>
            </div>

            <motion.button
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 2.5 }}
              whileHover={{ scale: 1.1, backgroundColor: "#fbbf24" }}
              whileTap={{ scale: 0.9 }}
              onClick={handleNextPage}
              className="mt-12 px-12 py-4 bg-orange-400 text-black rounded-full font-bold shadow-[0_0_20px_rgba(251,146,60,0.4)] flex items-center gap-3 group transition-all"
            >
              <span>Go to My Message</span>
              <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1, repeat: Infinity }}>💌</motion.span>
            </motion.button>
          </motion.div>
        )}

        {currentPage === 3 && (
          <motion.div
            key="page3"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            className="z-10 w-full max-w-md"
          >
            <div className="glass-card p-10 rounded-[3rem] shadow-3xl text-center relative overflow-hidden backdrop-blur-3xl border border-white/30">
               {!isSubmitted ? (
                <>
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1] }} 
                    transition={{ duration: 2, repeat: Infinity }}
                    className="mb-8 inline-block"
                  >
                    <Heart size={60} fill="#ff4d6d" className="text-rose-500" />
                  </motion.div>

                  <h3 className="text-3xl font-bold text-white mb-8 font-romantic drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)]">
                    {CONFIG.LOVE_MESSAGE}
                  </h3>

                  <div className="text-left space-y-4">
                    <label className="text-rose-200 text-sm font-bold ml-2 block italic">
                      Write your cute message here, my love 💌
                    </label>
                    <textarea
                      value={userReply}
                      onChange={(e) => setUserReply(e.target.value)}
                      placeholder="Type your reply here..."
                      className="w-full h-44 bg-white/5 rounded-3xl border-2 border-white/20 p-6 text-white outline-none focus:border-rose-400 focus:bg-white/10 transition-all resize-none shadow-inner placeholder:text-white/20"
                    />
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleSendLove}
                      className="w-full py-5 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 text-white rounded-2xl font-bold shadow-2xl flex items-center justify-center gap-3 border border-white/20"
                    >
                      <Send size={20} />
                      Send Love Message 💖
                    </motion.button>
                  </div>
                </>
              ) : (
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="py-8">
                  <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-white/20">
                    <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1, repeat: Infinity }}>
                      <Heart size={48} fill="#ff4d6d" className="text-rose-500" />
                    </motion.div>
                  </div>
                  <h4 className="text-3xl font-romantic text-white mb-4 leading-tight">
                    {CONFIG.SUCCESS_MESSAGE}
                  </h4>
                  <p className="text-rose-200/60 font-medium italic">I'll treasure this always...</p>
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    onClick={() => { setCurrentPage(1); setIsSubmitted(false); setUserReply(""); }}
                    className="mt-12 text-rose-300 underline font-semibold text-sm hover:text-rose-100 transition-colors"
                  >
                    Start Over
                  </motion.button>
                </motion.div>
              )}
            </div>

            {isSubmitted && (
               <div className="absolute inset-0 pointer-events-none z-50">
                {Array.from({ length: 30 }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                    animate={{ 
                      opacity: 0, 
                      scale: Math.random() * Math.random() * 2, 
                      x: Math.random() * 1000 - 500, 
                      y: Math.random() * 1000 - 500,
                      rotate: Math.random() * 360
                    }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    className="absolute left-1/2 top-1/2 text-rose-400"
                  >
                    <Heart size={16} fill="currentColor" />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
      </AnimatePresence>

      <footer 
        onClick={() => {
          setFooterClicks(prev => prev + 1);
          if (footerClicks + 1 >= 5) {
            setShowAdmin(true);
            setFooterClicks(0);
          }
        }}
        className="fixed bottom-6 text-[10px] text-rose-300/40 font-bold tracking-[0.5em] flex items-center gap-2 cursor-default select-none group"
      >
        <span>MADE WITH</span>
        <Heart size={10} fill="currentColor" className="group-hover:text-rose-500 transition-colors" />
        <span>MAGIC</span>
      </footer>
    </div>
  );
}
