import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import Card, { type CardProps } from './Card';

interface DraggableCardProps extends CardProps {
  id: string; // Required for DND
  layoutId?: string; // For Framer Motion
  isDraggable?: boolean;
  sourceSlot?: number; // For arena cards
  [key: string]: unknown;
}

const DraggableCard: React.FC<DraggableCardProps> = (props) => {
  const { 
    id, 
    layoutId, 
    isDraggable = true, 
    isLocked, 
    isFaceDown, 
    style: customStyle,
    className: customClassName,
    ...cardProps 
  } = props;
  
  const canDrag = isDraggable && !isLocked && !isFaceDown;

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id,
    data: { ...props },
    disabled: !canDrag,
  });

  // Use transform from dnd-kit if we are dragging (for visual feedback before overlay takes over)
  // Actually, dnd-kit handles the overlay separately, but we want the original to disappear.
  
  return (
    <motion.div
      ref={setNodeRef}
      layout={!isDragging}
      layoutId={isDragging ? undefined : layoutId}
      className={`draggable-card-wrapper ${customClassName || ''}`}
      style={{
        ...customStyle,
        position: (customStyle?.position as React.CSSProperties['position']) || 'relative',
        touchAction: 'none',
        display: 'inline-block',
        minWidth: '10px',
        minHeight: '10px',
        opacity: isDragging ? 0.35 : 1,
        filter: isDragging ? 'grayscale(40%)' : 'none',
        zIndex: isDragging ? 999 : (customStyle?.zIndex as number || 1),
        // On mobile, the wrapper might need to capture the pointer
        pointerEvents: 'auto',
      }}
      whileTap={canDrag ? { scale: 1.05, rotate: -2 } : {}}
      transition={{ 
         type: "spring", 
         stiffness: 400, 
         damping: 30,
      }}
      {...(canDrag ? { ...listeners, ...attributes } : {})}
    >
      <div className="draggable-card-content relative">
        <Card 
          {...cardProps} 
          id={id}
          isLocked={isLocked}
          isFaceDown={isFaceDown}
        />
      </div>
    </motion.div>
  );
};

export default DraggableCard;
