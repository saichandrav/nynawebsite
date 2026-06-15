import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, X } from "lucide-react";

interface LogoutModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const LogoutModal = ({ isOpen, onConfirm, onCancel }: LogoutModalProps) => {
  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="logout-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ position: "fixed", inset: 0, zIndex: 99999, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
            onClick={onCancel}
          />

          {/* Modal */}
          <motion.div
            key="logout-modal"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
              pointerEvents: "none",
            }}
          >
            <div style={{ pointerEvents: "auto", width: "100%", maxWidth: "360px" }}
              className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Gold accent line */}
              <div className="h-1 w-full bg-gradient-to-r from-amber-300/70 via-yellow-400/80 to-amber-300/70" />

              <div className="relative p-7">
                {/* Close button */}
                <button
                  onClick={onCancel}
                  className="absolute top-4 right-4 p-1.5 rounded-full text-muted-foreground hover:bg-secondary transition-colors"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>

                {/* Icon */}
                <div className="flex items-center justify-center w-14 h-14 mx-auto mb-5 rounded-full bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/30">
                  <LogOut size={24} className="text-red-500" />
                </div>

                {/* Text */}
                <h2 className="text-center text-xl font-heading font-bold text-foreground mb-2">
                  Log Out?
                </h2>
                <p className="text-center text-sm text-muted-foreground leading-relaxed mb-7">
                  Are you sure you want to log out of your account?
                </p>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 rounded-xl border border-border py-3 text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={onConfirm}
                    className="flex-1 rounded-xl bg-red-500 hover:bg-red-600 text-white py-3 text-sm font-semibold transition-colors shadow-sm"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default LogoutModal;
