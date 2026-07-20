import { Request, Response } from "express";
import dotenv from "dotenv";
import GameSession from "../model/gameSessionModel";
import Game from "../model/gameSystemUpload";
import GameResult from "../model/gameResult";

dotenv.config();
const { key } = process.env;

export const getAllGames = async (req: Request, res: Response) => {
  const token = req.headers["sdk-api-key"];

  if (token) {
      if (token !== key) {
      return res.status(403).json({
        success: false,
        message: "Invalid SDK API key",
      });
    }
    try {
      const allDevelopGames = await Game.findAll({
        where: {
          isCompleted: true,
        },
        attributes: [
          "gameId",
          "title",
          "description",
          "genre",
          "engine",
          "thumbnail",
        ],
        order: [["createdAt", "DESC"]],
      });

      if (allDevelopGames) {
        return res.status(200).json({
          success: true,
          data: allDevelopGames,
        });
      } else {
        return res.status(404).json({
          success: false,
          message: "Games not found",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to get game data",
        errorMessage: error,
      });
    }
  } else {
   return res.status(401).json({
      success: false,
      message: "API key is required",
    });
  }
};

export const getGameResults = async (req: Request, res: Response) => {
  const token = req.headers["sdk-api-key"];

  if (token) {
    if (token !== key!) {
    if (token !== key) {
      return res.status(403).json({
        success: false,
        message: "Invalid SDK API key",
      });
    }
    }
    try {
      const allGameResults = await GameResult.findAll({
        attributes: [
          "matchId",
          "winner",
          "loser",
          "isDraw",
          "outcomeReason",
          "players",
          "title",
          "developerId",
          "financial",
          "additionalGameData",
        ],
        order: [["createdAt", "DESC"]],
      });

      if (allGameResults) {
        return res.status(200).json({
          success: true,
          data: allGameResults,
        });
      } else {
        return res.status(404).json({
          success: false,
          message: "Game results not found",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to get game results",
        errorMessage: error,
      });
    }
  } else {
     return res.status(401).json({
      success: false,
      message: "API key is required",
    });
  }
};
