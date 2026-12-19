import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

import AuthLayout from "../layouts/AuthLayout";
import { registerUser } from "../services/authService";
import { getErrorMessage } from "../utils/errorHandler";

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      const result = await registerUser(normalizedEmail, password);

      if (result.isSignUpComplete) {
        navigate("/login");
      } else if (result.nextStep.signUpStep === "CONFIRM_SIGN_UP") {
        navigate("/verify-email", {
          state: { email: normalizedEmail },
        });
      } else {
        setError("Additional registration steps are required.");
      }

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join the celebration and start spreading joy."
    >

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-5 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-5">

        <div>
          <label htmlFor="register-email" className="block text-sm font-semibold mb-2">
            Email address
          </label>

          <div className="relative">
            <Mail size={18} className="absolute left-3 top-3.5 text-gray-400" />

            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-700"
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-password" className="block text-sm font-semibold mb-2">
            Password
          </label>

          <div className="relative">
            <Lock size={18} className="absolute left-3 top-3.5 text-gray-400" />

            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              required
              minLength={8}
              className="w-full border border-gray-300 rounded-lg pl-10 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-green-700"
            />

            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3.5 text-gray-500"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-2">
            Use at least 8 characters with uppercase, lowercase,
            numbers and special characters.
          </p>
        </div>

        <div>
          <label htmlFor="confirm-password" className="block text-sm font-semibold mb-2">
            Confirm password
          </label>

          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-700"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#991B1B] text-white rounded-xl py-3.5 font-semibold flex justify-center items-center gap-2 hover:bg-red-900 transition disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
          {!loading && <ArrowRight size={19} />}
        </button>

      </form>

      <p className="text-center text-sm text-gray-600 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-[#991B1B] font-semibold">
          Login
        </Link>
      </p>

    </AuthLayout>
  );
}