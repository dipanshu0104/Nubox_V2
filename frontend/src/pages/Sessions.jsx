import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { motion, AnimatePresence } from "framer-motion";
import ConfirmationModal from "../components/modals/ConfirmationModal";
import SessionCard from "../components/authcomp/SessionCard";

const SessionsPage = () => {
  const { allSessions, getSessions, terminateSession } = useAuthStore();
  const [showModal, setShowModal] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  useEffect(() => {
    getSessions(); // Initial fetch
    const interval = setInterval(() => {
      getSessions(); // Poll every 1 second
    }, 1000);
    return () => clearInterval(interval);
  }, [getSessions]);

  const handleTerminateClick = (sessionId) => {
    setSelectedSessionId(sessionId);
    setShowModal(true);
  };

  const handleConfirmTerminate = async (sessionId) => {
    await terminateSession(sessionId);
  };

  return (
    <div className="max-w-full mx-auto max-h-full h-full md:mt-0 mt-15 rounded-2xl bg-gray-950 px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl sm:text-2xl font-bold text-white mb-8">
        Active Sessions
      </h1>

      {allSessions.length === 0 ? (
        <div className="text-gray-500 text-center py-10">
          No active sessions.
        </div>
      ) : (
        <div className="relative">
          {/* Timeline vertical line */}
          <div className="absolute left-5 top-0 bottom-0 w-1 bg-gray-700/50"></div>

          <ul className="space-y-8 ml-10">
            <AnimatePresence>
              {allSessions.map((session, idx) => (
                <motion.li
                  key={session.sessionId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="relative"
                >
                  {/* Marker */}
                  <div className="absolute -left-7 top-5 w-4 h-4 rounded-full bg-indigo-500 border-2 border-gray-800"></div>

                  {/* Session Card */}
                  <SessionCard
                    session={session}
                    onTerminate={handleTerminateClick}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}

      <ConfirmationModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirmTerminate}
        sessionId={selectedSessionId}
      />
    </div>
  );
};

export default SessionsPage;
