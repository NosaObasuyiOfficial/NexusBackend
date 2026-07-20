import express from "express";
import {
  uploadGame,
  registerGameSession,
  registerGameResult,
} from "../sdkController/mutation";
import { getGameData, getGameSession } from "../sdkController/queries";
import { getAllGames, getGameResults } from "../admin/queries";
import { allGames, incompleteGames, playerResults } from "../developer/queries";

const router = express.Router();

router.post("/upload", uploadGame);
router.post("/session", registerGameSession);
router.post("/result", registerGameResult);

router.get("/data/:gameId", getGameData);
router.get('/session', getGameSession)

router.get("/admin/games/", getAllGames);
router.get("/admin/results", getGameResults);

router.get("/dev/games/:developerId", allGames);
router.get("/dev/incompletegame/:developerId", incompleteGames);
router.get("/dev/results/:developerId", playerResults);

export default router;
