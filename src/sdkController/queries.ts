import { Request, Response } from "express";
import dotenv from "dotenv";
import GameSession from "../model/gameSessionModel";
import Game from "../model/gameSystemUpload";

dotenv.config();
const { key } = process.env;

export const getGameData = async (req: Request, res: Response) => {
  const gameId = req.params.gameId;

  try {
    const existingGame: any = await Game.findOne({
      where: {
        gameId,
        isCompleted: true,
      },
    });

    if (existingGame) {
      return res.status(200).json({
        success: true,
        data: existingGame.dataValues,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "Game data not found",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get game data",
      errorMessage: error,
    });
  }
};

export const getGameSession = async (req: Request, res: Response) => {
  const info = req.body;

  try {
    const session = await GameSession.findOne({
      where: {
        matchId: info.matchId,
      },
    });

    if (session) {
      return res.status(200).json({
        success: true,
        message: session.dataValues,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "Game session not found",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get game session",
      errorMessage: error,
    });
  }
};
