import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  LogOut,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Users,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getEvent,
  getParticipants,
  leaveEvent,
} from "../services/eventService";

import { getErrorMessage } from "../utils/errorHandler";

export default function Dropout() {
  const { eventId } = useParams();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [eventData, participantData] = await Promise.all([
          getEvent(eventId),
          getParticipants(eventId),
        ]);

        setEvent(eventData.event || eventData);

        setParticipants(
          Array.isArray(participantData)
            ? participantData
            : participantData.participants || []
        );

      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [eventId]);

  const isOrganizer =
    event?.organizer_id === user?.userId;

  const canLeave =
    Boolean(event) &&
    !isOrganizer &&
    event.status === "DRAWN" &&
    participants.length >= 3;

  async function handleDropout() {
    if (!confirmed || !canLeave || processing) return;

    try {
      setProcessing(true);
      setError("");

      const data = await leaveEvent(eventId);

      setResult(data.result || data);

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFFBF5] px-6 py-10">

      <div className="max-w-3xl mx-auto">

        <Link
          to={result ? "/dashboard" : `/events/${eventId}`}
          className="inline-flex items-center gap-2 text-green-800 font-medium mb-6"
        >
          <ArrowLeft size={18} />
          {result ? "Back to Dashboard" : "Back to Event"}
        </Link>

        {/* Banner */}

        <section className="bg-[#14532D] text-white rounded-3xl p-8 flex items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl md:text-4xl font-bold">
              Leave Event
            </h1>

            <p className="text-green-100 mt-3">
              Plans change. We'll handle the matching.
            </p>
          </div>

          <LogOut size={60} className="text-yellow-300 shrink-0" />

        </section>

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mt-6"
          >
            {error}
          </div>
        )}

        {loading ? (

          <p className="text-center text-gray-500 py-16">
            Loading event information...
          </p>

        ) : result ? (

          /* Successful Dropout */

          <section className="bg-white border border-green-200 rounded-3xl p-8 mt-8 text-center shadow-sm">

            <CheckCircle2
              size={75}
              className="mx-auto text-green-700 mb-6"
            />

            <h2 className="text-3xl font-bold text-[#14532D]">
              You've successfully left the event
            </h2>

            <p className="text-gray-600 mt-4">
              Our intelligent matching algorithm has repaired
              the remaining Secret Santa assignments.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 mt-8">

              <div className="bg-green-50 rounded-xl p-5">

                <h3 className="text-3xl font-bold text-green-800">
                  {result.preserved_count ?? "—"}
                </h3>

                <p className="text-sm text-gray-600 mt-2">
                  Preserved Assignments
                </p>

              </div>

              <div className="bg-yellow-50 rounded-xl p-5">

                <h3 className="text-3xl font-bold text-yellow-700">
                  {result.changed_count ?? "—"}
                </h3>

                <p className="text-sm text-gray-600 mt-2">
                  Changed Assignments
                </p>

              </div>

              <div className="bg-gray-50 rounded-xl p-5">

                <h3 className="text-3xl font-bold text-[#14532D]">
                  {result.remaining_participants ?? "—"}
                </h3>

                <p className="text-sm text-gray-600 mt-2">
                  Remaining Participants
                </p>

              </div>

            </div>

            <div className="bg-green-50 rounded-xl p-5 mt-6">

              <p className="text-sm text-gray-500">
                Repair Strategy Used
              </p>

              <h3 className="text-lg font-bold text-[#14532D] mt-2">
                {result.strategy === "direct_repair"
                  ? "Direct Repair"
                  : result.strategy === "minimum_cost_matching"
                    ? "Minimum Cost Matching"
                    : "Assignment Repair"}
              </h3>

            </div>

            <Link
              to="/dashboard"
              className="inline-block bg-[#14532D] text-white px-8 py-3 rounded-xl font-semibold mt-8"
            >
              Return to Dashboard
            </Link>

          </section>

        ) : !canLeave ? (

          <section className="bg-white border border-gray-200 rounded-2xl p-8 mt-8 text-center">

            <ShieldCheck
              size={50}
              className="mx-auto text-gray-400 mb-5"
            />

            <h2 className="text-2xl font-bold text-[#14532D]">
              Leaving is unavailable
            </h2>

            <p className="text-gray-500 mt-4">

              {!event
                ? "Unable to retrieve the event."
                : isOrganizer
                  ? "The event organizer cannot leave the event."
                  : event.status !== "DRAWN"
                    ? "Dropout management is available after assignments have been drawn."
                    : "At least two participants must remain in the event."}

            </p>

          </section>

        ) : (

          /* Dropout Confirmation */

          <section className="bg-white border border-gray-200 rounded-2xl p-7 md:p-9 mt-8 shadow-sm">

            <div className="flex items-center gap-3">

              <AlertTriangle
                size={30}
                className="text-red-700"
              />

              <h2 className="text-2xl font-bold text-[#991B1B]">
                Are you sure you want to leave?
              </h2>

            </div>

            <p className="text-gray-600 mt-4">
              You are about to leave{" "}
              <strong>{event.event_name}</strong>.
            </p>

            <div className="bg-gray-50 rounded-xl p-5 mt-6">

              <div className="flex items-center gap-3">

                <Users size={25} className="text-green-800" />

                <div>
                  <p className="font-semibold text-[#14532D]">
                    {participants.length} current participants
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    {participants.length - 1} participants will remain
                  </p>
                </div>

              </div>

            </div>

            <h3 className="text-lg font-bold text-[#14532D] mt-7 mb-4">
              What happens when you leave?
            </h3>

            <div className="space-y-4">

              {[
                "You will no longer participate in this gift exchange.",
                "Your existing assignment will be removed.",
                "Our algorithm will attempt to repair affected assignments.",
                "As many existing assignments as possible will be preserved.",
                "Pairing restrictions will continue to be respected.",
                "You will not be able to rejoin this event after leaving.",
              ].map((text) => (

                <div key={text} className="flex items-start gap-3">

                  <CheckCircle2
                    size={20}
                    className="text-green-700 shrink-0"
                  />

                  <p className="text-sm text-gray-600">
                    {text}
                  </p>

                </div>

              ))}

            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5 mt-7">

              <p className="text-sm text-yellow-800">
                If no valid repaired matching exists,
                the operation will be rejected and you will
                remain a participant.
              </p>

            </div>

            <label className="flex items-start gap-3 mt-7 text-sm text-gray-700">

              <input
                type="checkbox"
                checked={confirmed}
                disabled={processing}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="w-5 h-5 accent-red-800 shrink-0"
              />

              I understand that leaving this event is permanent.

            </label>

            <div className="grid sm:grid-cols-2 gap-4 mt-7">

              <Link
                to={`/events/${eventId}`}
                className="border border-green-800 text-green-800 rounded-xl py-4 text-center font-semibold"
              >
                Cancel
              </Link>

              <button
                onClick={handleDropout}
                disabled={!confirmed || processing}
                className="bg-[#991B1B] text-white rounded-xl py-4 font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >

                {processing ? (
                  <RefreshCw size={20} className="animate-spin" />
                ) : (
                  <LogOut size={20} />
                )}

                {processing ? "Repairing Assignments..." : "Leave Event"}

              </button>

            </div>

          </section>

        )}

      </div>

    </main>
  );
}