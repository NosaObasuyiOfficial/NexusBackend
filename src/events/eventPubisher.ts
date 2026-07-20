import { randomUUID } from "crypto";
import { rabbitmqConfig } from "../rabbitmq/config";
import { rabbitMQConnectionManager } from "../rabbitmq/connection";
import {
  WagerSettledEvent,
  WagerParticipant,
  WagerSettlement,
  GameOwnerInfo,
  WagerInitParticipant,
  WagerInitEvent,
} from "./eventTypes";

interface PublishWagerSettledParams {
  gameId: string;
  wagerId: string;
  currency: string;
  participants: WagerParticipant[];
  settlement: WagerSettlement;
  gameOwner: GameOwnerInfo;
}

interface PublishWagerInitiateParams {
  gameId: string;
  wagerId: string;
  participants: WagerInitParticipant[];
}

export class WagerEventsPublisher {
  private readonly routingKey = "wager.settled";
  private readonly routingKeyWagerInitiate = "wager.balance.locked";

  async publishWagerSettled(params: PublishWagerSettledParams): Promise<any> {
    const event: WagerSettledEvent = {
      eventId: `evt_${randomUUID()}`,
      eventType: "WAGER_SETTLED",
      timestamp: new Date().toISOString(),
      gameId: params.gameId,
      wagerId: params.wagerId,
      currency: params.currency,
      participants: params.participants,
      settlement: params.settlement,
      gameOwner: params.gameOwner,
    };

    const success = await this.publish(this.routingKey, event);
    if (success) {
      return event.eventId;
    }
  }

  async publishInitiateWager(params: PublishWagerInitiateParams): Promise<any> {
    const event: WagerInitEvent = {
      eventId: `evt_${randomUUID()}`,
      eventType: "WAGER_BALANCE_LOCKED",
      timestamp: new Date().toISOString(),
      escrow_id: `escrow_${randomUUID()}`,
      gameId: params.gameId,
      wagerId: params.wagerId,
      participants: params.participants,
      reason: "WAGER",
      medata: {},
    };

    const success = await this.publish(this.routingKeyWagerInitiate, event);
    if (success) {
      return event.eventId;
    }
  }

  private async publish(
    routingKey: string,
    payload: unknown,
  ): Promise<boolean> {
    const channel = await rabbitMQConnectionManager.getChannel();
    const buffer = Buffer.from(JSON.stringify(payload));

    const published = channel.publish(
      rabbitmqConfig.exchange,
      routingKey,
      buffer,
      {
        persistent: true, // survive broker restarts
        contentType: "application/json",
        messageId: (payload as any).eventId,
        timestamp: Date.now(),
      },
    );

    if (!published) {
      // Buffer is full — wait for 'drain' before you can publish again.
      // In practice with a reasonably sized queue this is rare, but worth logging.
      console.warn("[RabbitMQ] publish buffer full, message queued internally");
    }

    return published;
  }
}

export const wagerEventsPublisher = new WagerEventsPublisher();
