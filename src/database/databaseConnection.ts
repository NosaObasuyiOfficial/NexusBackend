import { Sequelize } from 'sequelize'
import dotenv from 'dotenv'

dotenv.config()

const { DATABASE_URL } = process.env

export const nexusWagerDatabase = new Sequelize(
  DATABASE_URL!,
  {
    dialect: "mysql",
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  }
);
