import fs from 'fs';
import path from 'path';
import { normalizeHinglish } from './searchUtils.js';

let transformersPromise = null;
async function getTransformers() {
  if (!transformersPromise) {
    transformersPromise = import('@xenova/transformers').then((mod) => {
      if (mod.env) {
        mod.env.cacheDir = path.join(process.cwd(), '.cache', 'transformers');
      }
      return mod;
    });
  }
  return transformersPromise;
}

let pipelinePromise = null;
async function getPipeline() {
  if (!pipelinePromise) {
    const { pipeline } = await getTransformers();
    pipelinePromise = pipeline(
      'feature-extraction',
      'Xenova/paraphrase-multilingual-MiniLM-L12-v2'
    );
  }
  return pipelinePromise;
}

// In-memory cache for search query embeddings
const queryEmbeddingCache = new Map();
const MAX_QUERY_CACHE = 300;

/**
 * Generates normalized 384-d vector embedding for text
 */
export async function getEmbedding(text) {
  if (!text || typeof text !== 'string') return null;
  const clean = text.trim().toLowerCase();
  if (!clean) return null;

  if (queryEmbeddingCache.has(clean)) {
    return queryEmbeddingCache.get(clean);
  }

  try {
    const pipe = await getPipeline();
    const truncated = clean.slice(0, 1000);
    const output = await pipe(truncated, { pooling: 'mean', normalize: true });
    const vector = Array.from(output.data);

    if (queryEmbeddingCache.size >= MAX_QUERY_CACHE) {
      const firstKey = queryEmbeddingCache.keys().next().value;
      queryEmbeddingCache.delete(firstKey);
    }
    queryEmbeddingCache.set(clean, vector);
    return vector;
  } catch (err) {
    console.error('[semanticSearch] Error generating embedding:', err);
    return null;
  }
}

/**
 * Calculates cosine similarity between two normalized vectors
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dot = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
  }
  return Math.max(-1, Math.min(1, dot));
}

// Persistent disk cache file path for song embeddings
const CACHE_DIR = path.join(process.cwd(), '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'song_embeddings.json');

let songEmbeddingsMemoryMap = null;

function loadCacheFromDisk() {
  if (songEmbeddingsMemoryMap) return songEmbeddingsMemoryMap;
  songEmbeddingsMemoryMap = new Map();
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const raw = fs.readFileSync(CACHE_FILE, 'utf-8');
      const data = JSON.parse(raw);
      for (const item of data) {
        if (item && item.id && item.embedding) {
          songEmbeddingsMemoryMap.set(item.id, item);
        }
      }
    }
  } catch (err) {
    console.error('[semanticSearch] Failed to load disk cache:', err);
  }
  return songEmbeddingsMemoryMap;
}

function saveCacheToDisk() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    const data = Array.from(songEmbeddingsMemoryMap.values());
    fs.writeFileSync(CACHE_FILE, JSON.stringify(data), 'utf-8');
  } catch (err) {
    console.error('[semanticSearch] Failed to save disk cache:', err);
  }
}

function computeSongHash(song) {
  return `${song.title || ''}|${song.artist || ''}|${(song.lyrics || '').slice(0, 1000)}`;
}

/**
 * Ensures all songs have embeddings, returning the embedding Map
 */
export async function getOrGenerateSongEmbeddings(songs) {
  const cacheMap = loadCacheFromDisk();
  let updated = false;

  for (const song of songs) {
    if (!song || !song.id) continue;
    const currentHash = computeSongHash(song);
    const cachedEntry = cacheMap.get(song.id);

    if (!cachedEntry || cachedEntry.hash !== currentHash) {
      const songText = `${song.title} ${song.artist || ''} ${song.lyrics || ''}`.trim();
      const embedding = await getEmbedding(songText);
      if (embedding) {
        cacheMap.set(song.id, {
          id: song.id,
          slug: song.slug,
          hash: currentHash,
          embedding,
        });
        updated = true;
      }
    }
  }

  if (updated) {
    saveCacheToDisk();
  }

  return cacheMap;
}

/**
 * Calculates keyword match score between query and song (0.0 to 1.0)
 */
function calculateKeywordScore(query, song) {
  if (!query) return 0;

  const qNorm = normalizeHinglish(query);
  const titleNorm = normalizeHinglish(song.title || '');
  const artistNorm = normalizeHinglish(song.artist || '');
  const lyricsNorm = normalizeHinglish(song.lyrics || '');

  const qLower = query.toLowerCase().trim();
  const titleLower = (song.title || '').toLowerCase();
  const lyricsLower = (song.lyrics || '').toLowerCase();

  let score = 0;

  // Title match
  if (titleLower.includes(qLower)) {
    score += 0.85;
  } else if (titleNorm.includes(qNorm) && qNorm.length > 2) {
    score += 0.75;
  }

  // Lyrics match
  if (lyricsLower.includes(qLower)) {
    score += 0.5;
  } else if (lyricsNorm.includes(qNorm) && qNorm.length > 2) {
    score += 0.4;
  }

  // Artist match
  if (artistNorm.includes(qNorm) && qNorm.length > 2) {
    score += 0.4;
  }

  // Token level overlap score
  const qTokens = qNorm.split(/\s+/).filter((t) => t.length > 1);
  if (qTokens.length > 0) {
    let matchedTokens = 0;
    const combinedNorm = `${titleNorm} ${artistNorm} ${lyricsNorm}`;
    for (const token of qTokens) {
      if (combinedNorm.includes(token)) {
        matchedTokens++;
      }
    }
    const tokenRatio = matchedTokens / qTokens.length;
    score += tokenRatio * 0.35;
  }

  return Math.min(1.0, score);
}

/**
 * Performs hybrid semantic + keyword search across songs
 */
export async function searchSongs(songs, query) {
  if (!query || !query.trim()) {
    return songs;
  }

  const cleanQuery = query.trim();

  // 1. Ensure all songs have embeddings in memory/disk cache
  const embeddingMap = await getOrGenerateSongEmbeddings(songs);

  // 2. Generate embedding for query
  const queryVec = await getEmbedding(cleanQuery);

  // 3. Score songs
  const scoredSongs = songs.map((song) => {
    const kwScore = calculateKeywordScore(cleanQuery, song);

    let semScore = 0;
    if (queryVec && embeddingMap.has(song.id)) {
      const cached = embeddingMap.get(song.id);
      semScore = cosineSimilarity(queryVec, cached.embedding);
    }

    // Hybrid combination score:
    // Give weight to keyword match while incorporating semantic similarity
    const combinedScore = (kwScore * 0.50) + (Math.max(0, semScore) * 0.50);

    return {
      song,
      kwScore,
      semScore,
      combinedScore,
    };
  });

  // Filter songs that have reasonable relevance
  // Threshold 0.20 allows semantic matches to surface even if keyword score is 0
  let filtered = scoredSongs.filter((item) => item.combinedScore >= 0.20 || item.kwScore > 0.3);

  if (filtered.length === 0) {
    filtered = [...scoredSongs];
  }

  // Sort descending by combinedScore
  filtered.sort((a, b) => b.combinedScore - a.combinedScore);

  return filtered.map((item) => item.song);
}
