import amqp, { ChannelModel, Channel } from "amqplib";
import { getRabbitMQUrl, rabbitmqConfig } from "./config";

class RabbitMQConnectionManager {
  private connectionModel: ChannelModel | null = null;
  private channel: Channel | null = null;
  private connecting: Promise<void> | null = null;
  private reconnectDelayMs = 2000;

  async connect(): Promise<void> {
    if (this.channel) return;
    if (this.connecting) return this.connecting;

    this.connecting = this._connect();
    try {
      await this.connecting;
    } finally {
      this.connecting = null;
    }
  }

  private async _connect(): Promise<void> {
    const url = getRabbitMQUrl();
    const connectionModel = await amqp.connect(url);
    const channel = await connectionModel.createChannel();

    await channel.assertExchange(rabbitmqConfig.exchange, "topic", {
      durable: true,
    });

    connectionModel.on("error", (err) => {
      console.error("[RabbitMQ] connection error:", err.message);
    });

    connectionModel.on("close", () => {
      console.warn("[RabbitMQ] connection closed, reconnecting...");
      this.connectionModel = null;
      this.channel = null;
      setTimeout(
        () => this.connect().catch(console.error),
        this.reconnectDelayMs,
      );
    });

    this.connectionModel = connectionModel;
    this.channel = channel;
    console.log("[RabbitMQ] connected and channel ready");
  }

  async getChannel(): Promise<Channel> {
    if (!this.channel) {
      await this.connect();
    }
    return this.channel!;
  }

  async close(): Promise<void> {
    await this.channel?.close();
    await this.connectionModel?.close();
    this.channel = null;
    this.connectionModel = null;
  }
}

export const rabbitMQConnectionManager = new RabbitMQConnectionManager();
