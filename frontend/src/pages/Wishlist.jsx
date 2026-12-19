import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Gift,
  Plus,
  Trash2,
  Pencil,
  Save,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import {
  getWishlist,
  updateWishlist,
} from "../services/eventService";

import { getErrorMessage } from "../utils/errorHandler";

export default function Wishlist() {
  const { eventId } = useParams();

  const [wishlist, setWishlist] = useState([]);
  const [item, setItem] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadWishlist() {
      try {
        setLoading(true);
        setError("");

        const data = await getWishlist(eventId);

        setWishlist(
          Array.isArray(data) ? data : data.wishlist || []
        );

      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    loadWishlist();
  }, [eventId]);

  function addItem(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    const value = item.trim();

    if (!value) {
      setError("Please enter a gift preference.");
      return;
    }

    if (value.length > 200) {
      setError("Each preference must be under 200 characters.");
      return;
    }

    if (
      wishlist.some(
        (gift, index) =>
          gift.toLowerCase() === value.toLowerCase() &&
          index !== editingIndex
      )
    ) {
      setError("This preference already exists.");
      return;
    }

    if (editingIndex !== null) {
      setWishlist(
        wishlist.map((gift, index) =>
          index === editingIndex ? value : gift
        )
      );

      setEditingIndex(null);

    } else {
      if (wishlist.length >= 10) {
        setError("You can add a maximum of 10 preferences.");
        return;
      }

      setWishlist([...wishlist, value]);
    }

    setItem("");
  }

  function editItem(index) {
    setItem(wishlist[index]);
    setEditingIndex(index);
    setMessage("");
  }

  function removeItem(index) {
    setWishlist(wishlist.filter((_, i) => i !== index));
    setEditingIndex(null);
    setItem("");
    setMessage("");
  }

  async function saveWishlist() {
    setError("");
    setMessage("");

    try {
      setSaving(true);

      await updateWishlist(eventId, wishlist);

      setMessage("Your wishlist has been saved successfully!");

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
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

        <section className="bg-[#14532D] text-white rounded-3xl p-8 flex items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl md:text-4xl font-bold">
              My Wishlist
            </h1>

            <p className="text-green-100 mt-3">
              Make gifting a little more magical.
            </p>
          </div>

          <Gift size={65} className="text-yellow-300 shrink-0" />

        </section>

        {/* Wishlist Editor */}

        <section className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 mt-8 shadow-sm">

          <h2 className="text-2xl font-bold text-[#14532D]">
            What would you love to receive?
          </h2>

          <p className="text-gray-500 mt-2 mb-6">
            Add up to 10 gift preferences to help your Secret Santa.
          </p>

          {error && (
            <div role="alert" className="bg-red-50 text-red-700 rounded-xl p-4 mb-5">
              {error}
            </div>
          )}

          {message && (
            <div role="status" className="flex items-center gap-2 bg-green-50 text-green-700 rounded-xl p-4 mb-5">
              <CheckCircle2 size={20} />
              {message}
            </div>
          )}

          {loading ? (

            <p className="text-center text-gray-500 py-10">
              Loading wishlist...
            </p>

          ) : (

            <fieldset disabled={saving} className="disabled:opacity-60">

              <form onSubmit={addItem} className="flex gap-3">

                <input
                  value={item}
                  onChange={(e) => setItem(e.target.value)}
                  placeholder="Enter a gift preference..."
                  maxLength={200}
                  aria-label="Gift preference"
                  className="flex-1 min-w-0 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-700"
                />

                <button
                  type="submit"
                  className="bg-[#14532D] text-white rounded-xl px-5 py-3 flex items-center gap-2 font-medium"
                >
                  <Plus size={18} />
                  {editingIndex !== null ? "Update" : "Add"}
                </button>

              </form>

              {editingIndex !== null && (
                <button
                  onClick={() => {
                    setEditingIndex(null);
                    setItem("");
                  }}
                  className="text-sm text-gray-500 mt-3"
                >
                  Cancel editing
                </button>
              )}

              <div className="space-y-3 mt-6">

                {wishlist.length === 0 && (
                  <div className="border border-dashed border-gray-300 rounded-xl py-10 text-center">

                    <Gift size={40} className="mx-auto text-gray-300 mb-3" />

                    <p className="text-gray-500">
                      Your wishlist is empty.
                    </p>

                  </div>
                )}

                {wishlist.map((gift, index) => (

                  <div
                    key={index}
                    className="flex items-center gap-3 bg-gray-50 rounded-xl p-4"
                  >

                    <Gift size={20} className="text-[#991B1B] shrink-0" />

                    <span className="flex-1 text-gray-700 break-all">
                      {gift}
                    </span>

                    <button
                      onClick={() => editItem(index)}
                      aria-label="Edit preference"
                      className="text-gray-500 hover:text-green-700"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => removeItem(index)}
                      aria-label="Remove preference"
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                ))}

              </div>

              <p className="text-sm text-gray-500 mt-5">
                {wishlist.length} of 10 preferences added
              </p>

              <button
                onClick={saveWishlist}
                disabled={editingIndex !== null || Boolean(item.trim())}
                className="w-full bg-[#991B1B] text-white rounded-xl py-4 font-semibold mt-6 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Save size={19} />
                {saving ? "Saving..." : "Save Wishlist"}
              </button>

            </fieldset>

          )}

        </section>

        <div className="flex items-center gap-4 bg-green-50 border border-green-200 rounded-xl p-5 mt-6">

          <ShieldCheck size={30} className="text-green-800 shrink-0" />

          <p className="text-sm text-green-800">
            Your wishlist is private. Other participants cannot browse
            it, but your assigned Secret Santa can view it after the draw.
          </p>

        </div>

      </div>

    </main>
  );
}