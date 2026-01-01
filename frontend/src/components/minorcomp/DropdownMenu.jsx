"use client";

import { useEffect, useRef, useState } from "react";
import {
  AiOutlineDownload,
  AiOutlineDelete,
  AiOutlineInfoCircle,
  AiOutlineEdit,
  AiOutlineEye,
} from "react-icons/ai";
import { BsThreeDotsVertical } from "react-icons/bs";
import { motion, AnimatePresence } from "framer-motion";
import { useMediaQuery } from "react-responsive";
import RenameModal from "../modals/RenameModal";
import DeleteModal from "../modals/DeleteModal";
import InfoModal from "../modals/InfoModal";
import api from "../../utils/api";
import { toast } from "react-hot-toast";

const DropdownMenu = ({ index, file, toggleDropdown, dropdownOpen }) => {
  const dropdownRef = useRef(null);
  const isMobile = useMediaQuery({ maxWidth: 768 });

  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  /* Close on outside click (desktop only) */
  useEffect(() => {
    if (isMobile) return;

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        toggleDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [toggleDropdown, isMobile]);

  /* Actions */
  const handleDownload = async () => {
    try {
      toast.loading("Preparing download...");
      const res = await api.get(`/download/${file.name}`, {
        responseType: "blob",
      });

      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      window.URL.revokeObjectURL(url);

      toast.dismiss();
      toast.success("Download started");
    } catch {
      toast.dismiss();
      toast.error("Download failed");
    }
    toggleDropdown(null);
  };

  const handlePreview = () => {
    if (file.previewUrl) {
      window.open(file.previewUrl, "_blank", "noopener,noreferrer");
    } else {
      toast.error("Preview not available");
    }
    toggleDropdown(null);
  };

  return (
    <>
      {/* Trigger */}
      <div className="absolute top-2 right-2" ref={dropdownRef}>
        <button
          onClick={() => toggleDropdown(index)}
          className="text-gray-400 hover:text-white"
        >
          <BsThreeDotsVertical className="text-lg" />
        </button>
      </div>

      {/* Desktop Dropdown */}
      <AnimatePresence>
        {!isMobile && dropdownOpen === index && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-20 right-2 top-8 w-40 bg-gray-800 rounded-lg shadow-lg p-2 border border-gray-700"
          >
            <DesktopAction
              icon={<AiOutlineEye />}
              label="Preview"
              iconColor="text-cyan-400"
              onClick={handlePreview}
            />
            <DesktopAction
              icon={<AiOutlineDownload />}
              label="Download"
              iconColor="text-blue-400"
              onClick={handleDownload}
            />
            <DesktopAction
              icon={<AiOutlineEdit />}
              label="Rename"
              iconColor="text-green-400"
              onClick={() => {
                setShowRenameModal(true);
                toggleDropdown(null);
              }}
            />
            <DesktopAction
              icon={<AiOutlineInfoCircle />}
              label="Details"
              iconColor="text-amber-400"
              onClick={() => {
                setShowInfoModal(true);
                toggleDropdown(null);
              }}
            />
            <DesktopAction
              icon={<AiOutlineDelete />}
              label="Delete"
              iconColor="text-red-500"
              danger
              onClick={() => {
                setShowDeleteModal(true);
                toggleDropdown(null);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Sheet */}
      <AnimatePresence>
        {isMobile && dropdownOpen === index && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => toggleDropdown(null)}
              className="fixed inset-0 bg-black/50 z-40"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed inset-x-0 bottom-0 z-50 bg-gray-900 rounded-t-2xl"
            >
              {/* Handle */}
              <div className="w-12 h-1.5 bg-gray-600 rounded-full mx-auto mt-3 mb-4" />

              {/* File name */}
              <p className="text-sm font-semibold text-center px-6 mb-3 truncate text-gray-200">
                {file.name}
              </p>

              {/* Actions */}
              <div className="divide-y divide-gray-800 px-2 pb-4">
                <MobileAction
                  icon={<AiOutlineEye />}
                  label="Preview"
                  bg="bg-cyan-500/15"
                  iconColor="text-cyan-400"
                  onClick={handlePreview}
                />
                <MobileAction
                  icon={<AiOutlineDownload />}
                  label="Download"
                  bg="bg-blue-500/15"
                  iconColor="text-blue-400"
                  onClick={handleDownload}
                />
                <MobileAction
                  icon={<AiOutlineEdit />}
                  label="Rename"
                  bg="bg-green-500/15"
                  iconColor="text-green-400"
                  onClick={() => {
                    setShowRenameModal(true);
                    toggleDropdown(null);
                  }}
                />
                <MobileAction
                  icon={<AiOutlineInfoCircle />}
                  label="Details"
                  bg="bg-amber-500/15"
                  iconColor="text-amber-400"
                  onClick={() => {
                    setShowInfoModal(true);
                    toggleDropdown(null);
                  }}
                />
                <MobileAction
                  icon={<AiOutlineDelete />}
                  label="Delete"
                  bg="bg-red-500/15"
                  iconColor="text-red-500"
                  danger
                  onClick={() => {
                    setShowDeleteModal(true);
                    toggleDropdown(null);
                  }}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modals */}
      {showRenameModal && (
        <RenameModal file={file} onClose={() => setShowRenameModal(false)} />
      )}
      {showDeleteModal && (
        <DeleteModal file={file} onClose={() => setShowDeleteModal(false)} />
      )}
      {showInfoModal && (
        <InfoModal file={file} onClose={() => setShowInfoModal(false)} />
      )}
    </>
  );
};

/* Desktop Action */
const DesktopAction = ({ icon, label, iconColor, danger, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition
      ${danger ? "hover:bg-red-500/10" : "hover:bg-gray-700"}
    `}
  >
    <span className={`text-lg ${iconColor}`}>{icon}</span>
    <span className="text-white">{label}</span>
  </button>
);

/* Mobile Action */
const MobileAction = ({ icon, label, bg, iconColor, danger, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-4 w-full py-2 px-4 active:bg-gray-800 transition"
  >
    <div
      className={`w-10 h-10 flex items-center justify-center rounded-full ${bg}`}
    >
      <span className={`text-xl ${iconColor}`}>{icon}</span>
    </div>

    <span
      className={`text-base font-medium ${
        danger ? "text-red-400" : "text-white"
      }`}
    >
      {label}
    </span>
  </button>
);

export default DropdownMenu;
