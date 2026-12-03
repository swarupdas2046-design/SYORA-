import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import SyoraLogo from "../../../components/SyoraLogo";
import { getApiErrorMessage } from "../../../services/apiClient";
import useAuth from "../hooks/useAuth";

/**
 * Login page matching SYORA's Warm Minimalism design system.
 * Supports email/password validation, password visibility toggle,
 * Remember Me (30-day session), and return-to-intended-URL navigation.
 */
const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleLogin } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ""}`
    : "/home";

  const onSubmit = async (data) => {
    setServerError("");
    try {
      await handleLogin(data);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Unable to sign in. Please check your credentials."));
    }
  };

  return (
    <div>
      <div className="mb-7 hidden lg:block">
        <SyoraLogo />
      </div>

      <div className="mb-7">
        <h2 className="text-3xl font-bold tracking-tight text-[#20251F]">
          Welcome back
        </h2>
        <p className="mt-2 text-sm text-[#73856A]">
          Sign in to reconnect with your mood profile and personal soundscapes.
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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-[#20251F]"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="name@domain.com"
            className={`w-full rounded-xl border bg-[#EEEAE0]/70 px-4 py-3 text-sm text-[#20251F] placeholder-[#73856A] outline-none transition ${
              errors.email
                ? "border-[#b85035] focus:border-[#b85035]"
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
            <p className="mt-1.5 text-xs text-[#b85035]">{errors.email.message}</p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#20251F]"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#314C3B] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`w-full rounded-xl border bg-[#EEEAE0]/70 px-4 py-3 pr-16 text-sm text-[#20251F] placeholder-[#73856A] outline-none transition ${
                errors.password
                  ? "border-[#b85035] focus:border-[#b85035]"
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
            <p className="mt-1.5 text-xs text-[#b85035]">{errors.password.message}</p>
          )}
        </div>

        <label className="flex items-center gap-2.5 text-xs text-[#20251F]/80 cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-[#E3DFD5] accent-[#314C3B]"
            {...register("rememberMe")}
          />
          <span>Remember me for 30 days</span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#314C3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24392C] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Signing in…" : "Log in →"}
        </button>
      </form>

      <p className="mt-7 text-center text-xs text-[#73856A]">
        New to SYORA?{" "}
        <Link
          to="/register"
          state={location.state}
          className="font-semibold text-[#314C3B] hover:underline"
        >
          Create Account
        </Link>
      </p>
    </div>
  );
};

export default Login;
