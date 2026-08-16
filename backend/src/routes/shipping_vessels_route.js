import express from "express";
import {
  getShippingVessels,
  getShippingVesselStats,
  getShippingVesselDetail,
  createShippingVessel,
  updateShippingVessel,
  deleteShippingVessel,
} from "../controllers/shipping_vessels_controller.js";

const router = express.Router();

router.get("/", getShippingVessels);
router.get("/stats", getShippingVesselStats);
router.get("/:id", getShippingVesselDetail);
router.post("/", createShippingVessel);
router.patch("/:id", updateShippingVessel);
router.delete("/:id", deleteShippingVessel);

export default router;

