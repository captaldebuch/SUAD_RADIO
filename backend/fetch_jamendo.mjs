import fs from 'fs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CLIENT_ID = process.env.JAMENDO_CLIENT_ID;
const LIMIT = 200;

async function fetchBatch(offset = 0) {
  const url = `https://api.jamendo.com/v3.0/tracks/?client_id=${CLIENT_ID}&format=json&limit=${LIMIT}&offset=${offset}&include=musicinfo&audioformat=mp32&order=popularity_total`;
  const response = await fetch(url);
  const data = await response.json();
  if (data.headers && data.headers.status !== 'success') {
    console.error("Jamendo API Error:", data.headers.error_message);
  }
  return data.results || [];
}

async function main() {
  console.log("Fetching real tracks from Jamendo...");
  
  try {
    const batch1 = await fetchBatch(0);
    const batch2 = await fetchBatch(200);
    const allResults = [...batch1, ...batch2.slice(0, 100)];

    const catalogue = allResults.map(track => ({
      id: track.id,
      title: track.name,
      artist: track.artist_name,
      audio_url: track.audio,
      image: track.image,
      genres: track.musicinfo?.tags?.genres || [],
      tags: track.musicinfo?.tags?.vartags || []
    }));

    const outputPath = path.join(__dirname, 'src', 'catalogue.json');
    fs.writeFileSync(outputPath, JSON.stringify(catalogue, null, 2));
    console.log(`Successfully updated ${outputPath} with ${catalogue.length} REAL tracks from Jamendo.`);
  } catch (error) {
    console.error("Error fetching from Jamendo:", error);
  }
}

main();
