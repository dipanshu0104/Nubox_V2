import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import UserAvatarUpload from "../components/usersection/UserAvatarUpload";
import PersonalDetails from "../components/usersection/PersonalDetails";
import VerifyPasswordModal from "../components/modals/VerifyPasswordModal";
import { useAuthStore } from "../store/authStore";
import Detail from "../components/minorcomp/Detail";

export default function Settings() {
  const { user, isLoading, updateProfile, deleteUser } = useAuthStore();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    updatedAt: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [updateStatus, setUpdateStatus] = useState(null);

  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const passwordsFilled =
    formData.password.length > 0 && formData.confirmPassword.length > 0;

  const passwordsMatch =
    passwordsFilled && formData.password === formData.confirmPassword;

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.name || "",
        email: user.email || "",
        password: "",
        confirmPassword: "",
        updatedAt: user.updatedAt || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "password" || name === "confirmPassword") {
        setPasswordError(
          updated.password &&
            updated.confirmPassword &&
            updated.password !== updated.confirmPassword
            ? "Passwords do not match"
            : ""
        );
      }

      return updated;
    });
  };

  const handleUpdate = async () => {
    if (!currentPassword) {
      setVerifyError("Current password is required");
      return;
    }

    if (passwordError) return;

    try {
      setVerifyError("");
      setUpdateStatus(null);

      await updateProfile({
        username: formData.fullName,
        newPassword: formData.password || undefined,
        currentPassword,
      });

      setFormData((prev) => ({
        ...prev,
        password: "",
        confirmPassword: "",
        updatedAt: new Date().toISOString(),
      }));

      setCurrentPassword("");
      setShowVerifyModal(false);
      setUpdateStatus("Profile updated successfully");
    } catch (err) {
      setVerifyError(err.message || "Profile update failed");
    }
  };

  const handleDelete = async () => {
    if (!currentPassword) {
      setDeleteError("Current password is required");
      return;
    }

    try {
      setDeleteError("");
      await deleteUser({ currentPassword });
      // Redirect to login page or homepage after deletion
    } catch (err) {
      setDeleteError(err.message || "Account deletion failed");
    }
  };

  return (
    <motion.div
      className="w-full min-h-screen p-4 sm:p-6 md:p-10 text-white bg-gray-950 rounded-2xl"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h2 className="text-2xl font-bold mb-6 mt-20 md:mt-0">
        Account Settings
      </h2>

      <div className="flex items-center rounded-xl p-2 md:p-4 mb-8">
        <UserAvatarUpload />
        <div>
          <div className="ml-4 text-lg">{formData.fullName}</div>
          <div className="ml-4 text-sm text-gray-400">{formData.email}</div>
        </div>
      </div>

      {/* Personal Information */}
      <Detail title="Personal Information" defaultOpen>
        <PersonalDetails
          formData={formData}
          handleChange={handleChange}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          showConfirmPassword={showConfirmPassword}
          setShowConfirmPassword={setShowConfirmPassword}
          passwordsFilled={passwordsFilled}
          passwordsMatch={passwordsMatch}
          isLoading={isLoading}
          passwordError={passwordError}
          setShowVerifyModal={setShowVerifyModal}
          updateStatus={updateStatus}
        />
      </Detail>

      {/* Delete Account Section */}
      <Detail title="Delete Account" className="mt-6">
        <div className="p-4 bg-gray-900 rounded-xl border border-red-600/50">
          <p className="text-red-400 mb-4">
            Deleting your account is <strong>irreversible</strong>. All your
            data will be permanently removed.
          </p>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 px-5 py-2 bg-red-500 rounded-md hover:bg-red-700 transition"
          >
            <FaTrash /> Delete Account
          </button>
        </div>
      </Detail>

      {/* Update Password Modal */}
      <VerifyPasswordModal
        open={showVerifyModal}
        currentPassword={currentPassword}
        setCurrentPassword={setCurrentPassword}
        error={verifyError}
        isLoading={isLoading}
        onCancel={() => {
          setShowVerifyModal(false);
          setCurrentPassword("");
          setVerifyError("");
        }}
        onConfirm={handleUpdate}
      />

      {/* Delete Account Modal */}
      <VerifyPasswordModal
        open={showDeleteModal}
        currentPassword={currentPassword}
        setCurrentPassword={setCurrentPassword}
        error={deleteError}
        isLoading={isLoading}
        title="Confirm Account Deletion"
        description="Please enter your current password to permanently delete your account."
        onCancel={() => {
          setShowDeleteModal(false);
          setCurrentPassword("");
          setDeleteError("");
        }}
        onConfirm={handleDelete}
      />
    </motion.div>
  );
}
