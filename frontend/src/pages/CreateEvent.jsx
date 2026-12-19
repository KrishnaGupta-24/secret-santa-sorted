import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Gift } from "lucide-react";

import { createEvent } from "../services/eventService";
import { getErrorMessage } from "../utils/errorHandler";

const inputStyle =
  "w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-700";

export default function CreateEvent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    event_name: "",
    display_name: "",
    budget: "",
    exchange_date: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      await createEvent({
        ...form,
        event_name: form.event_name.trim(),
        display_name: form.display_name.trim(),
        budget: Number(form.budget),
      });

      navigate("/dashboard");

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[80vh] bg-[#FFFBF5] px-6 py-12">

      <div className="max-w-2xl mx-auto">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-green-800 font-medium mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-7 md:p-10">

          <div className="bg-red-50 text-[#991B1B] rounded-xl w-14 h-14 flex items-center justify-center mb-5">
            <Gift size={30} />
          </div>

          <h1 className="text-3xl font-bold text-[#14532D]">
            Create a Secret Santa Event
          </h1>

          <p className="text-gray-500 mt-3 mb-8">
            Set up your celebration and bring everyone together.
          </p>

          {error && (
            <div role="alert" className="bg-red-50 text-red-700 p-4 rounded-xl mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label htmlFor="event-name" className="block font-semibold text-sm mb-2">
                Event Name
              </label>

              <input
                id="event-name"
                name="event_name"
                value={form.event_name}
                onChange={handleChange}
                placeholder="Christmas with Friends"
                required
                maxLength={100}
                className={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="display-name" className="block font-semibold text-sm mb-2">
                Your Display Name
              </label>

              <input
                id="display-name"
                name="display_name"
                value={form.display_name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
                maxLength={80}
                className={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="budget" className="block font-semibold text-sm mb-2">
                Gift Budget (₹)
              </label>

              <input
                id="budget"
                type="number"
                name="budget"
                value={form.budget}
                onChange={handleChange}
                placeholder="1000"
                min="1"
                step="0.01"
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="exchange-date" className="block font-semibold text-sm mb-2">
                Gift Exchange Date
              </label>

              <input
                id="exchange-date"
                type="date"
                name="exchange_date"
                value={form.exchange_date}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#991B1B] text-white rounded-xl py-4 font-semibold hover:bg-red-900 transition disabled:opacity-60"
            >
              {loading ? "Creating Event..." : "Create Secret Santa Event"}
            </button>

          </form>

        </div>

      </div>

    </main>
  );
}