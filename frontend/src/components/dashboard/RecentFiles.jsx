"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaFile } from "react-icons/fa";
import api from "../../utils/api";
import socket from "../../utils/socket";
import { formatDate, formatSize } from "../../utils/formatters";
import { getFileIconPath } from "../../utils/getFileIcon";

const RecentFiles = () => {
  const [recentFiles, setRecentFiles] = useState([]);

  const fetchRecentFiles = async () => {
    try {
      const response = await api.get("/files");
      const sorted = response.data
        .filter((file) => file.isFile)
        .sort((a, b) => new Date(b.mtime) - new Date(a.mtime))
        .slice(0, 10)
        .map((file) => ({
          name: file.filename,
          size: file.size,
          date: file.mtime,
        }));

      setRecentFiles(sorted);
    } catch (err) {
      console.error("Failed to fetch files:", err);
    }
  };

  useEffect(() => {
    fetchRecentFiles();
    socket.on("file:list:updated", fetchRecentFiles);
    return () => socket.off("file:list:updated", fetchRecentFiles);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="
        bg-gray-900/80 backdrop-blur
        border border-white/10
        rounded-2xl
        text-white
        w-full
        h-[80vh] max-h-screen 
        p-4
        flex flex-col
        overflow-hidden
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Recent Files</h3>
        <span className="text-xs text-gray-400">
          {recentFiles.length} items
        </span>
      </div>

      {/* List */}
      <div
        className="
          flex-1 overflow-y-auto
          space-y-2
          pr-1
          [&::-webkit-scrollbar]:hidden
        "
      >
        {recentFiles.length > 0 ? (
          recentFiles.map((file, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.01 }}
              className="
                group
                flex items-center gap-4
                p-3
                rounded-xl
                bg-gray-800
                hover:bg-gray-700/60
                transition
                cursor-pointer
              "
            >
              {/* Icon */}
              <div
                className="
                  w-12 h-12
                  flex items-center justify-center
                  rounded-lg
                  bg-gray-900/70
                  border border-white/5
                "
              >
                <img
                  src={getFileIconPath(file.name)}
                  alt={file.name}
                  className="w-8 h-8 object-contain"
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatSize(file.size)} · {formatDate(file.date)}
                </p>
              </div>
            </motion.div>
          ))
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center mb-3">
              <FaFile className="text-3xl text-gray-500" />
            </div>
            <p className="text-sm text-gray-400">No recent files</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default RecentFiles;
