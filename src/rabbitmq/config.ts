import dotenv from "dotenv";

dotenv.config();

export const rabbitmqConfig = {
  host: process.env.RABBITMQ_HOST ?? 'localhost',
  port: Number(process.env.RABBITMQ_PORT ?? 5672),
  username: process.env.RABBITMQ_USERNAME ?? 'guest',
  password: process.env.RABBITMQ_PASSWORD ?? 'guest',
  vhost: process.env.RABBITMQ_VHOST ?? '/',
  exchange: process.env.RABBITMQ_EXCHANGE ?? 'wager-events',
};

export function getRabbitMQUrl(): string {
  const { host, port, username, password, vhost } = rabbitmqConfig;
  const encodedVhost = encodeURIComponent(vhost);
  return `amqp://${username}:${password}@${host}:${port}/${encodedVhost}`;
}