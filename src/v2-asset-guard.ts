import { createHash } from 'node:crypto';

export const MAX_IMAGE_MEGAPIXELS = 64;

/**
 * Guards against >64MP pixel bombs and produces a SHA-256 content digest for REP v1 figure manifests.
 */
export function verifyFigureAssetV2(input: {
  id: string;
  width: number;
  height: number;
  bytes: Uint8Array;
}): { ok: boolean; sha256: string; reason?: string } {
  const sha256 = createHash('sha256').update(input.bytes).digest('hex');
  const mp = (input.width * input.height) / 1_000_000;
  if (mp > MAX_IMAGE_MEGAPIXELS) {
    return { ok: false, sha256, reason: `pixel_bomb:${mp.toFixed(1)}MP>${MAX_IMAGE_MEGAPIXELS}MP` };
  }
  return { ok: true, sha256 };
}
