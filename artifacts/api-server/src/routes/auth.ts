import { Router, type IRouter, type Request, type Response } from "express";
import { GetCurrentAuthUserResponse } from "@workspace/api-zod";
import { clearSession, getSessionId } from "../lib/auth";

// This app is a fully public open demo: there is NO third-party (Replit / Google
// / Microsoft) sign-in. Identity is established by the one-step persona login in
// `routes/dev.ts`, which mints the same session this file reads. The only
// endpoints here are the session probe and a plain logout.
const router: IRouter = Router();

router.get("/auth/user", (req: Request, res: Response) => {
  res.json(
    GetCurrentAuthUserResponse.parse({
      user: req.isAuthenticated() ? req.user : null,
    }),
  );
});

router.get("/logout", async (req: Request, res: Response) => {
  const sid = getSessionId(req);
  await clearSession(res, sid);
  res.redirect("/");
});

export default router;
