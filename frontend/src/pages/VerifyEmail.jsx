import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MailCheck } from "lucide-react";

import AuthLayout from "../layouts/AuthLayout";
import { verifyEmail, resendCode } from "../services/authService";
import { getErrorMessage } from "../utils/errorHandler";

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setLoading(true);

      const result = await verifyEmail(
        email.trim().toLowerCase(),
        code.trim()
      );

      if (result.isSignUpComplete) {
        navigate("/login", {
          state: {
            message: "Email verified successfully. You can now log in.",
          },
        });
      } else {
        setError("Verification is not yet complete.");
      }

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setResending(true);
      await resendCode(email.trim().toLowerCase());
      setMessage("A new verification code has been sent.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="One last step before the Christmas magic begins."
    >

      <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6 text-center">

        <MailCheck size={42} className="mx-auto text-green-700 mb-3" />

        <p className="text-sm text-green-800">
          Enter the verification code sent to your email address.
        </p>

      </div>

      {error && (
        <div role="alert" className="bg-red-50 text-red-700 rounded-lg p-3 mb-4 text-sm">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="bg-green-50 text-green-700 rounded-lg p-3 mb-4 text-sm">
          {message}
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-5">

        <div>
          <label htmlFor="verify-email" className="block text-sm font-semibold mb-2">
            Email address
          </label>

          <input
            id="verify-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3"
          />
        </div>

        <div>
          <label htmlFor="verification-code" className="block text-sm font-semibold mb-2">
            Verification code
          </label>

          <input
            id="verification-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            maxLength={6}
            pattern="[0-9]{6}"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-4 text-center text-2xl tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-green-700"
          />
        </div>

        <button
          type="submit"
          disabled={loading || code.length !== 6}
          className="w-full bg-[#991B1B] text-white rounded-xl py-3.5 font-semibold disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Verify Email"}
        </button>

      </form>

      <div className="text-center mt-6 space-y-4">

        <p className="text-sm text-gray-600">
          Didn't receive the code?{" "}
          <button
            onClick={handleResend}
            disabled={resending}
            className="text-[#991B1B] font-semibold disabled:opacity-60"
          >
            {resending ? "Sending..." : "Resend Code"}
          </button>
        </p>

        <Link to="/login" className="text-sm text-green-800 font-medium">
          Back to Login
        </Link>

      </div>

    </AuthLayout>
  );
}