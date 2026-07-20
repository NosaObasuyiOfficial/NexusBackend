import { Request, Response } from "express";
import dotenv from "dotenv";
import { validate } from "../utils/zodValidation";
import {
  stepOneSchema,
  stepThreeSchema,
  stepTwoSchema,
} from "../utils/uploadValidation";
import Game from "../model/gameSystemUpload";
import crypto from "crypto";
import { uploadToCloudinary } from "../database/gameFileBucket";
import GameSession from "../model/gameSessionModel";
import GameResult from "../model/gameResult";
import { UniqueConstraintError } from "sequelize";
import { wagerEventsPublisher } from "../events/eventPubisher";
import { WagerInitParticipant, WagerParticipant } from "../events/eventTypes";

dotenv.config();
const { key } = process.env;

export const uploadGame = async (req: Request, res: Response) => {
  if (req.body.step === 1) {
    const value = validate(stepOneSchema, req.body.data);

    if (value.length) {
      return res.status(400).json({
        success: false,
        message: value,
      });
    }
    try {
      const existingGame: any = await Game.findOne({
        where: {
          developerId: req.body.developerId,
          isCompleted: false,
        },
      });
      if (existingGame) {
        return res.status(404).json({
          success: false,
          message: `You have an unfinsihed game upload. System cannot register a new game`,
        });
      } else {
        const gameIdentity = crypto.randomUUID();

        const existingGame = await Game.findOne({
          where: {
            isCompleted: false,
          },
        });

        if (!existingGame) {
          const game = await Game.create({
            id: crypto.randomUUID(),
            gameId: gameIdentity,
            developerId: req.body.developerId,
            engine: value.engine,
            registrationStep: 1,
            file: "",
            title: "",
            description: "",
            isCompleted: false,
            genre: "",
            thumbnail: "",
            minPlayers: 0,
            maxPlayers: 0,
            minEntryFee: 0,
            maxEntryFee: 0,
            matchTimeOutSeconds: 0,
            gracePeriod: 0,
            reconnectTimeout: 0,
            createdAt: new Date(),
            platformCommission: 0,
            developerCommission: 0,
          });

          if (game) {
            return res.status(200).json({
              success: true,
              message: "Step 1 game upload completed",
            });
          } else {
            return res.status(400).json({
              success: false,
              message: "Step 1 game upload failed",
            });
          }
        } else {
          return res.status(200).json({
            success: true,
            message: "Step 1 game upload completed",
          });
        }
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Step 1 game upload failed",
        errorMessage: error,
      });
    }
  }

  if (req.body.step === 2) {
    const value = validate(stepTwoSchema, req.body.data);

    if (value.length) {
      return res.status(400).json({
        success: false,
        message: value,
      });
    }

    try {
      const existingGame: any = await Game.findOne({
        where: {
          developerId: req.body.developerId,
          isCompleted: false,
        },
      });

      if (!existingGame) {
        return res.status(404).json({
          success: false,
          message: "Game not found",
        });
      } else {
        const game = await Game.update(
          {
            minPlayers: value.minPlayers,
            maxPlayers: value.maxPlayers,
            skillTierRange: value.skillTierRange,
            minEntryFee: value.minEntryFee,
            maxEntryFee: value.maxEntryFee,
            matchTimeOutSeconds: value.matchTimeOutSeconds,
            gracePeriod: value.gracePeriod,
            reconnectTimeout: value.reconnectTimeout,
            registrationStep: 2,
            platformCommission: value.platformCommission,
            developerCommission: value.developerCommission,
          },
          {
            where: {
              developerId: req.body.developerId,
              gameId: existingGame.dataValues.gameId,
            },
          },
        );

        if (game) {
          return res.status(200).json({
            success: true,
            message: "Step 2 game upload completed",
          });
        } else {
          return res.status(400).json({
            success: false,
            message: "Step 2 game upload failed",
          });
        }
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Step 2 game upload failed",
        errorMessage: error,
      });
    }
  }

  if (req.body.step === 3) {
    const value = validate(stepThreeSchema, req.body.data);

    if (value.length) {
      return res.status(400).json({
        success: false,
        message: value,
      });
    }
    try {
      const existingGame: any = await Game.findOne({
        where: {
          developerId: req.body.developerId,
          isCompleted: false,
        },
      });

      if (!existingGame) {
        return res.status(404).json({
          success: false,
          message: "Game not found",
        });
      } else {
        const [thumbnailUpload, gameFileUpload]: any = await Promise.all([
          uploadToCloudinary({
            uploadId: `thumbnail-${existingGame.dataValues.gameId}`,
            file: value.thumbnail,
          }),

          uploadToCloudinary({
            uploadId: `game-${existingGame.dataValues.gameId}`,
            file: value.file,
          }),
        ]);

        if (!thumbnailUpload?.url || !gameFileUpload?.url) {
          return res.status(500).json({
            success: false,
            message: "Step 3 game upload failed",
            thumbnailError: !thumbnailUpload?.url ? thumbnailUpload : undefined,
            gameFileError: !gameFileUpload?.url ? gameFileUpload : undefined,
          });
        }

        const game = await Game.update(
          {
            title: value.title,
            genre: value.genre,
            description: value.description,
            thumbnail: thumbnailUpload.url,
            file: gameFileUpload.url,
            registrationStep: 3,
            isCompleted: true,
          },
          {
            where: {
              developerId: req.body.developerId,
              gameId: existingGame.dataValues.gameId,
            },
          },
        );

        if (!game) {
          return res.status(400).json({
            success: false,
            message: "Step 3 game upload failed",
          });
        }

        return res.status(200).json({
          success: true,
          message: "Step 3 game upload completed",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Step 3 game upload failed",
        errorMessage: error,
      });
    }
  }
};

