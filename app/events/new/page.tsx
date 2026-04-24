"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"

export default function NewEventPage() {
  const [title, setTitle] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const { error } = await supabase.from("events").insert([
      { title, location, description }
    ])

    if (error) {
      alert("Error saving event")
      console.error(error)
      return
    }

    alert("Event created 🎉")
    setTitle("")
    setLocation("")
    setDescription("")
  }

  return (
    <main style={{ padding: "40px" }}>
      <h1>Create Event</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          maxWidth: "400px",
          marginTop: "20px"
        }}
      >
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ padding: "10px", border: "1px solid #ccc" }}
        />

        <input
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          style={{ padding: "10px", border: "1px solid #ccc" }}
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: "10px", border: "1px solid #ccc" }}
        />

        <button
          type="submit"
          style={{
            padding: "10px",
            background: "black",
            color: "white",
            borderRadius: "6px"
          }}
        >
          Create Event
        </button>
      </form>
    </main>
  )
}