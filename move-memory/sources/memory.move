/// The lock on what Kivo remembers about a player.
///
/// A player's memory is encrypted with Seal in their own browser, and the locked file goes on Walrus.
/// Seal's key servers run `seal_approve` before they hand out a key. It passes for one wallet only.
/// This package was published without an upgrade cap, so nobody can change the rule. Not even Kivora.
module kivora_memory::memory;

#[error]
const ENotYours: vector<u8> = b"Only the wallet that locked this memory can open it";

/// `id` is the address of the wallet the memory belongs to.
entry fun seal_approve(id: vector<u8>, ctx: &TxContext) {
    assert!(id == ctx.sender().to_bytes(), ENotYours);
}

#[test_only]
public fun try_open(id: vector<u8>, ctx: &TxContext) { seal_approve(id, ctx) }
