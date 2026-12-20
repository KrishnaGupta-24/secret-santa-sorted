import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Gift,
  Users,
  CalendarDays,
  Wallet,
  Copy,
  Check,
  Crown,
  RefreshCw,
  Shuffle,
  ShieldCheck,
  Eye,
  LogOut,
  XCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getEvent,
  getParticipants,
  cancelEvent,
} from "../services/eventService";
import { getErrorMessage } from "../utils/errorHandler";

export default function EventDetails() {
  const { eventId } = useParams();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const [cancelling, setCancelling] = useState(false);

  const isOrganizer = event?.organizer_id === user?.userId;
  const isOpen = event?.status === "OPEN";
  const isCancelled = event?.status === "CANCELLED";

  const loadEvent = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const eventData = await getEvent(eventId);
      const currentEvent = eventData.event || eventData;
      setEvent(currentEvent);
      setParticipants([]);

      if (currentEvent.status !== "CANCELLED") {
        const participantData = await getParticipants(eventId);
        setParticipants(
          Array.isArray(participantData)
            ? participantData
            : participantData.participants || []
        );
      }

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  async function handleCancelEvent() {
    if (!isOrganizer || isCancelled || cancelling) return;

    const confirmed = window.confirm(
      "Cancel this event for everyone? All assignments will become unavailable. This action cannot be undone."
    );
    if (!confirmed) return;

    try {
      setCancelling(true);
      setError("");
      await cancelEvent(eventId);
      setEvent((previous) => ({ ...previous, status: "CANCELLED" }));
      setParticipants([]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  }

  async function copyInviteCode() {
    try {
      await navigator.clipboard.writeText(
        event.invite_code || eventId
      );

      setCopied(true);

      setTimeout(() => setCopied(false), 2000);

    } catch {
      setError("Unable to copy the invite code. Please copy it manually.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center bg-[#FFFBF5]">

        <div className="text-center">
          <RefreshCw
            size={40}
            className="mx-auto animate-spin text-[#991B1B] mb-4"
          />

          <p className="text-gray-600">
            Loading your Secret Santa event...
          </p>
        </div>

      </main>
    );
  }

  if (!event) {
    return (
      <main className="min-h-[70vh] bg-[#FFFBF5] px-6 py-12">

        <div className="max-w-2xl mx-auto text-center">

          <h1 className="text-2xl font-bold text-[#991B1B]">
            Unable to load event
          </h1>

          <p className="text-gray-600 mt-4">
            {error || "Event not found."}
          </p>

          <button
            onClick={loadEvent}
            className="bg-[#14532D] text-white px-6 py-3 rounded-xl mt-6"
          >
            Try Again
          </button>

          <Link
            to="/dashboard"
            className="block mt-5 text-green-800 font-medium"
          >
            Back to Dashboard
          </Link>

        </div>

      </main>
    );
  }

  const actions = [
    {
      title: "My Wishlist",
      description: "Add your favorite gifts and preferences.",
      icon: Gift,
      path: `/events/${eventId}/wishlist`,
      visible: true,
    },
    {
      title: "Pairing Restrictions",
      description: "Manage who should not be paired together.",
      icon: ShieldCheck,
      path: `/events/${eventId}/restrictions`,
      visible: isOrganizer && isOpen,
    },
    {
      title: "Draw Secret Santa",
      description: "Generate secret gift assignments.",
      icon: Shuffle,
      path: `/events/${eventId}/draw`,
      visible: isOrganizer && isOpen,
    },
    {
      title: "My Recipient",
      description: "Discover your assigned gift recipient.",
      icon: Eye,
      path: `/events/${eventId}/assignment`,
      visible: event.status === "DRAWN",
    },
    {
  title: "Leave Event",
  description: "Leave the event with intelligent assignment repair.",
  icon: LogOut,
  path: `/events/${eventId}/dropout`,
  visible:
    !isOrganizer &&
    event.status === "DRAWN" &&
    participants.length >= 3,
    },
  ];

  return (
    <main className="min-h-screen bg-[#FFFBF5]">

      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Back Navigation */}

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-green-800 font-medium mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6"
          >
            {error}
          </div>
        )}

        {/* Event Banner */}

        <section className="relative overflow-hidden bg-[#14532D] text-white rounded-3xl p-8 md:p-12">

          <Gift
            size={200}
            className="absolute -right-8 -bottom-12 text-white/10"
          />

          <div className="relative">

            <div className="flex flex-wrap items-center gap-3 mb-4">

              <span className="bg-white/15 rounded-full px-4 py-1.5 text-sm font-medium">
                {event.status === "OPEN"
                  ? "Open for Participants"
                  : isCancelled
                    ? "Cancelled"
                    : "Assignments Drawn"}
              </span>

              <span className="bg-yellow-300 text-green-950 rounded-full px-4 py-1.5 text-sm font-semibold">
                {isOrganizer ? "Organizer" : "Participant"}
              </span>

            </div>

            <h1 className="text-3xl md:text-5xl font-bold">
              {event.event_name}
            </h1>

            <div className="flex flex-wrap gap-6 mt-7 text-green-100">

              <span className="flex items-center gap-2">
                <Wallet size={20} />
                ₹{Number(event.budget).toLocaleString("en-IN")}
              </span>

              <span className="flex items-center gap-2">
                <CalendarDays size={20} />
                {event.exchange_date}
              </span>

              {!isCancelled && (
                <span className="flex items-center gap-2">
                  <Users size={20} />
                  {participants.length} Participants
                </span>
              )}

            </div>

          </div>

        </section>

        {/* Invite Code */}

        {isOpen && (
          <section className="bg-white border border-gray-200 rounded-2xl p-7 mt-8 shadow-sm">

            <h2 className="text-2xl font-bold text-[#14532D]">
              Invite your friends
            </h2>

            <p className="text-gray-500 mt-2 mb-5">
              Share this unique invite code with your friends
              so they can join the event.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 bg-green-50 border border-green-200 rounded-xl px-5 py-4">

              <span className="text-2xl sm:text-3xl font-bold tracking-widest text-[#14532D]">
                {event.invite_code || eventId}
              </span>

              <button
                onClick={copyInviteCode}
                className="flex items-center gap-2 bg-[#14532D] text-white px-5 py-3 rounded-lg font-medium"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}

                {copied ? "Copied!" : "Copy Code"}
              </button>

            </div>

          </section>
        )}

        {isCancelled && (
          <section role="status" className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-7 mt-8">
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <XCircle size={26} /> Event Cancelled
            </h2>
            <p className="mt-3">This event has been cancelled by the organizer. Gift assignments and other event actions are no longer available.</p>
          </section>
        )}

        {!isCancelled && (
          <>
        {/* Participants */}

        <section className="bg-white border border-gray-200 rounded-2xl p-7 mt-8 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">

            <div>

              <h2 className="text-2xl font-bold text-[#14532D]">
                Participants
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                {participants.length} active members
              </p>

            </div>

            <button
              onClick={loadEvent}
              className="flex items-center gap-2 text-green-800 font-medium"
            >
              <RefreshCw size={18} />
              Refresh
            </button>

          </div>

          <div className="divide-y divide-gray-100">

            {participants.map((participant) => (

              <div
                key={participant.user_id}
                className="flex items-center gap-4 py-4"
              >

                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${
                    participant.role === "ORGANIZER"
                      ? "bg-red-100 text-[#991B1B]"
                      : "bg-green-100 text-[#14532D]"
                  }`}
                >
                  {participant.display_name?.charAt(0).toUpperCase() || "?"}
                </div>

                <div className="flex-1">

                  <h3 className="font-semibold text-gray-800">
                    {participant.display_name}

                    {participant.user_id === user?.userId && (
                      <span className="text-gray-400 text-sm ml-2">
                        (You)
                      </span>
                    )}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {participant.role === "ORGANIZER"
                      ? "Organizer"
                      : "Participant"}
                  </p>

                </div>

                {participant.role === "ORGANIZER" && (
                  <Crown size={22} className="text-yellow-600" />
                )}

              </div>

            ))}

          </div>

          {isOrganizer && isOpen && participants.length < 3 && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl p-4 mt-5 text-sm">
              You need at least 3 participants before drawing Secret Santa assignments.
            </div>
          )}

        </section>

        {/* Event Actions */}

        <section className="mt-10">

          <h2 className="text-3xl font-bold text-[#14532D] mb-6">
            Event Actions
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">

            {actions.filter((action) => action.visible).map((action) => {

              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  to={action.path}
                  className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:border-green-700 transition"
                >

                  <div className="bg-red-50 text-[#991B1B] rounded-xl w-12 h-12 flex items-center justify-center mb-4">
                    <Icon size={25} />
                  </div>

                  <h3 className="text-lg font-bold text-[#14532D]">
                    {action.title}
                  </h3>

                  <p className="text-gray-500 text-sm mt-3">
                    {action.description}
                  </p>

                </Link>
              );
            })}

          </div>

        </section>

        {isOrganizer && (isOpen || event.status === "DRAWN") && (
          <section className="bg-white border border-red-200 rounded-2xl p-7 mt-8">
            <h2 className="text-xl font-bold text-[#991B1B]">Cancel Event</h2>
            <p className="text-gray-600 mt-2 mb-5">
              End this event for all participants. This action cannot be undone.
            </p>
            <button
              type="button"
              onClick={handleCancelEvent}
              disabled={cancelling}
              className="inline-flex items-center gap-2 bg-[#991B1B] text-white px-5 py-3 rounded-xl font-medium disabled:opacity-50"
            >
              <XCircle size={20} />
              {cancelling ? "Cancelling..." : "Cancel Event"}
            </button>
          </section>
        )}
          </>
        )}

      </div>

    </main>
  );
}