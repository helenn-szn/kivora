/// Course deposits for Kivora. A player puts coins down, and gets every one of them back for finishing.
/// There's no deadline, and there's no way out of here for the coins except back to the player who put them in.
/// It's published so that nobody can change it, Kivora included.
module kivora_deposit::deposit;

use std::string::String;
use sui::balance::Balance;
use sui::coin::Coin;
use sui::derived_object;
use sui::event;

/// Kivora's server, which says when a course is finished and pays the fee for giving the coins back.
const KIVORA: address = @0xb706efd81a0547522a3c07969f780a74960212891a51fc3dcf22d1ffe0121ff8;
/// A claim is a SHA-256 hash of the player's account and the course, so the account itself never appears on Sui.
const CLAIM_LENGTH: u64 = 32;

#[error]
const ENothing: vector<u8> = b"There are no coins in this deposit";
#[error]
const EBadClaim: vector<u8> = b"A claim must be 32 bytes";

/// Lets Kivora give a deposit back. It can't send the coins anywhere else.
public struct ReleaseCap has key { id: UID }

/// Every claim that was ever used. It holds no coins. Each deposit's ID is worked out from this and its claim, so a
/// deposit can always be found again, and there can only ever be one for each player and course.
public struct Ledger has key { id: UID }

/// One player's coins for one course.
public struct Deposit<phantom T> has key {
    id: UID,
    /// Who put the coins in, and the only address they can go to.
    player: address,
    course: String,
    claim: vector<u8>,
    coins: Balance<T>,
}

public struct PutDown has copy, drop { deposit: ID, player: address, course: String, amount: u64 }

public struct GivenBack has copy, drop { deposit: ID, player: address, course: String, amount: u64 }

fun init(ctx: &mut TxContext) {
    transfer::transfer(ReleaseCap { id: object::new(ctx) }, KIVORA);
    transfer::share_object(Ledger { id: object::new(ctx) });
}

/// Puts coins down for a course. They're held for whoever signs this.
public fun put_down<T>(ledger: &mut Ledger, coins: Coin<T>, course: String, claim: vector<u8>, ctx: &mut TxContext) {
    assert!(coins.value() > 0, ENothing);
    assert!(claim.length() == CLAIM_LENGTH, EBadClaim);
    let d = Deposit { id: derived_object::claim(&mut ledger.id, claim), player: ctx.sender(), course, claim, coins: coins.into_balance() };
    event::emit(PutDown { deposit: object::id(&d), player: d.player, course, amount: d.coins.value() });
    transfer::share_object(d);
}

/// Sends all of it back to the player.
public fun give_back<T>(_: &ReleaseCap, d: Deposit<T>, ctx: &mut TxContext) {
    let Deposit { id, player, course, claim: _, coins } = d;
    event::emit(GivenBack { deposit: id.to_inner(), player, course, amount: coins.value() });
    id.delete();
    transfer::public_transfer(coins.into_coin(ctx), player);
}

/// Whether this claim was ever used, even if the coins have gone back since.
public fun used(ledger: &Ledger, claim: vector<u8>): bool { derived_object::exists(&ledger.id, claim) }

public fun player<T>(d: &Deposit<T>): address { d.player }

public fun course<T>(d: &Deposit<T>): String { d.course }

public fun claim<T>(d: &Deposit<T>): vector<u8> { d.claim }

public fun amount<T>(d: &Deposit<T>): u64 { d.coins.value() }

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) { init(ctx) }
