const N8N_WEBHOOK = "https://kasoto9863.app.n8n.cloud/webhook/summary";

fetch(N8N_WEBHOOK, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ update_summary: false }),
});import { Router } from "express";
import { getRecommendation } from "../controllers/ai_recommendation_controller.js";

const router = Router();

// GET: Ambil summary_json terbaru
router.get("/ai_recommendation", getRecommendation);

export default router;
