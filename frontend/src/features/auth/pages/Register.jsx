import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import useAuth from "../hooks/useAuth";

const Register = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const {handleRegister} = useAuth(); // Yahan apna custom hook useAuth ko integrate kar sakte ho
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    mode:"onChange",
  });

  const onSubmit = async (data) => {
    // Yahan apni register API call integrate kar sakte ho
    // await new Promise((resolve) => setTimeout(resolve, 1000));

    await handleRegister(data); // Yahan handleRegister function ko call kar rahe hain
    // console.log("Register Data:", data);
    reset();
    navigate("/dashboard"); // Successful registration ke baad dashboard page par redirect kar rahe hain
  };

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-zinc-900/70 backdrop-blur-md border border-zinc-800/80 rounded-2xl p-7 shadow-xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Create an account
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Naya account banane ke liye apni details dalein
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          {/* Full Name Field */}
          <div>
            <label
              htmlFor="name"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Full name
            </label>
            <input
              id="name"
              type="text"
              placeholder="Swarup Das"
              className={`w-full px-3.5 py-2.5 text-sm bg-zinc-950/60 border rounded-lg text-zinc-100 placeholder-zinc-500 outline-none transition-colors ${
                errors.name
                  ? "border-red-500/80 focus:border-red-500"
                  : "border-zinc-800 focus:border-zinc-600"
              }`}
              {...register("name", {
                required: "Name is required",
                minLength: {
                  value: 2,
                  message: "Name should be at least 2 characters",
                },
              })}
            />
            {errors.name && (
              <p className="text-xs text-red-400 mt-1.5">
                {errors.name.message}
              </p>
            )}
          </div>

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
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Please enter a valid email address",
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
            <label
              htmlFor="password"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Password
            </label>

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
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password should be at least 6 characters",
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
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        {/* Footer */}
        <p className="text-xs text-center text-zinc-400 mt-6">
          All ready have an account ?{" "}
          <span
            onClick={() => navigate("/")}
            className="text-zinc-200 hover:underline font-medium cursor-pointer"
          >
            Sign in
          </span>
        </p>
      </div>
    </div>
  );
};

export default Register;
