import express from 'express';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes

// GET / - Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// POST /joke - Fetch joke from API
app.post('/joke', async (req, res) => {
  try {
    const userName = req.body.userName || 'Friend';

    // Fetch joke from the API
    const response = await axios.get('https://v2.jokeapi.dev/joke/Any');
    const jokeData = response.data;

    // Build the joke text based on the type
    let jokeText = '';
    if (jokeData.type === 'single') {
      jokeText = jokeData.joke;
    } else if (jokeData.type === 'twopart') {
      jokeText = `${jokeData.setup}<br><br>${jokeData.delivery}`;
    }

    // Send HTML response
    const htmlResponse = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Joke</title>
        <link rel="stylesheet" href="style.css">
      </head>
      <body>
        <div class="container">
          <h1>Joke Generator</h1>
          <div class="joke-display">
            <p><strong>${userName}</strong>, here's your joke:</p>
            <p class="joke-text">${jokeText}</p>
          </div>
          <a href="/" class="btn btn-secondary">Go Back</a>
        </div>
      </body>
      </html>
    `;

    res.send(htmlResponse);
  } catch (error) {
    console.error('Error fetching joke:', error.message);

    // Error response
    const errorHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Error</title>
        <link rel="stylesheet" href="style.css">
      </head>
      <body>
        <div class="container">
          <h1>Joke Generator</h1>
          <div class="error-display">
            <p>Oops! Something went wrong while fetching your joke.</p>
            <p>Error: ${error.message}</p>
          </div>
          <a href="/" class="btn btn-secondary">Go Back</a>
        </div>
      </body>
      </html>
    `;

    res.status(500).send(errorHtml);
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop the server');
});
