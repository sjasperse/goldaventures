import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

interface PollDate {
  id: string;
  date: string;
  label: string;
}

interface Response {
  id: string;
  name: string;
  selected_dates: string[];
  created_at: string;
}

interface Props {
  tripId: string;
}

export default function AvailabilityPoll({ tripId }: Props) {
  const [pollDates, setPollDates] = useState<PollDate[]>([]);
  const [responses, setResponses] = useState<Response[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: dates }, { data: resps }] = await Promise.all([
        supabase
          .from("poll_dates")
          .select("*")
          .eq("trip_id", tripId)
          .order("date"),
        supabase
          .from("poll_responses")
          .select("*")
          .eq("trip_id", tripId)
          .order("created_at"),
      ]);
      setPollDates(dates ?? []);
      setResponses(resps ?? []);
      setLoading(false);
    }
    load();
  }, [tripId]);

  function toggleDate(dateId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(dateId) ? next.delete(dateId) : next.add(dateId);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (selected.size === 0) {
      setError("Please select at least one date.");
      return;
    }

    setSubmitting(true);
    setError("");

    const { error: insertError } = await supabase.from("poll_responses").insert({
      trip_id: tripId,
      name: name.trim(),
      selected_dates: Array.from(selected),
    });

    if (insertError) {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
      return;
    }

    const { data: resps } = await supabase
      .from("poll_responses")
      .select("*")
      .eq("trip_id", tripId)
      .order("created_at");

    setResponses(resps ?? []);
    setSubmitted(true);
    setSubmitting(false);
  }

  if (loading) {
    return (
      <div className="text-stone-500 text-sm py-8 text-center">
        Loading availability poll…
      </div>
    );
  }

  if (pollDates.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-stone-700 p-8 text-center text-stone-500 text-sm">
        Dates not set yet — check back soon!
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-xl font-semibold text-stone-100 mb-1">When can you make it?</h2>
        <p className="text-stone-400 text-sm">Select all dates that work for you.</p>
      </div>

      {/* Results grid */}
      {responses.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left text-stone-500 font-medium pb-3 pr-4 w-32">Name</th>
                {pollDates.map((d) => (
                  <th key={d.id} className="text-center text-stone-400 font-medium pb-3 px-2 min-w-[72px]">
                    <span className="block text-xs text-stone-500">{d.label}</span>
                    {new Date(d.date + "T12:00:00").toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800">
              {responses.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-4 text-stone-300 font-medium">{r.name}</td>
                  {pollDates.map((d) => (
                    <td key={d.id} className="py-3 px-2 text-center">
                      {r.selected_dates.includes(d.id) ? (
                        <span className="inline-block w-6 h-6 rounded-full bg-amber-400/20 text-amber-400 text-xs leading-6">
                          ✓
                        </span>
                      ) : (
                        <span className="inline-block w-6 h-6 rounded-full bg-stone-800 text-stone-600 text-xs leading-6">
                          –
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Form */}
      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-6 border-t border-stone-800 pt-8">
          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">Your name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Scott"
              className="w-full max-w-xs rounded-lg bg-stone-900 border border-stone-700 px-4 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 transition-colors"
            />
          </div>

          <div>
            <p className="text-sm font-medium text-stone-300 mb-3">Dates you can make it</p>
            <div className="flex flex-wrap gap-2">
              {pollDates.map((d) => {
                const isSelected = selected.has(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDate(d.id)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150 border ${
                      isSelected
                        ? "bg-amber-400/20 border-amber-400 text-amber-300"
                        : "bg-stone-900 border-stone-700 text-stone-400 hover:border-stone-500 hover:text-stone-200"
                    }`}
                  >
                    {d.label && <span className="block text-xs opacity-60">{d.label}</span>}
                    {new Date(d.date + "T12:00:00").toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-amber-400 text-stone-950 px-6 py-2.5 text-sm font-semibold hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "Saving…" : "Submit availability"}
          </button>
        </form>
      ) : (
        <div className="border-t border-stone-800 pt-8 text-center">
          <p className="text-amber-400 font-medium mb-1">You're in! 🎉</p>
          <p className="text-stone-400 text-sm">Your availability has been saved.</p>
        </div>
      )}
    </div>
  );
}
