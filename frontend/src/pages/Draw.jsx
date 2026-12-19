import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Shuffle,
  Users,
  ShieldCheck,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  Gift,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getEvent,
  getParticipants,
  drawSecretSanta,
} from "../services/eventService";

import { getErrorMessage } from "../utils/errorHandler";

export default function Draw() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [drawing, setDrawing] = useState(false);
  const [success, setSuccess] = useState(false);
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

  const isOrganizer = event?.organizer_id === user?.userId;

  const canDraw =
    isOrganizer &&
    event?.status === "OPEN" &&
    participants.length >= 3 &&
    participants.length <= 99;

  async function handleDraw() {
    if (!confirmed || !canDraw || drawing) return;

    try {
      setDrawing(true);
      setError("");

      await drawSecretSanta(eventId);

      setSuccess(true);

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDrawing(false);
    }
  }

  const rules = [
    "No participant will draw themselves.",
    "All pairing restrictions will be respected.",
    "Every participant receives exactly one recipient.",
    "Every participant receives a gift from one giver.",
    "Assignments remain private.",
  ];

  return (
    <main className="min-h-screen bg-[#FFFBF5] px-6 py-10">

      <div className="max-w-4xl mx-auto">

        <Link
          to={`/events/${eventId}`}
          className="inline-flex items-center gap-2 text-green-800 font-medium mb-6"
        >
          <ArrowLeft size={18} />
          Back to Event
        </Link>

        {/* Banner */}

        <section className="bg-[#14532D] text-white rounded-3xl p-10 text-center">

          <Shuffle size={65} className="mx-auto text-yellow-300 mb-5" />

          <h1 className="text-3xl md:text-4xl font-bold">
            Draw Secret Santa
          </h1>

          <p className="text-green-100 mt-3">
            Let the Christmas magic begin!
          </p>

        </section>

        {error && (
          <div role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mt-6">
            {error}
          </div>
        )}

        {loading ? (

          <p className="text-center text-gray-500 py-16">
            Loading event information...
          </p>

        ) : success ? (

          <section className="bg-white rounded-3xl border border-green-200 p-10 mt-8 text-center shadow-sm">

            <div className="bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={60} className="text-green-700" />
            </div>

            <h2 className="text-3xl font-bold text-[#14532D]">
              Assignments Generated!
            </h2>

            <p className="text-gray-600 mt-4">
              Your Secret Santa draw is complete.
              Every participant can now privately reveal their recipient.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mt-8">

              <button
                onClick={() => navigate(`/events/${eventId}`)}
                className="border border-green-800 text-green-800 px-6 py-3 rounded-xl font-semibold"
              >
                Back to Event
              </button>

              <Link
                to={`/events/${eventId}/assignment`}
                className="bg-[#991B1B] text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2"
              >
                <Gift size={20} />
                Reveal My Recipient
              </Link>

            </div>

          </section>

        ) : !event || !isOrganizer || event.status !== "OPEN" ? (

          <div className="bg-white rounded-2xl border border-gray-200 p-8 mt-8 text-center">

            <ShieldCheck size={45} className="mx-auto text-gray-400 mb-4" />

            <h2 className="text-xl font-bold text-[#14532D]">
              Draw unavailable
            </h2>

            <p className="text-gray-500 mt-3">
              Only the organizer can draw assignments while the event is open.
            </p>

          </div>

        ) : (

          <>

            {/* Event Statistics */}

            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">

              {[
                {
                  icon: Users,
                  value: participants.length,
                  label: "Participants",
                },
                {
                  icon: ShieldCheck,
                  value: event.restrictions?.length || 0,
                  label: "Restrictions",
                },
                {
                  icon: Wallet,
                  value: `₹${Number(event.budget).toLocaleString("en-IN")}`,
                  label: "Gift Budget",
                },
              ].map((stat) => {

                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="bg-white border border-gray-200 rounded-2xl p-6 text-center"
                  >

                    <Icon size={28} className="mx-auto text-[#991B1B] mb-3" />

                    <h2 className="text-3xl font-bold text-[#14532D]">
                      {stat.value}
                    </h2>

                    <p className="text-gray-500 text-sm mt-2">
                      {stat.label}
                    </p>

                  </div>
                );
              })}

            </section>

            {/* Draw Confirmation */}

            <section className="bg-white rounded-2xl border border-gray-200 p-7 md:p-9 mt-8 shadow-sm">

              <h2 className="text-2xl font-bold text-[#14532D]">
                Ready to draw?
              </h2>

              <p className="text-gray-500 mt-3 mb-6">
                Our matching algorithm will generate valid Secret Santa
                assignments based on your participants and restrictions.
              </p>

              <div className="space-y-4">

                {rules.map((rule) => (

                  <div key={rule} className="flex items-center gap-3">

                    <CheckCircle2
                      size={21}
                      className="text-green-700 shrink-0"
                    />

                    <p className="text-gray-700 text-sm">
                      {rule}
                    </p>

                  </div>

                ))}

              </div>

              {!canDraw && (

                <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-6 text-yellow-800">

                  <AlertTriangle size={25} className="shrink-0" />

                  <p className="text-sm">
                    The event must have between 3 and 99 active
                    participants before generating assignments.
                  </p>

                </div>

              )}

              <div className="border-t border-gray-200 mt-7 pt-6">

                <label className="flex items-start gap-3 text-gray-700 text-sm">

                  <input
                    type="checkbox"
                    checked={confirmed}
                    disabled={drawing}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="w-5 h-5 accent-green-800 shrink-0"
                  />

                  I understand that generating assignments will close
                  event registration and prevent further changes
                  to pairing restrictions.

                </label>

                <button
                  onClick={handleDraw}
                  disabled={!confirmed || !canDraw || drawing}
                  className="w-full bg-[#991B1B] text-white rounded-xl py-4 mt-7 font-semibold flex items-center justify-center gap-3 hover:bg-red-900 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >

                  <Shuffle
                    size={22}
                    className={drawing ? "animate-pulse" : ""}
                  />

                  {drawing
                    ? "Generating Assignments..."
                    : "Generate Secret Santa Assignments"}

                </button>

              </div>

            </section>

          </>

        )}

      </div>

    </main>
  );
}