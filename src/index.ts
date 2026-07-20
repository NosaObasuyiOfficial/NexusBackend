import express from "express";
import dotenv from "dotenv";
import logger from "morgan";
import cors from "cors";
import { nexusWagerDatabase } from "./database/databaseConnection";
import sdkRoutes from "./routes/sdk_routes";
import { readyCloudinary } from "./database/gameFileBucket";
import { rabbitMQConnectionManager } from './rabbitmq/connection';
import { sdkApiKeyMiddleware } from "./middleware/sdkApiKey";

dotenv.config();

const { PORT } = process.env;
const app = express();

app.use(cors());
app.use(express.json());
app.use(logger("dev"));
app.use(express.urlencoded({ extended: false }));

app.use("/sdk", sdkApiKeyMiddleware, sdkRoutes);

async function bootstrap() {
  try {
    await nexusWagerDatabase.sync();
    console.log("SDK Database is ready!");
    readyCloudinary();

    await rabbitMQConnectionManager.connect();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

bootstrap();

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await rabbitMQConnectionManager.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await rabbitMQConnectionManager.close();
  process.exit(0);
});