import { DataTypes, Model } from "sequelize";
import { nexusWagerDatabase } from "../database/databaseConnection";

export type RESULT_PLAYER = any;

export type FINANCIAL = {
  stake: number;
  currency: string;
  winnerPayout: number;
  platformFee: number;
  developerFee: number;
};

export type GAME_RESULT = {
  id: string;
  matchId: string;
  winner: string;
  loser: string;
  isDraw: boolean;
  outcomeReason:string;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  roundsPlayed?: string;
  players: RESULT_PLAYER[];
  additionalGameData: Record<string, any>;
  playersPoints: Record<string, any>;
  developerId: string;
  gameId: string;
  title: string;
  genre: string;
  financial: FINANCIAL;
  timestamp: string;
  deviceType: string;
  platform: string;
};

class GameResult extends Model<GAME_RESULT> {}

GameResult.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },

    matchId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    winner: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },

    loser: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },

    isDraw: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    outcomeReason: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    startedAt: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    endedAt: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    durationMs: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },

    roundsPlayed: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    players: {
      type: DataTypes.JSON,
      allowNull: false,
    },

    additionalGameData: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    developerId: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    gameId: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    genre: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    financial: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    playersPoints: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    timestamp: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    deviceType: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    platform: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize: nexusWagerDatabase,
    tableName: "GameResult",
    modelName: "GameResult",
    timestamps: false,
  },
);

export default GameResult;
