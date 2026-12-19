import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Gift,
  Eye,
  EyeOff,
  ShieldCheck,
  Wallet,
  CalendarDays,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import { getAssignment } from "../services/eventService";
import { getErrorMessage } from "../utils/errorHandler";

export default function Assignment() {
  const { eventId } = useParams();

  const [assignment, setAssignment] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function revealRecipient() {
    try {
      setLoading(true);
      setError("");
      setAssignment(null);
      setRevealed(false);

      const data = await getAssignment(eventId);

      const result = data.assignment || data;

      if (!result.receiver_name) {
        throw new Error("Unable to retrieve your assigned recipient.");
      }

      setAssignment(result);
      setRevealed(true);

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function hideRecipient() {
    setRevealed(false);
    setAssignment(null);
  }

  return (
    <main className="min-h-screen bg-[#FFFBF5] px-6 py-10">

      <div className="max-w-3xl mx-auto">

        <Link
          to={`/events/${eventId}`}
          className="inline-flex items-center gap-2 text-green-800 font-medium mb-6"
        >
          <ArrowLeft size={18} />
          Back to Event
        </Link>

        {/* Banner */}

        <section className="bg-[#14532D] text-white rounded-3xl p-8 text-center">

          <Sparkles size={40} className="mx-auto text-yellow-300 mb-4" />

          <h1 className="text-3xl md:text-4xl font-bold">
            Your Secret Santa Assignment
          </h1>

          <p className="text-green-100 mt-3">
            A little mystery. A lot of happiness.
          </p>

        </section>

        {error && (
          <div role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mt-6">
            {error}
          </div>
        )}

        {!revealed ? (

          /* Hidden Recipient */

          <section className="relative overflow-hidden bg-white rounded-3xl border border-gray-200 p-8 md:p-12 mt-8 text-center shadow-sm">

            <Sparkles
              size={45}
              className="absolute top-8 left-8 text-yellow-400"
            />

            <Sparkles
              size={35}
              className="absolute top-16 right-10 text-yellow-300"
            />

            <div className="w-44 h-44 mx-auto rounded-full bg-red-50 flex items-center justify-center mb-8">

              <Gift
                size={110}
                strokeWidth={1.4}
                className="text-[#991B1B] animate-bounce"
              />

            </div>

            <h2 className="text-3xl font-bold text-[#14532D]">
              Your mystery recipient awaits!
            </h2>

            <p className="text-gray-500 mt-4">
              Make sure nobody is looking at your screen.
              This assignment is meant only for you.
            </p>

            <button
              onClick={revealRecipient}
              disabled={loading}
              className="bg-[#991B1B] text-white rounded-xl px-8 py-4 mt-8 font-semibold inline-flex items-center justify-center gap-3 hover:bg-red-900 transition disabled:opacity-60"
            >

              {loading ? (
                <RefreshCw size={22} className="animate-spin" />
              ) : (
                <Eye size={22} />
              )}

              {loading ? "Revealing..." : "Reveal My Recipient"}

            </button>

          </section>

        ) : assignment && (

          /* Revealed Recipient */

          <section className="bg-white rounded-3xl border border-green-200 p-7 md:p-10 mt-8 shadow-sm">

            <div className="text-center">

              <p className="text-[#991B1B] text-sm font-bold tracking-widest">
                YOU ARE SECRET SANTA FOR
              </p>

              <div className="w-28 h-28 bg-green-100 rounded-full mx-auto mt-6 flex items-center justify-center">

                <span className="text-5xl font-bold text-[#14532D]">
                  {assignment.receiver_name
                    ?.charAt(0)
                    .toUpperCase() || "?"}
                </span>

              </div>

              <h2 className="text-4xl font-bold text-[#14532D] mt-6">
                {assignment.receiver_name}
              </h2>

              <p className="text-gray-500 mt-3">
                Time to find the perfect Christmas gift!
              </p>

            </div>

            {/* Budget and Date */}

            <div className="grid sm:grid-cols-2 gap-4 mt-8">

              <div className="bg-green-50 rounded-xl p-5 text-center">

                <Wallet size={26} className="mx-auto text-green-800 mb-3" />

                <p className="text-gray-500 text-sm">
                  Gift Budget
                </p>

                <h3 className="text-2xl font-bold text-[#14532D] mt-2">
                  ₹{Number(assignment.budget).toLocaleString("en-IN")}
                </h3>

              </div>

              <div className="bg-green-50 rounded-xl p-5 text-center">

                <CalendarDays size={26} className="mx-auto text-green-800 mb-3" />

                <p className="text-gray-500 text-sm">
                  Exchange Date
                </p>

                <h3 className="text-xl font-bold text-[#14532D] mt-2">
                  {assignment.exchange_date}
                </h3>

              </div>

            </div>

            {/* Recipient Wishlist */}

            <div className="mt-9">

              <h3 className="text-2xl font-bold text-[#14532D]">
                {assignment.receiver_name}'s Wishlist
              </h3>

              <p className="text-gray-500 text-sm mt-2 mb-5">
                Here are some gift preferences to help you.
              </p>

              {assignment.wishlist?.length > 0 ? (

                <div className="space-y-3">

                  {assignment.wishlist.map((item, index) => (

                    <div
                      key={index}
                      className="flex items-center gap-4 bg-gray-50 rounded-xl p-4"
                    >

                      <Gift size={22} className="text-[#991B1B] shrink-0" />

                      <span className="text-gray-700 break-all">
                        {item}
                      </span>

                    </div>

                  ))}

                </div>

              ) : (

                <div className="border border-dashed border-gray-300 rounded-xl p-8 text-center text-gray-500">
                  Your recipient hasn't added any gift preferences yet.
                </div>

              )}

            </div>

            {/* Hide and Refresh */}

            <div className="grid sm:grid-cols-2 gap-4 mt-8">

              <button
                onClick={hideRecipient}
                disabled={loading}
                className="border border-green-800 text-green-800 rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2"
              >
                <EyeOff size={20} />
                Hide Recipient
              </button>

              <button
                onClick={revealRecipient}
                disabled={loading}
                className="bg-[#14532D] text-white rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2"
              >
                <RefreshCw size={20} />
                Refresh Assignment
              </button>

            </div>

          </section>

        )}

        {/* Privacy Notice */}

        <div className="flex items-center gap-4 bg-green-50 border border-green-200 rounded-xl p-5 mt-6">

          <ShieldCheck size={30} className="text-green-800 shrink-0" />

          <p className="text-sm text-green-800">
            Your assignment is private. Please keep your recipient
            a secret until the gift exchange.
            Refresh your assignment before purchasing a gift in case
            a participant has dropped out.
          </p>

        </div>

      </div>

    </main>
  );
}