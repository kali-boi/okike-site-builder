// Vercel serverless function: POST /api/photos
import { photosHandler } from "../lib/photos.js";
export default (req, res) => photosHandler(req, res);
