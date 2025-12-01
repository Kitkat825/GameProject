import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";

// Supabase configuration
const supabase = createClient('https://zusfscxyywgjcsjnqlgc.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1c2ZzY3h5eXdnamNzam5xbGdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk5Njk3MjYsImV4cCI6MjA3NTU0NTcyNn0.9FL-gFcmt4YpyDWaPtDQLOBOg6Yv0gv3gH1IX6ShEHs');

function App() {
  const [steamId, setSteamId] = useState("");
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchSteamGames = async () => {
    if (!steamId) {
      setError("Please enter a valid Steam ID.");
      return;
    }

    setLoading(true);
    setError("");
    setGames([]);
    setSuccessMessage("");

    try {
      // Fetch games from the Steam API
      const response = await fetch(
        `https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=4CB5411133BC1E6571EE0D89BE005603&steamid=${steamId}&include_appinfo=true&include_played_free_games=true`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch data. Please check your Steam ID or API key.");
      }

      const data = await response.json();
      const fetchedGames = data.response.games || [];
      setGames(fetchedGames);

      // Add games to Supabase
      await addGamesToSupabase(fetchedGames);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const addGamesToSupabase = async (fetchedGames) => {
    try {
      for (const game of fetchedGames) {
        const { appid, name } = game;

        // Check if the game already exists in the games table
        const { data: existingGame, error: fetchError } = await supabase
          .from("games")
          .select("appid")
          .eq("appid", appid)
          .single();

        if (fetchError && fetchError.code !== "PGRST116") {
          console.error(`Error checking game ${appid}:`, fetchError.message);
          continue;
        }

        if (!existingGame) {
          // Insert into games table
          const { error: insertGameError } = await supabase.from("games").insert([
            {
              appid: appid,
              name: game.name,
              genres: game.genres ? game.genres.map((g) => g.description).join(", ") : null,
              categories: game.categories
                ? game.categories.map((c) => c.description).join(", ")
                : null,
              header_image: game.header_image || null,
              price: game.is_free ? 0.0 : game.price_overview ? game.price_overview.final / 100 : null,
            },
          ]);

          if (insertGameError) {
            console.error(`Error adding game ${appid} to games table:`, insertGameError.message);
            continue;
          }

          // Insert into blacklist table
          const { error: insertBlacklistError } = await supabase.from("blacklist").insert([
            {
              appid: appid,
              name: name,
              reason: "Added from profile",
            },
          ]);

          if (insertBlacklistError) {
            console.error(`Error adding game ${appid} to blacklist table:`, insertBlacklistError.message);
            continue;
          }
        }
      }

      setSuccessMessage("Games added successfully!");
    } catch (error) {
      setError("Failed to add games to the database.");
      console.error("Error adding games to Supabase:", error);
    }
  };

  return (
    <div style={{ textAlign: "center", padding: "2rem" }}>
      <h1>Steam Login</h1>
      <input
        type="text"
        value={steamId}
        placeholder="Enter your Steam ID"
        onChange={(e) => setSteamId(e.target.value)}
      />
      <button onClick={fetchSteamGames}>Fetch My Games</button>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {successMessage && <p style={{ color: "green" }}>{successMessage}</p>}

      {games.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          <h2>Owned Games:</h2>
          <ul>
            {games.map((game) => (
              <li key={game.appid}>
                {game.appid}, {game.name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
