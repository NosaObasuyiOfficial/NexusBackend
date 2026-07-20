import { DataTypes, Model } from "sequelize";
import { nexusWagerDatabase } from "../database/databaseConnection";

export type PLAYER = {
  id: string;
  username: string;
};

export type MATCH = {
  id: string;
  matchId: string;
  gameId: string;
  developerId: string;
  title: string;
  genre: string;
  totalStake: number;
  currency: string;
  players: PLAYER[];
  createdAt: Date;
};

class GameSession extends Model<MATCH> {}

GameSession.init(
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

    gameId: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    developerId: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    genre: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    totalStake: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    currency: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    players: {
      type: DataTypes.JSON,
      allowNull: false,
    },

    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize: nexusWagerDatabase,
    tableName: "GameSession",
    modelName: "GameSession",
    timestamps: false,
  },
);

export default GameSession;
