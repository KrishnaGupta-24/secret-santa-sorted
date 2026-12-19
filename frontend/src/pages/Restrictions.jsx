import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Plus,
  Trash2,
  Save,
  Ban,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getEvent,
  getParticipants,
  updateRestrictions,
} from "../services/eventService";

import { getErrorMessage } from "../utils/errorHandler";

const inputStyle =
  "w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-700";

export default function Restrictions() {
  const { eventId } = useParams();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [restrictions, setRestrictions] = useState([]);

  const [giver, setGiver] = useState("");
  const [receiver, setReceiver] = useState("");
  const [mutual, setMutual] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [eventData, participantData] = await Promise.all([
          getEvent(eventId),
          getParticipants(eventId),
        ]);

        const currentEvent = eventData.event || eventData;

        if (!Array.isArray(currentEvent.restrictions)) {
          throw new Error("Unable to retrieve existing restrictions.");
        }

        setEvent(currentEvent);
        setRestrictions(currentEvent.restrictions);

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

  function getParticipantName(userId) {
    return (
      participants.find((p) => p.user_id === userId)
        ?.display_name || "Unknown participant"
    );
  }

  function addRestriction(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!giver || !receiver) {
      setError("Please select both participants.");
      return;
    }

    if (giver === receiver) {
      setError("Participants are already prevented from drawing themselves.");
      return;
    }

    const newRestrictions = [...restrictions];

    function addPair(giverId, receiverId) {
      const exists = newRestrictions.some(
        (rule) =>
          rule.giver_id === giverId &&
          rule.receiver_id === receiverId
      );

      if (!exists) {
        newRestrictions.push({
          giver_id: giverId,
          receiver_id: receiverId,
        });
      }
    }

    addPair(giver, receiver);

    if (mutual) {
      addPair(receiver, giver);
    }

    setRestrictions(newRestrictions);
    setGiver("");
    setReceiver("");
  }

  function removeRestriction(index) {
    setRestrictions(
      restrictions.filter((_, i) => i !== index)
    );

    setMessage("");
  }

  async function saveRestrictions() {
    setError("");
    setMessage("");

    try {
      setSaving(true);

      await updateRestrictions(eventId, restrictions);

      setMessage("Pairing restrictions saved successfully!");

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const isOrganizer = event?.organizer_id === user?.userId;
  const canEdit = isOrganizer && event?.status === "OPEN";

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

        <section className="bg-[#14532D] text-white rounded-3xl p-8 flex items-center justify-between gap-4">

          <div>

            <h1 className="text-3xl md:text-4xl font-bold">
              Pairing Restrictions
            </h1>

            <p className="text-green-100 mt-3">
              Customize your Secret Santa matching rules.
            </p>

          </div>

          <ShieldCheck size={65} className="text-yellow-300 shrink-0" />

        </section>

        {error && (
          <div role="alert" className="bg-red-50 text-red-700 rounded-xl p-4 mt-6">
            {error}
          </div>
        )}

        {message && (
          <div role="status" className="bg-green-50 text-green-700 rounded-xl p-4 mt-6">
            {message}
          </div>
        )}

        {loading ? (

          <p className="text-center text-gray-500 py-16">
            Loading restrictions...
          </p>

        ) : !canEdit ? (

          <div className="bg-white border border-gray-200 rounded-xl p-8 mt-8 text-center">

            <ShieldCheck size={45} className="mx-auto text-gray-400 mb-4" />

            <h2 className="text-xl font-bold text-[#14532D]">
              Restrictions unavailable
            </h2>

            <p className="text-gray-500 mt-3">
              Only the organizer can modify restrictions before the draw.
            </p>

          </div>

        ) : (

          <fieldset disabled={saving} className="disabled:opacity-60">

            {/* Add Restriction */}

            <section className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 mt-8 shadow-sm">

              <h2 className="text-2xl font-bold text-[#14532D]">
                Add a restriction
              </h2>

              <p className="text-gray-500 mt-2 mb-6">
                Select a gift giver and a recipient they should not draw.
              </p>

              <form onSubmit={addRestriction} className="space-y-6">

                <div className="grid sm:grid-cols-2 gap-5">

                  <div>

                    <label htmlFor="giver" className="block text-sm font-semibold mb-2">
                      Gift Giver
                    </label>

                    <select
                      id="giver"
                      value={giver}
                      onChange={(e) => {
                        setGiver(e.target.value);
                        setReceiver("");
                      }}
                      required
                      className={inputStyle}
                    >

                      <option value="">Select participant</option>

                      {participants.map((participant) => (

                        <option
                          key={participant.user_id}
                          value={participant.user_id}
                        >
                          {participant.display_name}
                        </option>

                      ))}

                    </select>

                  </div>

                  <div>

                    <label htmlFor="receiver" className="block text-sm font-semibold mb-2">
                      Restricted Recipient
                    </label>

                    <select
                      id="receiver"
                      value={receiver}
                      onChange={(e) => setReceiver(e.target.value)}
                      required
                      className={inputStyle}
                    >

                      <option value="">Select participant</option>

                      {participants
                        .filter((p) => p.user_id !== giver)
                        .map((participant) => (

                          <option
                            key={participant.user_id}
                            value={participant.user_id}
                          >
                            {participant.display_name}
                          </option>

                        ))}

                    </select>

                  </div>

                </div>

                <label className="flex items-center gap-3 text-gray-700 text-sm">

                  <input
                    type="checkbox"
                    checked={mutual}
                    onChange={(e) => setMutual(e.target.checked)}
                    className="w-5 h-5 accent-green-800"
                  />

                  Apply restriction in both directions

                </label>

                <button
                  type="submit"
                  className="bg-[#14532D] text-white rounded-xl px-6 py-3 flex items-center gap-2 font-semibold"
                >
                  <Plus size={19} />
                  Add Restriction
                </button>

              </form>

            </section>

            {/* Current Restrictions */}

            <section className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 mt-6 shadow-sm">

              <h2 className="text-2xl font-bold text-[#14532D]">
                Current Restrictions
              </h2>

              <p className="text-gray-500 text-sm mt-2 mb-6">
                {restrictions.length} directional restrictions configured
              </p>

              <div className="space-y-3">

                {restrictions.length === 0 && (
                  <div className="border border-dashed border-gray-300 rounded-xl py-10 text-center text-gray-500">
                    No pairing restrictions added.
                  </div>
                )}

                {restrictions.map((rule, index) => (

                  <div
                    key={`${rule.giver_id}-${rule.receiver_id}`}
                    className="flex flex-wrap items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-4"
                  >

                    <span className="font-semibold text-gray-700">
                      {getParticipantName(rule.giver_id)}
                    </span>

                    <ArrowRight size={18} className="text-red-700" />

                    <Ban size={20} className="text-red-700" />

                    <span className="flex-1 font-semibold text-gray-700">
                      {getParticipantName(rule.receiver_id)}
                    </span>

                    <button
                      onClick={() => removeRestriction(index)}
                      aria-label="Remove restriction"
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={19} />
                    </button>

                  </div>

                ))}

              </div>

              <button
                onClick={saveRestrictions}
                className="w-full bg-[#991B1B] text-white rounded-xl py-4 font-semibold mt-7 flex items-center justify-center gap-2"
              >
                <Save size={19} />

                {saving ? "Saving..." : "Save Restrictions"}
              </button>

            </section>

            {/* Warning */}

            <div className="flex items-center gap-4 bg-yellow-50 border border-yellow-200 rounded-xl p-5 mt-6">

              <AlertTriangle size={28} className="text-yellow-700 shrink-0" />

              <p className="text-sm text-yellow-800">
                Too many restrictions may make a valid Secret Santa
                assignment impossible. Our matching algorithm will
                check whether a valid assignment exists during the draw.
              </p>

            </div>

          </fieldset>

        )}

      </div>

    </main>
  );
}