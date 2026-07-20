export type EventType = 'WAGER_SETTLED';
export type ParticipantRole = 'WINNER' | 'LOSER';

export interface WagerParticipant {
  userId: string;      // unique_id of the player
  walletId: string;
  role: ParticipantRole;
  amount: number;       // positive for winner, negative for loser
}

export interface WagerInitParticipant {
  userId: string;   
  walletId: string;
  amount: number;    
}

export interface WagerSettlement {
  stakeAmount: number;
  platformFee: number;
  totalEscrowAmount: number;
  payoutAmount: number;
}

export interface GameOwnerInfo {
  ownerUniqueId: string; // unique_id of the developer
  platformFee: number;
  developerFee: number;
}

export interface WagerSettledEvent {
  eventId: string;
  eventType: 'WAGER_SETTLED';
  timestamp: string;
  gameId: string;
  wagerId: string;
  currency: string;
  participants: WagerParticipant[];
  settlement: WagerSettlement;
  gameOwner: GameOwnerInfo;
}

export interface WagerInitEvent {
  eventId: string;
  eventType: 'WAGER_BALANCE_LOCKED';
  timestamp: string;
  escrow_id: string;
  gameId: string;
  wagerId: string;
  participants: WagerInitParticipant[];
  reason: string;
  medata: any;
}