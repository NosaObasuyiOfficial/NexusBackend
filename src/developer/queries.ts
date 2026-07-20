import { Request, Response } from "express";
import dotenv from "dotenv";
import GameSession from "../model/gameSessionModel";
import Game from "../model/gameSystemUpload";
import GameResult from "../model/gameResult";

dotenv.config();
const { key } = process.env;

export const allGames = async (req: Request, res: Response) => {
  const developerId = req.params.developerId;

  try {
    const allGames = await Game.findAll({
      where: {
        developerId,
      },
      order: [["createdAt", "DESC"]],
    });

    if (allGames) {
      return res.status(200).json({
        success: true,
        data: allGames,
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
      message: "Failed to get games",
      errorMessage: error,
    });
  }
};

export const incompleteGames = async (req: Request, res: Response) => {
  const developerId = req.params.developerId;
  try {
    const incompleteGame = await Game.findAll({
      where: {
        developerId,
        isCompleted: false,
      },
    });

    if (incompleteGame) {
      return res.status(200).json({
        success: true,
        data: incompleteGame,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "Game not found",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get game",
      errorMessage: error,
    });
  }
};

export const playerResults = async (req: Request, res: Response) => {
  const developerId = req.params.developerId;

  try {
    const allGameResults = await GameResult.findAll({
      where: {
        developerId,
      },
      attributes: [
        "matchId",
        "winner",
        "loser",
        "isDraw",
        "outcomeReason",
        "players",
        "title",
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
        message: "Results not found",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get results",
      errorMessage: error,
    });
  }
};
