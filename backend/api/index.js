// Load environment variables first - MUST be before any other imports
import 'dotenv/config';

import connectDB from '../config/db.js';

// Cache the app instance
let appPromise = null;

const getApp = async () => {
  if (!appPromise) {
    appPromise = (async () => {
      await connectDB();
      const serverModule = await import('../server.js');
      return serverModule.default;
    })();
  }
  return appPromise;
};

const allowCors = (fn) => async (req, res) => {
  res.setHeader('Access-Control-Allow-Credentials', true);
  
  const origin = req.headers.origin;
  const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:5173',
    'https://gleepackv2front.vercel.app'
  ];
  
  // Check if origin matches allowed list OR is a vercel preview URL
  if (origin && (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    // Fallback for tools / direct access - though typically empty origin is fine
    res.setHeader('Access-Control-Allow-Origin', 'https://gleepackv2front.vercel.app');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  return await fn(req, res);
};

const handler = async (req, res) => {
  try {
    // Handle Vercel health check / warmup
    if (req.url === '/_warmup' || req.url === '/api/_warmup') {
      return res.status(200).json({ status: 'ok', timestamp: Date.now() });
    }

    const app = await getApp();
    return app(req, res);
  } catch (error) {
    console.error("Vercel Function Error:", error.message, error.stack);
    res.status(500).json({ 
      message: "Server Internal Error", 
      error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message
    });
  }
};

export default allowCors(handler);
