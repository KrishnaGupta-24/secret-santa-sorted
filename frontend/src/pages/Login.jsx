import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

import AuthLayout from "../layouts/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/errorHandler";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const successMessage = location.state?.message;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      const result = await login(normalizedEmail, password);

      if (result.isSignedIn) {
        const destination =
          location.state?.from?.pathname || "/dashboard";

        navigate(destination, { replace: true });

      } else if (result.nextStep.signInStep === "CONFIRM_SIGN_UP") {
        navigate("/verify-email", {
          state: { email: normalizedEmail },
        });

      } else {
        setError("Additional authentication steps are required.");
      }

    } catch (err) {

      if (err.name === "UserNotConfirmedException") {
        navigate("/verify-email", {
          state: { email: email.trim().toLowerCase() },
        });
      } else {
        setError(getErrorMessage(err));
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back!"
      subtitle="Log in and continue your Christmas celebration."
    >

      {successMessage && !error && (
        <div role="status" className="bg-green-50 text-green-700 rounded-lg p-3 mb-5 text-sm">
          {successMessage}
        </div>
      )}

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-5 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">

        <div>
          <label htmlFor="login-email" className="block text-sm font-semibold mb-2">
            Email address
          </label>

          <div className="relative">
            <Mail size={18} className="absolute left-3 top-3.5 text-gray-400" />

            <input
              id="login-email"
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
          <label htmlFor="login-password" className="block text-sm font-semibold mb-2">
            Password
          </label>

          <div className="relative">
            <Lock size={18} className="absolute left-3 top-3.5 text-gray-400" />

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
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
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#991B1B] text-white rounded-xl py-3.5 font-semibold flex justify-center items-center gap-2 hover:bg-red-900 transition disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
          {!loading && <ArrowRight size={19} />}
        </button>

      </form>

      <p className="text-center text-sm text-gray-600 mt-6">
        Don't have an account?{" "}
        <Link to="/register" className="text-[#991B1B] font-semibold">
          Register
        </Link>
      </p>

    </AuthLayout>
  );
}