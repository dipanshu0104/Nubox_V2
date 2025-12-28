import { motion } from "framer-motion";
import { useState } from "react";
import { getFileIconPath } from "../../utils/getFileIcon";
import DropdownMenu from "./DropdownMenu";
import { formatDate, formatSize } from "../../utils/formatters";

const FileCard = ({ file, index, isSelected, onSelect }) => {
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const iconPath = getFileIconPath(file.name);

  const toggleDropdown = (index) => {
    setDropdownOpen(dropdownOpen === index ? null : index);
  };

  // Double-click selection: notify parent
  const handleDoubleClick = () => {
    onSelect(file.name, !isSelected);
  };

  return (
    <motion.div
      layout // smooth layout animation
      className="relative bg-gray-900 p-4 rounded-lg flex flex-col items-start text-white w-auto h-fit select-none"
      onDoubleClick={handleDoubleClick}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        backgroundColor: isSelected ? "#1f2937" : "#111827", // bg-gray-800 / bg-gray-900
        boxShadow: isSelected
          ? "0 0 0 2px #22c55e" // green ring
          : "0 0 0 0px transparent",
      }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Checkmark indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="absolute top-2 left-2 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
        >
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </motion.div>
      )}

      {/* Icon */}
      <div className="flex items-center justify-center h-16 w-16 p-4 bg-gray-800 rounded-full">
        <img
          src={iconPath}
          alt={file.name}
          className="w-16 h-16 object-contain"
        />
      </div>

      {/* File info */}
      <p
        className={`mt-4 font-semibold text-sm w-full cursor-pointer ${
          isCollapsed ? "truncate" : ""
        }`}
        title={file.name}
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {file.name}
      </p>

      <p className="text-xs text-gray-400">{formatSize(file.size)}</p>
      <p className="text-xs text-gray-500 mt-1">{formatDate(file.date)}</p>

      {/* Dropdown menu */}
      <DropdownMenu
        index={index}
        file={file}
        toggleDropdown={toggleDropdown}
        dropdownOpen={dropdownOpen}
      />
    </motion.div>
  );
};

export default FileCard;
