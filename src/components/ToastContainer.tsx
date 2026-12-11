import React from 'react';
import { useApp } from '../context/AppContext';
import { X, CheckCheck, AlertCircle, Info, AlertTriangle, MessageSquare, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCheck className="w-4 h-4 text-[#176443] stroke-[2.5]" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-[#B83B28] shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-[#B55432] shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-[#2B5C8F] shrink-0" />;
    }
  };

  return (
    <div
      id="toast-container-root"
      className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center gap-2 max-w-[440px] w-[94%] sm:w-full pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -45, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.95, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.y < -25) removeToast(toast.id);
            }}
            className="pointer-events-auto w-full rounded-2xl bg-[#F9FBFF]/95 backdrop-blur-xl text-[#18203B] border border-[#5C6CA8]/22 shadow-[0_20px_50px_rgba(36,52,102,0.22)] p-3.5 sm:p-4 select-none cursor-grab active:cursor-grabbing relative overflow-hidden"
          >
            <div className="w-10 h-1 rounded-full bg-[#5C6CA8]/20 mx-auto -mt-1 mb-2.5" />

            <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-[#5C6CA8]/12">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-[#273668] to-[#4E458E] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-3 h-3 text-white" />
                </div>

                <span className="text-[11px] font-bold tracking-[0.12em] text-[#4E458E] uppercase">
                  SBL LIVE
                </span>
                <span className="text-[#566085] text-[10px]">•</span>
                <span className="text-[11px] font-medium text-[#566085]">Notification</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-medium text-[#566085]">now</span>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="p-1 rounded-full text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC] transition-colors cursor-pointer"
                  title="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#EBF3FC] border border-[#9CC8EC] flex items-center justify-center shrink-0">
                {getStatusIcon(toast.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h5 className="font-semibold text-xs sm:text-sm text-[#18203B] tracking-tight leading-snug">
                    {toast.title}
                  </h5>
                  {toast.referenceNumber && (
                    <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EFEAF9] text-[#4E458E] border border-[#C3B4EE]">
                      #{toast.referenceNumber}
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#566085] mt-0.5 leading-relaxed">{toast.message}</p>

                {toast.actionLabel && toast.onAction && (
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (toast.onAction) toast.onAction();
                        removeToast(toast.id);
                      }}
                      className="tactile-pill-btn px-3.5 py-1 text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{toast.actionLabel}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="text-[9px] text-center text-[#566085]/70 mt-2 font-medium">
              Swipe up to dismiss
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
