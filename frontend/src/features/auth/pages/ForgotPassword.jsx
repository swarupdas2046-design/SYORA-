import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import SyoraLogo from "../../../components/SyoraLogo";
import { getApiErrorMessage } from "../../../services/apiClient";
import { forgotPasswordApi } from "../services/Authapi";

/**
 * Password recovery view.
 * Submits to `/api/auth/forgot-password` and transparently reports whether
 * an outbound email service (SMTP) is configured on the backend.
 */
const ForgotPassword = () => {
  const [statusMessage, setStatusMessage] = useState(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onTouched" });

  const onSubmit = async ({ email }) => {
    setServerError("");
    setStatusMessage(null);
    try {
      const response = await forgotPasswordApi(email);
      setStatusMessage(response.data);
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Unable to process password recovery."));
    }
  };

  return (
    <div>
      <div className="mb-7 hidden lg:block">
        <SyoraLogo />
      </div>

      <div className="mb-7">
        <h2 className="text-3xl font-bold tracking-tight text-[#20251F]">
          Reset your password
        </h2>
        <p className="mt-2 text-sm text-[#73856A]">
          Enter your account email to check password recovery availability.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-[#C18B54]/40 bg-[#C18B54]/10 px-4 py-3 text-sm text-[#7a4b1e]"
        >
          {serverError}
        </div>
      )}

      {statusMessage && (
        <div
          className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
            statusMessage.emailConfigured
              ? "border-[#314C3B]/30 bg-[#314C3B]/10 text-[#20251F]"
              : "border-[#C18B54]/40 bg-[#EEEAE0] text-[#20251F]"
          }`}
        >
          {statusMessage.message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Email address
          </label>
          <input
            id="forgot-email"
            type="email"
            placeholder="name@domain.com"
            className="w-full rounded-xl border border-[#E3DFD5] bg-[#EEEAE0]/70 px-4 py-3 text-sm text-[#20251F] placeholder-[#73856A] outline-none transition focus:border-[#314C3B] focus:bg-white"
            {...register("email", {
              required: "Email address is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Please enter a valid email address",
              },
            })}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-[#b85035]">{errors.email.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#314C3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24392C] disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Checking…" : "Request password recovery"}
        </button>
      </form>

      <p className="mt-7 text-center text-xs text-[#73856A]">
        Remembered your password?{" "}
        <Link to="/login" className="font-semibold text-[#314C3B] hover:underline">
          Back to Login
        </Link>
      </p>
    </div>
  );
};

export default ForgotPassword;
