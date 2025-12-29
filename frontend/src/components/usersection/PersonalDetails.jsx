import { FaEye, FaEyeSlash } from "react-icons/fa";

const PersonalDetails = ({
  formData,
  handleChange,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  passwordsFilled,
  passwordsMatch,
  isLoading,
  passwordError,
  setShowVerifyModal,
  updateStatus,
}) => {
  return (
    <>
      {/* Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Full Name */}
        <div>
          <label className="block mb-2">Full Name</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            className="w-full p-3 bg-gray-800 rounded-md outline-none"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block mb-2">Email</label>
          <input
            type="email"
            value={formData.email}
            readOnly
            className="w-full p-3 bg-gray-700 rounded-md opacity-70 outline-none"
          />
        </div>

        {/* Passwords */}
        <div className="md:col-span-2">
          <label className="block mb-2">New Password</label>

          <div className="flex gap-4">
            {/* Password */}
            <div className="relative w-1/2">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="********"
                className="w-full p-3 rounded-md pr-10 bg-gray-800 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* Confirm Password */}
            <div className="relative w-1/2">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm Password"
                className={`w-full p-3 rounded-md pr-10 transition-all outline-none
                  ${
                    passwordsFilled
                      ? passwordsMatch
                        ? "bg-green-900/40 border border-green-500 text-green-200"
                        : "bg-red-900/40 border border-red-500 text-red-200"
                      : "bg-gray-800 text-white"
                  }
                `}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action */}
      <div className="flex justify-end mt-10">
        <button
          onClick={() => setShowVerifyModal(true)}
          disabled={isLoading || passwordError}
          className="px-5 py-2 bg-gray-700 rounded-md disabled:opacity-50"
        >
          Update
        </button>
      </div>

      {/* Status */}
      {updateStatus && (
        <p className="mt-4 text-green-500 text-sm">{updateStatus}</p>
      )}
    </>
  );
};

export default PersonalDetails;
