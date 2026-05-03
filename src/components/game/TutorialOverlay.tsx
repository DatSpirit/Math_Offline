import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, ChevronRight } from 'lucide-react';
import './TutorialOverlay.css';

interface TutorialOverlayProps {
  step: number;
  currentTurn: number;
  onClose: () => void;
}

const tutorialMessages: Record<number, string> = {
  1: "Chào mừng bạn đến với Math Battle! Hãy bắt đầu bằng cách kéo một thẻ số bất kỳ vào ô trống để ra quân.",
  2: "Ở vòng này, bạn có 2 ô. Hãy đặt 2 số cạnh nhau để tạo thành một số có 2 chữ số (ví dụ: 5 và 3 thành 53).",
  3: "Bây giờ bạn có 3 ô. Hãy sử dụng 2 số và 1 dấu phép tính (+, -, ×, ÷) để tạo thành một biểu thức.",
  4: "Sử dụng các thẻ bài chiến thuật để tối ưu hóa điểm số. Thẻ vàng hiếm hơn và mạnh hơn!",
  5: "Kỹ năng Mulligan giúp bạn đổi lại toàn bộ bài trên tay. Hãy dùng nó khi bài quá xấu.",
  6: "Vòng cuối cùng! Hãy dồn toàn lực để ghi điểm cao nhất và đánh bại đối thủ.",
};

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ step, currentTurn, onClose }) => {
  if (step === 0) return null;

  const message = tutorialMessages[currentTurn] || "Hãy tiếp tục chiến đấu!";

  return (
    <AnimatePresence>
      <motion.div 
        className="tutorial-overlay-wrap"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <div className="tutorial-card glass shadow-2xl">
          <div className="tutorial-header">
            <div className="bulb-icon">
              <Lightbulb size={18} />
            </div>
            <span className="tutorial-label">HƯỚNG DẪN</span>
          </div>
          
          <div className="tutorial-body">
            <p>{message}</p>
          </div>

          <motion.button 
            className="tutorial-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
          >
            ĐÃ HIỂU <ChevronRight size={16} />
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TutorialOverlay;
