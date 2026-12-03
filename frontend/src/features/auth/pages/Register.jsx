import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import SyoraLogo from "../../../components/SyoraLogo";
import { getApiErrorMessage } from "../../../services/apiClient";
import useAuth from "../hooks/useAuth";

/**
 * Registration page collecting Full Name, Email, Password, Confirm Password,
 * and Terms acceptance. Creates an authenticated session and initializes
 * Personal Music DNA defaults on the backend.
 */
const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleRegister } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
  });

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ""}`
    : "/home";

  const onSubmit = async (data) => {
    setServerError("");
    try {
      await handleRegister({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Could not create your account."));
    }
  };

  return (
    <div>
      <div className="mb-7 hidden lg:block">
        <SyoraLogo />
      </div>

      <div className="mb-7">
        <h2 className="text-3xl font-bold tracking-tight text-[#20251F]">
          Create Account
        </h2>
        <p className="mt-2 text-sm text-[#73856A]">
          Start your personal mood-aware listening journal on SYORA.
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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="reg-name"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Full name
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="Swarup Das"
            className={`w-full rounded-xl border bg-[#EEEAE0]/70 px-4 py-3 text-sm text-[#20251F] placeholder-[#73856A] outline-none transition ${
              errors.name
                ? "border-[#b85035]"
                : "border-[#E3DFD5] focus:border-[#314C3B] focus:bg-white"
            }`}
            {...register("name", {
              required: "Full name is required",
              minLength: {
                value: 2,
                message: "Name must be at least 2 characters",
              },
            })}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-[#b85035]">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="name@domain.com"
            className={`w-full rounded-xl border bg-[#EEEAE0]/70 px-4 py-3 text-sm text-[#20251F] placeholder-[#73856A] outline-none transition ${
              errors.email
                ? "border-[#b85035]"
                : "border-[#E3DFD5] focus:border-[#314C3B] focus:bg-white"
            }`}
            {...register("email", {
              required: "Email address is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Please enter a valid email address",
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[#b85035]">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 6 characters"
              className={`w-full rounded-xl border bg-[#EEEAE0]/70 px-4 py-3 pr-16 text-sm text-[#20251F] placeholder-[#73856A] outline-none transition ${
                errors.password
                  ? "border-[#b85035]"
                  : "border-[#E3DFD5] focus:border-[#314C3B] focus:bg-white"
              }`}
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#73856A] hover:text-[#20251F] cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-[#b85035]">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Confirm password
          </label>
          <input
            id="reg-confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            className={`w-full rounded-xl border bg-[#EEEAE0]/70 px-4 py-3 text-sm text-[#20251F] placeholder-[#73856A] outline-none transition ${
              errors.confirmPassword
                ? "border-[#b85035]"
                : "border-[#E3DFD5] focus:border-[#314C3B] focus:bg-white"
            }`}
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (val) =>
                val === getValues("password") || "Passwords do not match",
            })}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-[#b85035]">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-xs text-[#20251F]/80 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-[#E3DFD5] accent-[#314C3B]"
              {...register("acceptTerms", {
                required: "Please accept the non-commercial terms & privacy notice",
              })}
            />
            <span>
              I understand SYORA is a non-commercial music discovery platform powered by
              Jamendo, and facial-expression processing stays local in my browser.
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="mt-1 text-xs text-[#b85035]">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full rounded-xl bg-[#314C3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24392C] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Creating account…" : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#73856A]">
        Already have an account?{" "}
        <Link
          to="/login"
          state={location.state}
          className="font-semibold text-[#314C3B] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default Register;
