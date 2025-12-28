"use client";

import { useEffect, useState, useMemo } from "react";
import api from "../../utils/api";
import socket from "../../utils/socket";
import StorageStats from "./StorageStats";
import FileCategories from "./FileCategories";
import RecentFiles from "./RecentFiles";

const getFileCategory = (filename = "") => {
  const ext = filename.split(".").pop()?.toLowerCase();

  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext))
    return "images";

  if (["mp4", "mkv", "avi", "mov", "webm"].includes(ext)) return "videos";

  if (["pdf", "doc", "docx", "txt", "xls", "xlsx", "ppt", "pptx"].includes(ext))
    return "documents";

  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return "archives";

  return "others";
};

const Dashboard = () => {
  const [files, setFiles] = useState([]);

  const totalStorage = 20 * 1024 * 1024 * 1024; // 20 GB

  // Fetch files
  const fetchFiles = async () => {
    try {
      const res = await api.get("/files");
      setFiles(res.data || []);
    } catch (err) {
      console.error("Failed to fetch files:", err);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // Socket real-time updates
  useEffect(() => {
    socket.on("file:list:updated", fetchFiles);
    return () => socket.off("file:list:updated", fetchFiles);
  }, []);

  // 🔥 Calculate category storage from actual files
  const categories = useMemo(() => {
    const initial = {
      images: 0,
      videos: 0,
      documents: 0,
      archives: 0,
      others: 0,
    };

    files.forEach((file) => {
      const category = getFileCategory(file.filename);
      initial[category] += file.size || 0;
    });

    return initial;
  }, [files]);

  return (
    <div className="flex rounded-2xl bg-gray-950 md:h-full h-auto">
      <div className="flex-1">
        <div className="md:p-5 p-3 grid md:grid-cols-2 grid-cols-1 gap-6">
          <div className="flex flex-col gap-y-7">
            {/* 🔥 REAL DATA DONUT */}
            <StorageStats totalStorage={totalStorage} categories={categories} />

            <FileCategories categories={categories} />
          </div>

          <RecentFiles files={files} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
