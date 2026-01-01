"use client";

import { useState, useEffect, useRef } from "react";
import { FaEllipsisV, FaDownload, FaTrash } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useMediaQuery } from "react-responsive";
import ConfirmDeleteModal from "../modals/ConfirmDeleteModal";

const BatchActionsDropdown = ({
  onDownload,
  onDelete,
  selectedFilesCount = 0,
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [open, setOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const ref = useRef(null);

  /* Close on outside click (desktop only) */
  useEffect(() => {
    if (isMobile) return;

    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isMobile]);

  /* Small iOS-like haptic */
  const haptic = () => {
    if (navigator.vibrate) navigator.vibrate(10);
  };

  return (
    <>
      {/* Trigger */}
      <div ref={ref} className="relative">
        <button
          onClick={() => {
            haptic();
            setOpen((p) => !p);
          }}
          className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition shadow-sm"
          title="Actions"
        >
          <FaEllipsisV className="text-white" />
        </button>

        {/* ================= DESKTOP DROPDOWN ================= */}
        {!isMobile && (
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-44 rounded-lg bg-gray-900
                           border border-gray-800 shadow-lg z-40 overflow-hidden"
              >
                <button
                  onClick={() => {
                    haptic();
                    onDownload();
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm
                             text-white hover:bg-gray-800 transition"
                >
                  <FaDownload />
                  Download all
                </button>

                <div className="h-px bg-gray-800 mx-2" />

                <button
                  disabled={selectedFilesCount === 0}
                  onClick={() => {
                    haptic();
                    setShowConfirm(true);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition
                    ${
                      selectedFilesCount === 0
                        ? "text-gray-500 cursor-not-allowed"
                        : "text-red-400 hover:bg-red-500/10"
                    }`}
                >
                  <FaTrash />
                  Delete all
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* ================= MOBILE BOTTOM SHEET ================= */}
      <AnimatePresence>
        {isMobile && open && (
          <>
            {/* Backdrop */}
            <motion.div
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/50 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Sheet */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="fixed bottom-0 left-0 right-0 z-50
                         bg-gray-900 rounded-t-2xl p-5"
            >
              {/* Handle */}
              <div className="w-12 h-1.5 bg-gray-700 rounded-full mx-auto mb-3" />

              {/* File Count Header */}
              <div className="text-center mb-4">
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  Selected files
                </p>
                <p className="text-lg font-semibold text-white">
                  {selectedFilesCount}{" "}
                  {selectedFilesCount === 1 ? "file" : "files"} selected
                </p>
              </div>

              <div className="h-px bg-white/10 mb-4" />

              {/* Actions */}
              <div className="space-y-2">
                <button
                  onClick={() => {
                    haptic();
                    onDownload();
                    setOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-3
                             py-3 rounded-xl bg-gray-800 text-white"
                >
                  <FaDownload />
                  Download all
                </button>

                <button
                  disabled={selectedFilesCount === 0}
                  onClick={() => {
                    haptic();
                    setShowConfirm(true);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-center gap-3
                             py-3 rounded-xl transition
                    ${
                      selectedFilesCount === 0
                        ? "bg-gray-800 text-gray-500"
                        : "bg-red-500/15 text-red-400"
                    }`}
                >
                  <FaTrash />
                  Delete all
                </button>

                <button
                  onClick={() => setOpen(false)}
                  className="w-full py-3 rounded-xl bg-gray-800 text-gray-300"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <ConfirmDeleteModal
        open={showConfirm}
        count={selectedFilesCount}
        onCancel={() => setShowConfirm(false)}
        onConfirm={() => {
          onDelete();
          setShowConfirm(false);
        }}
      />
    </>
  );
};

export default BatchActionsDropdown;
