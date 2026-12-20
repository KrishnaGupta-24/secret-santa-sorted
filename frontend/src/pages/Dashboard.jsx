import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Gift,
  PlusCircle,
  Users,
  CalendarDays,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getUserEvents } from "../services/eventService";
import { getErrorMessage } from "../utils/errorHandler";

export default function Dashboard() {
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const email = user?.signInDetails?.loginId || "";
  const name = email.split("@")[0] || "Santa";

  async function loadEvents() {
    try {
      setLoading(true);
      setError("");

      const data = await getUserEvents();
      setEvents(data.events || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  return (
    <main className="min-h-screen bg-[#FFFBF5]">

      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Welcome Banner */}

        <section className="relative overflow-hidden bg-[#14532D] text-white rounded-3xl p-8 md:p-12">

          <Gift
            size={180}
            className="absolute -right-5 -bottom-10 text-white/10"
          />

          <div className="relative">
            <p className="text-green-200 font-medium mb-2">
              YOUR CHRISTMAS DASHBOARD
            </p>

            <h1 className="text-3xl md:text-5xl font-bold capitalize">
              Welcome back, {name}!
            </h1>

            <p className="text-green-100 mt-4">
              Let's make this Christmas unforgettable.
            </p>
          </div>

        </section>

        {/* Quick Actions */}

        <section className="grid md:grid-cols-2 gap-6 mt-8">

          <div className="bg-white border border-gray-200 rounded-2xl p-7 shadow-sm">

            <div className="bg-red-50 text-[#991B1B] rounded-xl w-14 h-14 flex items-center justify-center mb-5">
              <PlusCircle size={30} />
            </div>

            <h2 className="text-2xl font-bold text-[#14532D]">
              Create Event
            </h2>

            <p className="text-gray-500 mt-3 mb-6">
              Organize your own Secret Santa exchange and invite
              your favorite people.
            </p>

            <Link
              to="/events/create"
              className="inline-flex items-center gap-2 bg-[#991B1B] text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-900 transition"
            >
              Create Event
              <ArrowRight size={18} />
            </Link>

          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-7 shadow-sm">

            <div className="bg-green-50 text-[#14532D] rounded-xl w-14 h-14 flex items-center justify-center mb-5">
              <Users size={30} />
            </div>

            <h2 className="text-2xl font-bold text-[#14532D]">
              Join Event
            </h2>

            <p className="text-gray-500 mt-3 mb-6">
              Have an invite code? Join an existing Secret Santa
              celebration.
            </p>

            <Link
              to="/events/join"
              className="inline-flex items-center gap-2 bg-[#14532D] text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-900 transition"
            >
              Join Event
              <ArrowRight size={18} />
            </Link>

          </div>

        </section>

        {/* My Events */}

        <section className="mt-12">

          <div className="flex justify-between items-center mb-6">

            <h2 className="text-3xl font-bold text-[#14532D]">
              My Events
            </h2>

            <button
              onClick={loadEvents}
              disabled={loading}
              className="flex items-center gap-2 text-green-800 font-medium disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

          </div>

          {loading ? (

            <div className="text-center py-16 text-gray-500">
              Loading your events...
            </div>

          ) : error ? (

            <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700">
              {error}
            </div>

          ) : events.length === 0 ? (

            <div className="bg-white border border-dashed border-gray-300 rounded-2xl py-16 px-6 text-center">

              <Gift size={56} className="mx-auto text-gray-300 mb-5" />

              <h3 className="text-xl font-bold text-[#14532D]">
                No events yet
              </h3>

              <p className="text-gray-500 mt-3">
                Create or join your first Secret Santa event.
              </p>

            </div>

          ) : (

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

              {events.map((event) => (

                <Link
                  key={event.event_id}
                  to={`/events/${event.event_id}`}
                  className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:border-green-700 transition"
                >

                  <div className="flex justify-between items-start mb-5">

                    <div className="bg-green-50 rounded-xl p-3 text-[#14532D]">
                      <Gift size={28} />
                    </div>

                    <span
  className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
    event.status === "CANCELLED"
      ? "bg-red-100 text-red-800"
      : event.status === "DRAWN"
      ? "bg-blue-100 text-blue-800"
      : event.status === "OPEN"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-800"
  }`}
>
  {event.status}
</span>

                  </div>

                  <h3 className="text-xl font-bold text-[#14532D]">
                    {event.event_name}
                  </h3>

                  <p className="text-gray-500 text-sm mt-2">
                    {event.role === "ORGANIZER"
                      ? "Organizer"
                      : "Participant"}
                  </p>

                  <div className="mt-5 space-y-3 text-gray-600 text-sm">

                    <p>
                      Budget: ₹{Number(event.budget).toLocaleString("en-IN")}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {event.exchange_date}
                    </p>

                  </div>

                  <div className="border-t border-gray-100 mt-5 pt-4 flex justify-between items-center text-[#991B1B] font-semibold">
                    {event.status === "CANCELLED"
  ? "View Cancelled Event"
  : "View Event"}

<ArrowRight size={18} />
                  </div>

                </Link>

              ))}

            </div>

          )}

        </section>

      </div>
    </main>
  );
}