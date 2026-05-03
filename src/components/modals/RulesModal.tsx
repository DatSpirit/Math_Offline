import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './RulesModal.css';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  const [page, setPage] = useState(1);

  const nextPage = () => setPage(p => Math.min(p + 1, 3));
  const prevPage = () => setPage(p => Math.max(p - 1, 1));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="rules-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div 
            className="rules-paper"
            initial={{ scale: 0.5, rotate: -10, y: 100 }}
            animate={{ scale: 1, rotate: 0, y: 0 }}
            exit={{ scale: 0.5, rotate: 10, y: 100 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="rules-close-btn" onClick={onClose}>×</button>
            
            <div className="rules-content">
              <h1 className="scribble-title">Sổ Tay Chiến Thuật {page}/3</h1>
              
              <AnimatePresence mode="wait">
                {page === 1 && (
                  <motion.div
                    key="page1"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 20, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <section className="scribble-section">
                      <p className="scribble-text">1. Hệ số thưởng theo Lượt:</p>
                      <div className="multiplier-grid">
                        <div className="m-item">Lượt 1: <span className="m-val">x1.0</span></div>
                        <div className="m-item">Lượt 2: <span className="m-val">x1.5</span></div>
                        <div className="m-item">Lượt 3: <span className="m-val">x2.0</span></div>
                        <div className="m-item">Lượt 4: <span className="m-val">x2.5</span></div>
                        <div className="m-item">Lượt 5: <span className="m-val">x3.0</span></div>
                        <div className="m-item">Lượt 6: <span className="m-val">x3.5</span></div>
                      </div>
                      <p className="scribble-subtext italic mt-2 text-primary/60">→ Điểm tăng ổn định hơn, chiến thuật là chìa khóa!</p>
                    </section>

                    <section className="scribble-section">
                      <p className="scribble-text">2. Phẩm chất & Cấp độ:</p>
                      <ul className="scribble-list">
                        <li><span className="font-bold">Thẻ N</span>: Cấp 1 cố định, không nhận thưởng sao/lv.</li>
                        <li><span className="font-bold">Cấp độ (Level)</span>: +1% hệ số mỗi cấp (Lv10 = +10%).</li>
                        <li><span className="font-bold">Số Sao (Stars)</span>: 
                          <br/>1⭐: +10% | 2⭐: +20% | 3⭐: +30%
                          <br/>4⭐: +50% | 5⭐: <span className="double">+100%</span>
                        </li>
                      </ul>
                    </section>

                    <div className="flex justify-end mt-4">
                       <button className="next-btn" onClick={nextPage}>Trang sau ➔</button>
                    </div>
                  </motion.div>
                )}

                {page === 2 && (
                  <motion.div
                    key="page2"
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <section className="scribble-section">
                      <p className="scribble-text">3. Tổ hợp Chiến thuật (Synergy):</p>
                      <ul className="scribble-list">
                        <li><span className="highlight-blue">Chuỗi số (1-2-3)</span>: 3+ số liên tiếp tặng <span className="font-bold">+10%</span>.</li>
                        <li><span className="highlight-red">Thế trận Chẵn/Lẻ</span>: Toàn bộ số là Chẵn (hoặc Lẻ) tặng <span className="font-bold">+10%</span>.</li>
                        <li><span className="highlight-blue">Bậc thầy Dấu</span>: 
                          <br/>- Dùng 2 loại dấu khác nhau: <span className="font-bold">+10%</span>
                          <br/>- Dùng 3 loại dấu khác nhau: <span className="font-bold">+30%</span>
                        </li>
                      </ul>
                    </section>

                    <section className="scribble-section">
                      <p className="scribble-text">4. Kỹ năng nội tại:</p>
                      <p className="scribble-subtext">Các hiệu ứng Thưởng Phép tính (Nhân/Chia) hiện chỉ kích hoạt khi thẻ bài đó có kỹ năng nội tại cụ thể.</p>
                      <p className="scribble-subtext mt-1 italic text-primary/40">→ Kiểm tra kỹ mô tả thẻ bài Rare/SR/UR nhé!</p>
                    </section>

                    <div className="flex justify-between mt-4">
                       <button className="next-btn" onClick={prevPage}>⬅ Trước</button>
                       <button className="next-btn" onClick={nextPage}>Sau ➔</button>
                    </div>
                  </motion.div>
                )}

                {page === 3 && (
                  <motion.div
                    key="page3"
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <section className="scribble-section">
                      <p className="scribble-text">5. Toán học Siêu cấp:</p>
                      <ul className="scribble-list">
                        <li><span className="highlight-red">Số Âm (-)</span>: Không tính điểm cho kết quả bé hơn 0.</li>
                        <li><span className="highlight-blue">Thập phân</span>: Máy chỉ lấy phần nguyên để tính điểm.</li>
                        <li><span className="highlight-red">Chia cho 0</span>: Lỗi nghiêm trọng, lượt đó 0 điểm!</li>
                      </ul>
                    </section>

                    <section className="scribble-section">
                      <p className="scribble-text">6. Luật thu hồi:</p>
                      <p className="scribble-subtext">Lượt 1-2: Không dấu. Lượt 3-4: 1 dấu. Lượt 5-6: 2+ dấu.</p>
                      <p className="scribble-subtext mt-1 underline font-black">Hết giờ/Bỏ lượt: Máy sẽ tự thu hồi bài ngẫu nhiên để đảm bảo tính toán hợp lệ!</p>
                    </section>

                    <div className="flex justify-start mt-4">
                       <button className="next-btn" onClick={prevPage}>⬅ Trang trước</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="scribble-footer">
                <p>Ký tên: Bé Học Toán (Lớp 1A chuyên Toán)</p>
                <div className="crayon-doodle">🖍️ ⭐ 🚀 💣 💎 🎓 🎒</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RulesModal;
