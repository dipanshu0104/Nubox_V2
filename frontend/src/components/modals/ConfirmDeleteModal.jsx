import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { AiOutlineClose } from "react-icons/ai";

const ConfirmDeleteModal = ({ open, count, onConfirm, onCancel }) => {
  const modalRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onCancel();
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            ref={modalRef}
            className="
              relative bg-[#0f172a]
              border border-white/10
              rounded-xl shadow-xl
              p-5 sm:p-6
              w-[90vw] max-w-md
              text-white
            "
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Close Button */}
            <button
              onClick={onCancel}
              className="absolute top-8 right-4 text-gray-400 hover:text-white transition"
            >
              <AiOutlineClose size={18} />
            </button>

            {/* Header */}
            <h2 className="text-xl font-semibold mb-3 mt-2">
              Confirm Deletion
            </h2>

            {/* Message */}
            <p className="text-sm text-gray-400 mb-6">
              Are you sure you want to delete{" "}
              <span className="text-red-400 font-semibold">{count}</span> files?
              This action cannot be undone.
            </p>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <button
                onClick={onCancel}
                className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
              >
                Cancel
              </button>

              <button
                onClick={onConfirm}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-500 transition"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDeleteModal;
