"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function EventDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [event, setEvent] = useState<any>(null)
  const [dates, setDates] = useState<any[]>([])
  const [voteCounts, setVoteCounts] = useState<Record<string, { yes: number; maybe: number; no: number }>>({})
  const [newDate, setNewDate] = useState("")
  const [userName, setUserName] = useState("")
  const [loading, setLoading] = useState(true)

  const loadVoteCounts = async () => {
    const { data: voteData, error: voteError } = await supabase
      .from("votes")
      .select("date_option_id, vote_type")

    if (!voteError && voteData) {
      const counts = (voteData as any[]).reduce((acc, row) => {
        const id = row.date_option_id
        const type = row.vote_type as "yes" | "maybe" | "no"
        acc[id] = acc[id] ?? { yes: 0, maybe: 0, no: 0 }
        acc[id][type] = (acc[id][type] || 0) + 1
        return acc
      }, {} as Record<string, { yes: number; maybe: number; no: number }>)

      setVoteCounts(counts)
    }
  }

  useEffect(() => {
    const loadEvent = async () => {
      const [{ data: eventData, error: eventError }, { data: dateData }] = await Promise.all([
        supabase.from("events").select("*").eq("id", id).single(),
        supabase.from("date_options").select("*").eq("event_id", id),
      ])

      if (!eventError && eventData) {
        setEvent(eventData)
      }

      setDates(dateData ?? [])

      await loadVoteCounts()
      setLoading(false)
    }

    if (id) {
      loadEvent()
    }
  }, [id])

  const addDate = async () => {
    if (!newDate) return

    const { error } = await supabase.from("date_options").insert([
      {
        event_id: id,
        proposed_date: newDate,
      },
    ])

    if (error) {
      alert("Error saving date")
      console.error(error)
      return
    }

    const { data } = await supabase
      .from("date_options")
      .select("*")
      .eq("event_id", id)

    setDates(data ?? [])
    alert("Date added 🎉")
    setNewDate("")
  }

  const vote = async (dateOptionId: string, voteType: string) => {
    const trimmedName = userName.trim()

    if (!trimmedName) {
      alert("Enter your name before voting")
      return
    }

    const payload = {
      date_option_id: dateOptionId,
      vote_type: voteType,
      user_name: trimmedName,
    }

    console.log("Vote called with:", { dateOptionId, voteType, userName: trimmedName })
    console.log("Inserting vote payload:", payload)

    const { data, error } = await supabase.from("votes").insert([payload])

    console.log("Insert result:", { data, error })

    if (error) {
      console.error("Supabase error:", error, {
        message: error?.message,
        details: error?.details,
        hint: error?.hint,
        code: error?.code,
      })
      alert("Error saving vote")
      return
    }

    await loadVoteCounts()
  }

  if (loading) {
    return <p style={{ padding: "40px" }}>Loading...</p>
  }

  if (!event) {
    return <p style={{ padding: "40px" }}>Event not found</p>
  }

  return (
    <main style={{ padding: "40px" }}>
      <h1>{event.title}</h1>
      <p>{event.location}</p>
      <p>{event.description}</p>

      <div style={{ marginTop: "30px" }}>
        <h3>Add possible date</h3>

        <input
          type="datetime-local"
          value={newDate}
          onChange={(e) => setNewDate(e.target.value)}
          style={{ padding: "8px", border: "1px solid #ccc" }}
        />

        <button
          onClick={addDate}
          style={{
            marginLeft: "10px",
            padding: "8px",
            background: "black",
            color: "white",
          }}
        >
          Add
        </button>

        <div style={{ marginTop: "16px" }}>
          <input
            type="text"
            placeholder="Your name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            style={{ padding: "8px", border: "1px solid #ccc", width: "100%" }}
          />
        </div>
      </div>

      <div style={{ marginTop: "20px" }}>
        <h3>Suggested dates</h3>
        {dates.length > 0 ? (
          <div>
            {dates.map((date) => {
              const counts = voteCounts[date.id] ?? { yes: 0, maybe: 0, no: 0 }

              return (
                <div key={date.id} style={{ marginBottom: "20px", paddingBottom: "12px", borderBottom: "1px solid #eee" }}>
                  <p>{new Date(date.proposed_date).toLocaleString()}</p>
                  <div style={{ marginBottom: "8px" }}>
                    <button
                      type="button"
                      onClick={() => alert("YES CLICK WORKS")}
                      style={{ marginRight: "8px", padding: "8px 12px", background: "#f0f0f0", border: "1px solid #ccc", cursor: "pointer" }}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => alert("MAYBE CLICK WORKS")}
                      style={{ marginRight: "8px", padding: "8px 12px", background: "#f0f0f0", border: "1px solid #ccc", cursor: "pointer" }}
                    >
                      Maybe
                    </button>
                    <button
                      type="button"
                      onClick={() => alert("NO CLICK WORKS")}
                      style={{ padding: "8px 12px", background: "#f0f0f0", border: "1px solid #ccc", cursor: "pointer" }}
                    >
                      No
                    </button>
                  </div>
                  <p style={{ fontSize: "14px", color: "#666" }}>
                    Yes: {counts.yes} · Maybe: {counts.maybe} · No: {counts.no}
                  </p>
                </div>
              )
            })}
          </div>
        ) : (
          <p>No suggested dates yet.</p>
        )}
      </div>
    </main>
  )
}
