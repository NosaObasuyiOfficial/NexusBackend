import { DataTypes, Model } from "sequelize";
import { nexusWagerDatabase } from "../database/databaseConnection";

export type GAME = {
  id: string;
  gameId: string;
  developerId: string;
  title: string;
  genre: string;
  description: string;
  thumbnail: string;
  file: string;
  engine: string;
  minPlayers: number;
  maxPlayers: number;
  skillTierRange: Record<string, any> | null;
  minEntryFee: number;
  maxEntryFee: number;
  matchTimeOutSeconds: number;
  registrationStep: number;
  gracePeriod: number;
  platformCommission: number;
  developerCommission: number;
  reconnectTimeout: number;
  isCompleted: boolean;
  createdAt: Date;
};

class Game extends Model<GAME> {
  gameId: any;
}

Game.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },

    gameId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    developerId: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },

    genre: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: "",
    },

    thumbnail: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },

    file: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },

    engine: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },

    minPlayers: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    maxPlayers: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    skillTierRange: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    minEntryFee: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    maxEntryFee: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    matchTimeOutSeconds: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    registrationStep: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },

    gracePeriod: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    platformCommission: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    developerCommission: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    reconnectTimeout: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    isCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize: nexusWagerDatabase,
    tableName: "GameData",
    modelName: "GameData",
    timestamps: false,
  },
);

export default Game;
