import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaFolderOpen } from "react-icons/fa";
import SortBy from "../components/minorcomp/SortBy";
import FileCard from "../components/minorcomp/FileCard";
import BatchActionsDropdown from "../components/minorcomp/BatchActionsDropdown";
import useFileStore from "../store/fileStore";
import api from "../utils/api";
import socket from "../utils/socket";

/* ---------- Utils ---------- */
const getFileCategory = (filename) => {
  const ext = filename.split(".").pop().toLowerCase();
  const documents = [
    "pdf",
    "doc",
    "docx",
    "xls",
    "xlsx",
    "ppt",
    "pptx",
    "txt",
    "md",
  ];
  const images = ["jpg", "jpeg", "png", "gif", "svg", "bmp", "webp"];
  const media = ["mp4", "mov", "avi", "mkv", "mp3", "wav", "aac", "flac"];

  if (documents.includes(ext)) return "Documents";
  if (images.includes(ext)) return "Images";
  if (media.includes(ext)) return "Video-Audio";
  return "Others";
};

const Page = () => {
  const { pageName } = useParams();
  const files = useFileStore((state) => state.files);
  const setFiles = useFileStore((state) => state.setFiles);

  const [selectedFiles, setSelectedFiles] = useState([]);

  /* ---------- Fetch files ---------- */
  const fetchFiles = async () => {
    try {
      const res = await api.get("/files");
      setFiles(res.data);
    } catch (err) {
      console.error("Error fetching files", err);
    }
  };

  useEffect(() => {
    fetchFiles();
    socket.on("file:list:updated", fetchFiles);
    return () => socket.off("file:list:updated", fetchFiles);
  }, []);

  /* ---------- Sorting ---------- */
  const handleSort = (type) => {
    const sorted = [...files];

    switch (type) {
      case "Name (A-Z)":
        sorted.sort((a, b) => a.filename.localeCompare(b.filename));
        break;
      case "Name (Z-A)":
        sorted.sort((a, b) => b.filename.localeCompare(a.filename));
        break;
      case "Size (Smallest)":
        sorted.sort((a, b) => a.size - b.size);
        break;
      case "Size (Largest)":
        sorted.sort((a, b) => b.size - a.size);
        break;
      case "Date (Newest)":
        sorted.sort((a, b) => new Date(b.birthtime) - new Date(a.birthtime));
        break;
      case "Date (Oldest)":
        sorted.sort((a, b) => new Date(a.birthtime) - new Date(b.birthtime));
        break;
      default:
        break;
    }

    setFiles(sorted);
  };

  /* ---------- Filter ---------- */
  const filteredFiles = files.filter(
    (file) =>
      getFileCategory(file.filename).toLowerCase() === pageName.toLowerCase()
  );

  /* ---------- Selection ---------- */
  const handleSelect = (fileName, selected) => {
    setSelectedFiles((prev) =>
      selected ? [...prev, fileName] : prev.filter((n) => n !== fileName)
    );
  };

  const toggleSelectAll = () => {
    if (selectedFiles.length === filteredFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(filteredFiles.map((f) => f.filename));
    }
  };

  /* ---------- Download ---------- */
  const downloadFiles = async (fileNames) => {
    if (!fileNames.length) {
      toast.error("No files selected");
      return;
    }

    try {
      const res = await api.post(
        "/download-all",
        { files: fileNames },
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "fileForest(backup).zip";
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success(`${fileNames.length} file(s) downloaded`);
    } catch (err) {
      console.error(err);
      toast.error("Download failed");
    }
  };

  /* ---------- Delete ---------- */
  const deleteFiles = async (fileNames) => {
    try {
      await api.post("/delete-all", { files: fileNames });
      setSelectedFiles([]);
      toast.success(`${fileNames.length} file(s) deleted`);
    } catch (err) {
      console.error(err);
      toast.error("Delete failed");
    }
  };

  return (
    <div className="flex flex-col min-h-screen rounded-2xl bg-gray-950 p-6 gap-6 md:mt-0 mt-15">
      {/* ---------- Header ---------- */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl text-white font-semibold">{pageName}</h1>
        <SortBy onSort={handleSort} />
      </div>

      {/* ---------- Selection Bar ---------- */}
      {selectedFiles.length > 0 && (
        <div className="flex justify-between items-center gap-3 mb-4">
          <div className="text-blue-400 font-semibold">
            {selectedFiles.length} item{selectedFiles.length > 1 && "s"}{" "}
            selected
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-600 transition shadow-md cursor-pointer">
              <input
                type="checkbox"
                checked={
                  filteredFiles.length > 0 &&
                  selectedFiles.length === filteredFiles.length
                }
                onChange={toggleSelectAll}
                className="w-4 h-4 accent-blue-500"
              />
              <span className="hidden md:inline">
                {selectedFiles.length === filteredFiles.length
                  ? "Deselect All"
                  : "Select All"}
              </span>
            </label>

            <BatchActionsDropdown
              onDownload={() => downloadFiles(selectedFiles)}
              onDelete={() => deleteFiles(selectedFiles)}
              selectedFilesCount={selectedFiles.length}
            />
          </div>
        </div>
      )}

      {/* ---------- Content ---------- */}
      {filteredFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-grow text-white">
          <FaFolderOpen className="w-20 h-20 text-gray-700 mb-2" />
          No files.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-7 flex-grow">
          {filteredFiles.map((file, index) => (
            <FileCard
              key={file.filename}
              file={{
                name: file.filename,
                size: file.size,
                date: file.birthtime,
                previewUrl: file.previewUrl,
              }}
              index={index}
              isSelected={selectedFiles.includes(file.filename)}
              onSelect={handleSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Page;
