export default function Home() {
  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif" }}>
      <h1>PlanPal 🗓️</h1>
      <p>Plan events with friends and split costs easily.</p>

      <a href="/events/new">
        <button
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            background: "black",
            color: "white",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          Create Event
        </button>
      </a>
    </main>
  )
}