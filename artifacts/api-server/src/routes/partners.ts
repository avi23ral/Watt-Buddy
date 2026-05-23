import { Router, type IRouter } from "express";
import { GetPartnersForTierParams, GetPartnersForTierResponse } from "@workspace/api-zod";
import { PARTNERS_BY_TIER } from "../lib/partners";

const router: IRouter = Router();

router.get("/partners/:tier", (req, res) => {
  const parsed = GetPartnersForTierParams.safeParse({ tier: Number(req.params.tier) });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const tier = parsed.data.tier;
  res.json(
    GetPartnersForTierResponse.parse({
      tier,
      partners: PARTNERS_BY_TIER[tier] ?? [],
    }),
  );
});

export default router;
