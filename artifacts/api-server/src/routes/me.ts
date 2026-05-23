import { Router, type IRouter } from "express";
import { GetMeResponse } from "@workspace/api-zod";
import { buildMeSnapshot } from "../lib/snapshot";

const router: IRouter = Router();

router.get("/me", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const snapshot = await buildMeSnapshot(req.user);
  res.json(GetMeResponse.parse(snapshot));
});

export default router;
