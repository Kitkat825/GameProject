// src/Pages/Edit.jsx


import React, { useState } from "react";

const SUPABASE_URL = "https://zusfscxyywgjcsjnqlgc.supabase.co"; // Replace with your Supabase URL
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1c2ZzY3h5eXdnamNzam5xbGdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk5Njk3MjYsImV4cCI6MjA3NTU0NTcyNn0.9FL-gFcmt4YpyDWaPtDQLOBOg6Yv0gv3gH1IX6ShEHs"; // Replace with your Supabase API Key

const App = () => {
  const [appid, setAppid] = useState("");
  const [gameDetails, setGameDetails] = useState(null);
  const [status, setStatus] = useState("");

  const fetchGameDetails = async (e) => {
    e.preventDefault();
    setStatus("");
    setGameDetails(null);

    try {
      const response = await fetch(
        `https://store.steampowered.com/api/appdetails?appids=${appid}`
      );
      const data = await response.json();

      if (!data[appid]?.success) {
        setStatus("Invalid App ID or game not found.");
        return;
      }

      const game = data[appid].data;
      setGameDetails({
        appid: appid, // Include the Steam App ID
        name: game.name,
        genres: game.genres.map((g) => g.description).join(", "),
        categories: game.categories.map((c) => c.description).join(", "),
        header_image: game.header_image, // Map poster to header_image
        price: game.price_overview
          ? `${(game.price_overview.final / 100).toFixed(2)}`
          : "Free",
      });
    } catch (error) {
      setStatus(`Error fetching game details: ${error.message}`);
    }
  };

  const addGameToSupabase = async () => {
    setStatus("");

    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/games`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify(gameDetails),
      });

      if (!response.ok) {
        const error = await response.json();
        setStatus(`Error adding game: ${error.message}`);
        return;
      }

      setStatus(`Game "${gameDetails.name}" added successfully!`);
      setGameDetails(null);
      setAppid("");
    } catch (error) {
      setStatus(`Error adding game: ${error.message}`);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>Search and Add Games to Supabase</h1>
      <form onSubmit={fetchGameDetails}>
        <label>
          Steam App ID:
          <input
            type="text"
            value={appid}
            onChange={(e) => setAppid(e.target.value)}
            required
            style={{ marginLeft: "10px" }}
          />
        </label>
        <button type="submit" style={{ marginLeft: "10px" }}>
          Search Game
        </button>
      </form>

      {status && <p style={{ color: "red" }}>{status}</p>}

      {gameDetails && (
        <div style={{ marginTop: "20px" }}>
          <h2>Game Details</h2>
          <p>
            <strong>Name:</strong> {gameDetails.name}
          </p>
          <p>
            <strong>Genres:</strong> {gameDetails.genres}
          </p>
          <p>
            <strong>Categories:</strong> {gameDetails.categories}
          </p>
          <p>
            <strong>Price:</strong> {gameDetails.price}
          </p>
          <img
            src={gameDetails.header_image}
            alt="Game Poster"
            style={{ maxWidth: "200px" }}
          />
          <button
            onClick={addGameToSupabase}
            style={{
              display: "block",
              marginTop: "10px",
              padding: "10px 20px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Add Game
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
