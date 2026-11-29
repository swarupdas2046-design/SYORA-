import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import useAuth from "../hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const {handleLogin} = useAuth(); // Yahan apna custom hook useAuth ko integrate kar sakte ho
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    mode: "onChange",
  });

  const onSubmit = async (data) => {
    // Yahan apni API call integrate kar sakte ho
    // await new Promise((resolve) => setTimeout(resolve, 1000));
    await handleLogin(data); // Yahan handleLogin function ko call kar rahe hain
    console.log("Login Data:", data);
    reset();
    navigate("/dashboard"); // Successful login ke baad dashboard page par redirect kar rahe hain
  };

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-zinc-900/70 backdrop-blur-md border border-zinc-800/80 rounded-2xl p-7 shadow-xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Welcome back
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Apne account mein sign in karne ke liye details dalein
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              className={`w-full px-3.5 py-2.5 text-sm bg-zinc-950/60 border rounded-lg text-zinc-100 placeholder-zinc-500 outline-none transition-colors ${
                errors.email
                  ? "border-red-500/80 focus:border-red-500"
                  : "border-zinc-800 focus:border-zinc-600"
              }`}
              {...register("email", {
                required: "Email zaroori hai",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Valid email address dalein",
                },
              })}
            />
            {errors.email && (
              <p className="text-xs text-red-400 mt-1.5">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-medium text-zinc-300"
              >
                Password
              </label>
              <a
                href="#forgot-password"
                className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                Forgot password?
              </a>
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className={`w-full px-3.5 py-2.5 pr-14 text-sm bg-zinc-950/60 border rounded-lg text-zinc-100 placeholder-zinc-500 outline-none transition-colors ${
                  errors.password
                    ? "border-red-500/80 focus:border-red-500"
                    : "border-zinc-800 focus:border-zinc-600"
                }`}
                {...register("password", {
                  required: "Password zaroori hai",
                  minLength: {
                    value: 6,
                    message: "Kam se kam 6 characters hone chahiye",
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <p className="text-xs text-red-400 mt-1.5">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-2.5 px-4 bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm rounded-lg transition-colors cursor-pointer"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {/* Footer */}
        <p className="text-xs text-center text-zinc-400 mt-6">
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/register")}
            className="text-zinc-200 hover:underline font-medium cursor-pointer"
          >
            Sign up
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;
