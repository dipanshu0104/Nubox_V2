"use client";

import { useState } from "react";
import { useMediaQuery } from "react-responsive";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { motion, AnimatePresence } from "framer-motion";
import { formatSize } from "../../utils/formatters";

ChartJS.register(ArcElement, Tooltip, Legend);

const StorageStats = ({ categories, totalStorage }) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [showLabels, setShowLabels] = useState(false);

  const usedStorage = Object.values(categories).reduce((a, b) => a + b, 0);
  const percentage = (usedStorage / totalStorage) * 100;
  const freeStorage = Math.max(totalStorage - usedStorage, 0);

  const items = [
    {
      label: "Images",
      value: categories.images,
      dot: "bg-blue-500",
      color: "#3b82f6",
    },
    {
      label: "Videos",
      value: categories.videos,
      dot: "bg-green-500",
      color: "#22c55e",
    },
    {
      label: "Documents",
      value: categories.documents,
      dot: "bg-red-500",
      color: "#ef4444",
    },
    {
      label: "Others",
      value: categories.others,
      dot: "bg-yellow-400",
      color: "#facc15",
    },
    {
      label: "Free",
      value: freeStorage,
      dot: "bg-white/30",
      color: "rgba(255,255,255,0.15)",
    },
  ];

  const data = {
    datasets: [
      {
        data: items.map((i) => i.value),
        backgroundColor: items.map((i) => i.color),
        borderWidth: 0,
        cutout: "75%",
        borderRadius: 3,
        hoverOffset: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
  };

  return (
    <>
      {/* CARD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="p-4 bg-gray-900 text-white rounded-2xl shadow-xl w-full max-w-lg mx-auto flex flex-col md:flex-row items-center justify-around mt-20 sm:mt-0"
      >
        {/* DONUT */}
        <motion.div
          className="relative w-32 h-32 sm:w-40 sm:h-40 flex-shrink-0 cursor-pointer"
          onMouseEnter={() => !isMobile && setShowLabels(true)}
          onMouseLeave={() => !isMobile && setShowLabels(false)}
          onClick={() => isMobile && setShowLabels(true)}
        >
          <Doughnut data={data} options={options} />

          {/* CENTER TEXT */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-lg font-bold">{Math.round(percentage)}%</span>
            <span className="text-xs text-gray-400">Used</span>
          </div>

          {/* DESKTOP FLOATING LABELS */}
          {!isMobile && (
            <AnimatePresence>
              {showLabels && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-full top-1/2 -translate-y-1/2 ml-4 bg-gray-800/95 backdrop-blur border border-white/10 rounded-xl shadow-xl px-4 py-3 w-48 z-20"
                >
                  <p className="text-sm font-semibold mb-2">
                    Storage Breakdown
                  </p>
                  <div className="space-y-2 text-sm">
                    {items.map((item) => {
                      const percent = (
                        (item.value / totalStorage) *
                        100
                      ).toFixed(1);
                      return (
                        <div key={item.label} className="flex justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2.5 h-2.5 rounded-sm ${item.dot}`}
                            />
                            <span>{item.label}</span>
                          </div>
                          <span className="text-xs text-gray-400">
                            {percent}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </motion.div>

        {/* INFO */}
        <div
          className={`flex flex-col items-center md:items-start text-center md:text-left ${
            isMobile ? "mt-4" : "ml-6"
          }`}
        >
          <p className="text-xl font-semibold">Storage Distribution</p>
          <p className="text-sm text-gray-400">
            {formatSize(usedStorage)} / {formatSize(totalStorage)}
          </p>
          <p
            className={`text-sm font-bold ${
              percentage > 80 ? "text-red-400" : "text-green-400"
            }`}
          >
            {percentage > 80 ? "Storage Almost Full" : "Storage Healthy"}
          </p>
        </div>
      </motion.div>

      {/* MOBILE BOTTOM SHEET */}
      {/* MOBILE BOTTOM SHEET */}
      <AnimatePresence>
        {isMobile && showLabels && (
          <>
            {/* BACKDROP */}
            <motion.div
              className="fixed inset-0 bg-black/50 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLabels(false)}
            />

            {/* SHEET */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 25 }}
              className="fixed inset-x-0 bottom-0 z-50 bg-gray-900 rounded-t-2xl"
            >
              {/* Handle */}
              <div className="w-12 h-1.5 bg-gray-600 rounded-full mx-auto mt-3 mb-4" />

              {/* Title */}
              <p className="text-base font-semibold text-center mb-2 text-gray-200">
                Storage Breakdown
              </p>

              {/* Content */}
              <div className="px-3 pb-4 divide-y divide-gray-800">
                {items.map((item) => {
                  const percent = ((item.value / totalStorage) * 100).toFixed(
                    1
                  );

                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between py-3 px-2"
                    >
                      {/* Left */}
                      <div className="flex items-center gap-4">
                        {/* Colored Icon Circle */}
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${item.bg}`}
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-sm ${item.dot}`}
                          />
                        </div>

                        <span className="text-sm font-medium text-white">
                          {item.label}
                        </span>
                      </div>

                      {/* Right */}
                      <span className="text-sm font-semibold text-gray-400">
                        {percent}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default StorageStats;
