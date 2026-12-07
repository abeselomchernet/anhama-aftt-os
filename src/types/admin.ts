export interface AdminDeviceAndTokenSession {
  readonly id: string;
  readonly sessionKind: 'OFFLINE_TABLET_KEY' | 'VERIFICATION_ROOM_TOKEN';
  readonly assignedActorOrAudience: string;
  readonly tenantScopeId: string;
  readonly status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  readonly lastSeenOrVerifiedIso: string;
  readonly expiresAtIso: string;
  readonly tokenHint?: string;
  readonly revokedByAdminId?: string;
  readonly revocationReason?: string;
}

export interface VerificationRoomPacket {
  readonly tokenId: string;
  readonly audienceLabel: string;
  readonly scopeLabel: string;
  readonly expiresAtIso: string;
  readonly status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  readonly includedPermitIds: readonly string[];
  readonly includedShipmentIds: readonly string[];
  readonly watermarkText: string;
}
