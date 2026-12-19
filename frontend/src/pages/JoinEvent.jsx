import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Users } from "lucide-react";

import { joinEvent } from "../services/eventService";
import { getErrorMessage } from "../utils/errorHandler";

export default function JoinEvent() {
  const navigate = useNavigate();

  const [inviteCode, setInviteCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleJoin(e) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      await joinEvent(
        inviteCode.trim().toUpperCase(),
        displayName.trim()
      );

      navigate("/dashboard");

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[80vh] bg-[#FFFBF5] px-6 py-12">

      <div className="max-w-xl mx-auto">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-green-800 font-medium mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-7 md:p-10">

          <div className="bg-green-50 text-[#14532D] rounded-xl w-14 h-14 flex items-center justify-center mb-5">
            <Users size={30} />
          </div>

          <h1 className="text-3xl font-bold text-[#14532D]">
            Join a Secret Santa Event
          </h1>

          <p className="text-gray-500 mt-3 mb-8">
            Enter the invite code shared by your event organizer.
          </p>

          {error && (
            <div role="alert" className="bg-red-50 text-red-700 rounded-xl p-4 mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleJoin} className="space-y-6">

            <div>
              <label htmlFor="invite-code" className="block text-sm font-semibold mb-2">
                Invite Code
              </label>

              <input
                id="invite-code"
                value={inviteCode}
                onChange={(e) =>
                  setInviteCode(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                  )
                }
                placeholder="AB12CD34"
                maxLength={8}
                minLength={8}
                pattern="[A-Z0-9]{8}"
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-4 text-center text-2xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-green-700"
              />

              <p className="text-xs text-gray-500 mt-2">
                Enter the 8-character invite code.
              </p>
            </div>

            <div>
              <label htmlFor="join-name" className="block text-sm font-semibold mb-2">
                Your Display Name
              </label>

              <input
                id="join-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your name"
                required
                maxLength={80}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-700"
              />
            </div>

            <button
              type="submit"
              disabled={loading || inviteCode.length !== 8}
              className="w-full bg-[#14532D] text-white rounded-xl py-4 font-semibold hover:bg-green-900 transition disabled:opacity-60"
            >
              {loading ? "Joining Event..." : "Join Secret Santa"}
            </button>

          </form>

        </div>

      </div>

    </main>
  );
}