import { describe, expect, it } from 'vitest';
import { verifyFigureAssetV2 } from '../src/v2-asset-guard.js';

describe('dsh-image-integrity v2 pixel bomb guard and sha256 manifest', () => {
  it('rejects >64MP images and hashes valid figures', () => {
    expect(
      verifyFigureAssetV2({ id: 'fig1', width: 10000, height: 10000, bytes: new Uint8Array([1, 2]) }).ok,
    ).toBe(false);
    const ok = verifyFigureAssetV2({ id: 'fig2', width: 2000, height: 1500, bytes: new Uint8Array([1, 2]) });
    expect(ok.ok).toBe(true);
    expect(ok.sha256).toHaveLength(64);
  });
});
