"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"

type EventItem = {
  id: string
  title: string | null
  location: string | null
  description: string | null
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadEvents = async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .order("created_at", { ascending: false })

      if (!error && data) {
        setEvents(data)
      }

      setLoading(false)
    }

    loadEvents()
  }, [])

  return (
    <main style={{ padding: "40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>All Events</h1>
        <Link href="/events/new">Create Event</Link>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : events.length === 0 ? (
        <p>No events yet.</p>
      ) : (
        <div style={{ marginTop: "20px" }}>
          {events.map((event) => (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              style={{
                display: "block",
                padding: "10px",
                border: "1px solid #ccc",
                marginBottom: "10px",
                textDecoration: "none",
                color: "inherit",
                borderRadius: "8px",
              }}
            >
              <h3>{event.title}</h3>
              <p>{event.location}</p>
              <p>{event.description}</p>
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}