export const registerGameSession = async (req: Request, res: Response) => {
  const gameData = req.body;

  try {
    const isSession = await GameSession.findOne({
      where: {
        matchId: gameData.matchId,
      },
    });

    if (!isSession) {
      const participants: WagerInitParticipant[] = gameData.players.map(
        (player: any) => ({
          userId: player.id,
          walletId: player.walletId,
          amount: gameData.stake,
        }),
      );

      const initiateWager = {
        gameId: gameData.gameId,
        wagerId: `wager_${gameData.matchId}`,
        participants: participants,
      };

      const sessionResult = await GameSession.create({
        id: crypto.randomUUID(),
        matchId: gameData.matchId,
        gameId: gameData.gameId,
        developerId: gameData.developerId,
        title: gameData.title,
        genre: gameData.genre,
        totalStake: gameData.stake * gameData.players.length,
        currency: gameData.currency,
        players: gameData.players,
        createdAt: new Date(),
      });

      if (sessionResult) {

        const eventComplete =
          await wagerEventsPublisher.publishInitiateWager(initiateWager);
        if (eventComplete) {

          return res.status(200).json({
            success: true,
            message: "Game session stored successfully",
          });
        } else {
          await GameSession.destroy({
            where: {
              matchId: gameData.matchId,
            },
          });

          return res.status(400).json({
            success: false,
            message: "Failed to initiate wager",
          });
        }
      } else {
        return res.status(400).json({
          success: false,
          message: "Failed to register game session",
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "Game session has already been stored",
      });
    }
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(200).json({
        success: false,
        message: "Game session already exists",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to register game session",
      errorMessage: error,
    });
  }
};

export const registerGameResult = async (req: Request, res: Response) => {
  const results = req.body;

  try {
    const session = await GameSession.findOne({
      where: {
        matchId: results.matchId,
        developerId: results.developerId,
      },
    });

    if (session) {
      const gameInfo = await Game.findOne({
        where: {
          developerId: results.developerId,
          gameId: session.dataValues.gameId,
        },
      });

      const financial = {
        stake: session.dataValues.totalStake,
        currency: session.dataValues.currency,
        winnerPayout: session.dataValues.totalStake,
        platformFee: gameInfo
          ? (gameInfo?.dataValues.platformCommission / 100) *
            session.dataValues.totalStake
          : 0,
        developerFee: gameInfo
          ? (gameInfo?.dataValues.developerCommission / 100) *
            session.dataValues.totalStake
          : 0,
      };

      const gameData = {
        id: crypto.randomUUID(),
        matchId: session.dataValues.matchId,
        winner: results.winningTeam || "",
        loser: results.losingTeam || "",
        isDraw: results.isDraw || false,
        outcomeReason: results.outcomeReason || "",
        startedAt: results.startedAt || session.dataValues.createdAt,
        endedAt: results.endedAt || new Date().toISOString(),
        durationMs: results.durationMs || 0,
        roundsPlayed: results.roundsPlayed || 0,
        players: session.dataValues.players,
        additionalGameData: results.additionalGameData,
        deviceType: results.deviceType || "phone",
        platform: results.platform || "mobile",
        developerId: session.dataValues.developerId,
        gameId: session.dataValues.gameId,
        title: session.dataValues.genre,
        genre: session.dataValues.genre,
        financial,
        playersPoints: results.results,
        timestamp: new Date().toISOString(),
      };

      const gameResult: any = await GameResult.findOne({
        where: {
          matchId: results.matchId,
        },
      });
      if (!gameResult) {
        const stakeAmount = financial.stake / gameData.players.length;
        const platformFee = gameInfo
          ? (gameInfo?.dataValues.platformCommission / 100) * financial.stake
          : 0;
        const developerFee = gameInfo
          ? (gameInfo?.dataValues.developerCommission / 100) * financial.stake
          : 0;

        const totalPot = financial.stake;

        const isDraw = gameData.isDraw;

        const winners = isDraw
          ? gameData.players
          : gameData.players.filter(
              (player: any) => player.team === gameData.winner,
            );

        const payoutPerWinner = totalPot / winners.length;

        const participants: WagerParticipant[] = gameData.players.map(
          (player: any) => {
            if (isDraw) {
              return {
                userId: player.id,
                walletId: player.walletId,
                role: "WINNER",
                amount: payoutPerWinner, // refund player's own stake
              };
            }

            const isWinner = player.team === gameData.winner;

            return {
              userId: player.id,
              walletId: player.walletId,
              role: isWinner ? "WINNER" : "LOSER",
              amount: isWinner ? payoutPerWinner : -payoutPerWinner,
            };
          },
        );

        const settledWager = {
          gameId: gameData.gameId,
          wagerId: `wager_${gameData.matchId}`,
          currency: financial.currency,
          participants: participants,
          settlement: {
            stakeAmount,
            platformFee,
            totalEscrowAmount: financial.stake,
            payoutAmount: totalPot,
          },
          gameOwner: {
            ownerUniqueId: gameData.developerId,
            platformFee,
            developerFee,
          },
        };

        const resultRegistered = await GameResult.create(gameData);

        if (resultRegistered) {
          const eventComplete =
            await wagerEventsPublisher.publishWagerSettled(settledWager);
          if (eventComplete) {
            return res.status(200).json({
              success: true,
              message: "Game result registered",
            });
          } else {
            await GameResult.destroy({
              where: {
                matchId: gameData.matchId,
              },
            });

            return res.status(400).json({
              success: false,
              message: "Failed to complete wager",
            });
          }
        } else {
          return res.status(400).json({
            success: false,
            message: "Failed to register game result",
          });
        }
      } else {
        return res.status(200).json({
          success: true,
          message: "Game result already registered",
        });
      }
    } else {
      return res.status(404).json({
        success: false,
        message: "Game session not found",
      });
    }
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(200).json({
        success: false,
        message: "Game result already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to register game result",
      errorMessage: error,
    });
  }
};
