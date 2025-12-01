import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// Create a single supabase client for interacting with your database
const supabase = createClient('https://zusfscxyywgjcsjnqlgc.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1c2ZzY3h5eXdnamNzam5xbGdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk5Njk3MjYsImV4cCI6MjA3NTU0NTcyNn0.9FL-gFcmt4YpyDWaPtDQLOBOg6Yv0gv3gH1IX6ShEHs');

const WishOB = () => {
  const [price, setPrice] = useState('');
  const [genre, setGenre] = useState('');
  const [category, setCategory] = useState('');
  //const [tags, setTags] = useState('');
  const [limit, setLimit] = useState(10); // Default limit
  const [games, setGames] = useState([]);
  const [showImages, setShowImages] = useState(true); // Toggle for image display

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Set default price to Infinity if the user doesn't provide a value
    const maxPrice = price === '' ? Number.MAX_VALUE : price;

    // Split genre, category, and tags by commas and trim whitespace
    const genreArray = genre.split(',').map((item) => item.trim());
    const categoryArray = category.split(',').map((item) => item.trim());
    //const tagsArray = tags.split(',').map((item) => item.trim());

    try {
      // Start building the query
      let query = supabase
        .from('games') // Replace 'games' with your actual table name
        .select(
          /*'appid, name, price, genres, categories, tags, positive, recommendations, average_playtime_forever, developers, publishers, header_image'*/ // Include header_image column
          'appid, name, price, genres, categories, positive, recommendations, average_playtime_forever, developers, publishers, header_image'
        )
        .filter('price', 'lte', maxPrice); // Filter by price

      // Add filters for genres (AND condition)
      genreArray.forEach((genre) => {
        query = query.filter('genres', 'ilike', `%${genre}%`);
      });

      // Add filters for categories (AND condition)
      categoryArray.forEach((category) => {
        query = query.filter('categories', 'ilike', `%${category}%`);
      });

      // Add filters for tags (AND condition)
      /*tagsArray.forEach((tag) => {
        query = query.filter('tags', 'ilike', `%${tag}%`);
      });*/

      // Apply ordering and limit
      query = query
        .order('positive', { ascending: false }) // Order by positive reviews
        .order('recommendations', { ascending: false }) // Order by recommendations
        .limit(limit); // Limit results based on dropdown selection

      // Execute the query
      const { data, error } = await query;

      if (error) {
        console.error('Error fetching games:', error);
      } else {
        setGames(data); // Update state with fetched games
      }
    } catch (err) {
      console.error('Unexpected error:', err);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <label>
          Price:
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Enter max price"
          />
        </label>
        <label>
          Genre (comma-separated):
          <input
            type="text"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="Enter genres (e.g., Action, RPG)"
          />
        </label>
        <label>
          Category (comma-separated):
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Enter categories (e.g., Co-op, Singleplayer)"
          />
        </label>
        {/*<label>
          Tags (comma-separated):
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Enter tags (e.g., Multiplayer, Adventure)"
          />
        </label>*/}
        <label>
          Limit:
          <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </label>
        <label>
          Show Images:
          <input
            type="checkbox"
            checked={showImages}
            onChange={(e) => setShowImages(e.target.checked)}
          />
        </label>
        <button type="submit">Search Games</button>
      </form>

      <div style={{ textAlign: "left" }}>
        <h2>Results:</h2>
        {games.length > 0 ? (
          <ul>
            {games.map((game) => (
              <li key={game.appid}>
                <strong>{game.name}</strong> - ${game.price}
                <br />
                Genre: {game.genres}
                <br />
                Category: {game.categories}
                {/*<br />
                Tags: {game.tags}*/}
                <br />
                Positive Reviews: {game.positive}
                <br />
                Recommendations: {game.recommendations}
                {showImages && game.header_image && (
                  <div>
                    <img
                      src={game.header_image}
                      alt={`${game.name} header`}
                      style={{ maxWidth: '200px', marginTop: '10px' }}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>No games found.</p>
        )}
      </div>
    </div>
  );
};

export default WishOB;
