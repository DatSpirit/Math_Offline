import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Map, Users, Zap, ChevronRight, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HomePageDesktopProps {
  onStartAIBattle: (difficulty: 'easy' | 'medium' | 'hard') => void;
  onStartPassPlay: () => void;
  onStartLogicMode: () => void;
  onStartTutorial: () => void;
  onOpenRules: () => void;
  hasCompletedTutorial: boolean;
}

const HomePageDesktop: React.FC<HomePageDesktopProps> = ({
  onStartAIBattle,
  onStartPassPlay,
  onStartLogicMode,
  onStartTutorial,
  onOpenRules,
  hasCompletedTutorial
}) => {
  const navigate = useNavigate();
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<'easy' | 'medium' | 'hard'>('easy');

  return (
    <div className="home-premium-container">
      {/* Math Particle Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {[
          { char: '+', top: '10%', left: '5%', size: 'text-6xl', duration: 8 },
          { char: '÷', top: '40%', left: '15%', size: 'text-4xl', duration: 5 },
          { char: '×', top: '70%', left: '8%', size: 'text-8xl', duration: 12 },
          { char: '-', top: '15%', right: '10%', size: 'text-5xl', duration: 7 },
          { char: '=', top: '50%', right: '12%', size: 'text-7xl', duration: 10 },
          { char: '∑', top: '85%', right: '20%', size: 'text-4xl', duration: 6 },
          { char: 'π', top: '25%', left: '45%', size: 'text-3xl', duration: 9 },
          { char: '√', bottom: '25%', right: '45%', size: 'text-3xl', duration: 11 },
        ].map((p, i) => (
          <motion.div
            key={i}
            className={`math-particle ${p.size}`}
            style={{ top: p.top, left: p.left, right: p.right, bottom: p.bottom }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.03, 0.06, 0.03],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            {p.char}
          </motion.div>
        ))}
      </div>

      <main className="relative z-10 flex-1 flex flex-col items-center py-8 px-8 w-full max-w-screen-2xl mx-auto">
        {/* Header Section */}
        <motion.div 
          className="text-center mb-8 w-full"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {!hasCompletedTutorial && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onStartTutorial}
              className="bg-primary/10 text-primary border border-primary/30 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 mx-auto mb-6 shadow-sm"
            >
              ✨ ĐỀ XUẤT: CHƠI HƯỚNG DẪN
            </motion.button>
          )}
          <h1 className="text-3xl md:text-5xl font-headline font-black tracking-tighter text-on-surface mb-3 uppercase leading-none">
            CHỌN CHẾ ĐỘ CHƠI
          </h1>
          <p className="text-on-surface-variant text-xl font-medium opacity-80">
            Bắt đầu hành trình chinh phục toán học của bạn
          </p>
        </motion.div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 w-full">
          
          <motion.div 
            id="home-mode-ai"
            className="md:col-span-2 md:row-span-2 glass-panel rounded-4xl p-6 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center text-center border-6 border-black hover:shadow-secondary/20 transition-all duration-300"
            whileHover={{ y: -8 }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="relative z-10 space-y-6 max-w-md">
              <div className="w-16 h-16 bg-secondary/10 text-secondary rounded-2xl flex items-center justify-center mx-auto mb-2 border-2 border-secondary/20 shadow-inner">
                <Bot size={32} />
              </div>
              
              <div>
                <div className="flex items-center justify-center gap-2 text-secondary font-black text-xs tracking-[0.3em] uppercase mb-2">
                  <div className="w-8 h-[2px] bg-secondary/30" />
                  CHẾ ĐỘ CHÍNH
                  <div className="w-8 h-[2px] bg-secondary/30" />
                </div>
                <h2 className="text-3xl font-headline font-black text-on-surface mb-2">Đấu với AI</h2>
                <p className="text-on-surface-variant text-sm font-medium leading-relaxed">
                   Thử thách kỹ năng của bạn với hệ thống trí tuệ nhân tạo linh hoạt. 
                </p>
              </div>

              {/* Difficulty Selector */}
              <div className="flex justify-center gap-4 py-4">
                {(['easy', 'medium', 'hard'] as const).map((diff) => (
                  <button 
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`px-8 py-3 rounded-2xl border-2 font-black text-sm transition-all duration-300 ${
                      selectedDifficulty === diff 
                        ? 'border-secondary bg-secondary text-white shadow-lg shadow-secondary/20 scale-110' 
                        : 'border-surface-container text-on-surface-variant hover:border-secondary/50'
                    }`}
                  >
                    {diff === 'easy' ? 'Dễ' : diff === 'medium' ? 'Vừa' : 'Khó'}
                  </button>
                ))}
              </div>

              <motion.button 
                id="home-start-ai-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onStartAIBattle(selectedDifficulty)}
                className="w-full py-5 rounded-full bg-primary text-white font-headline font-black text-xl tracking-wide shadow-xl flex items-center justify-center gap-4 transition-all btn-squish hover:brightness-110 active:scale-95"
              >
                BẮT ĐẦU NGAY
                <Zap size={24} fill="currentColor" />
              </motion.button>
            </div>
          </motion.div>

          <motion.div 
            id="home-mode-campaign"
            className="md:col-span-2 glass-panel rounded-4xl p-6 shadow-xl flex flex-col items-center justify-center text-center border-8 border-black relative overflow-hidden group"
            whileHover={{ y: -10 }}
            onClick={() => navigate('/campaign')}
          >
            <div className="relative z-10 space-y-4">
              <div className="w-16 h-16 bg-tertiary/20 text-tertiary rounded-2xl flex items-center justify-center mx-auto">
                <Map size={32} />
              </div>
              <div>
                <h3 className="text-3xl font-headline font-black text-on-surface">Vượt ải</h3>
                <p className="text-on-surface-variant text-sm font-medium">Khám phá thế giới toán học qua hàng trăm thử thách theo cốt truyện.</p>
              </div>
              <button className="w-full py-4 rounded-full bg-tertiary text-white font-black hover:scale-105 transition-transform flex items-center justify-center gap-2 btn-squish">
                TIẾP TỤC HÀNH TRÌNH
                <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>

          {/* Pass & Play */}
          <motion.div 
            id="home-mode-pass-play"
            className="glass-panel rounded-4xl p-6 shadow-xl flex flex-col items-center justify-center text-center border-8 border-black group"
            whileHover={{ y: -10 }}
            onClick={onStartPassPlay}
          >
            <div className="w-16 h-16 bg-primary/20 text-primary rounded-2xl flex items-center justify-center mb-4">
              <Users size={32} />
            </div>
            <h3 className="text-2xl font-headline font-black text-on-surface mb-2">Pass & Play</h3>
            <p className="text-on-surface-variant text-sm font-medium mb-6">Đối đầu trực tiếp với bạn bè trên cùng một thiết bị.</p>
            <button className="w-full py-3 rounded-full border-2 border-primary text-primary font-black hover:bg-primary hover:text-white transition-all btn-squish uppercase text-xs tracking-widest">
              CHƠI CÙNG BẠN
            </button>
          </motion.div>

          <motion.div 
            id="home-mode-logic"
            className="glass-panel rounded-4xl p-6 shadow-xl flex flex-col items-center justify-center text-center border-8 border-black relative overflow-hidden group cursor-pointer"
            whileHover={{ y: -10 }}
            onClick={onStartLogicMode}
          >
            <div className="absolute top-0 right-0 px-6 py-2 bg-indigo-600 text-white text-[10px] font-black italic rounded-bl-2xl uppercase tracking-widest">
              PURE MATH
            </div>
            <div className="w-16 h-16 bg-indigo-600/20 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Zap size={32} />
            </div>
            <h3 className="text-2xl font-headline font-black text-on-surface mb-2">Chế độ Logic</h3>
            <p className="text-on-surface-variant text-sm font-medium mb-4">So tài tính toán thuần túy. Không kỹ năng, không bonus, chỉ có tư duy.</p>
            <div className="text-indigo-600 font-black text-[10px] tracking-widest flex items-center justify-center gap-1 uppercase mb-6">
              <Bot size={14} fill="currentColor" />
              ĐỐI ĐẦU AI HARD
            </div>
            <button className="w-full py-3.5 rounded-full bg-indigo-600 text-white font-black text-sm hover:scale-[1.02] transition-transform btn-squish shadow-lg shadow-indigo-600/20">
              THỬ SỨC NGAY
            </button>
          </motion.div>
        </div>
      </main>

      {/* Rules Trigger */}
      <motion.button
        className="fixed bottom-10 right-10 w-16 h-16 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 border-4 border-white/50 backdrop-blur-md"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onOpenRules}
      >
        <Info size={32} strokeWidth={3} />
      </motion.button>
    </div>
  );
};

export default HomePageDesktop;
