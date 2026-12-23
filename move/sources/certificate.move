/// Course certificates for Kivora. Each one stays with the player who earned it:
/// it can't be sold or passed on, and there's one for each player and course.
module kivora::certificate;

use std::string::String;
use sui::clock::Clock;
use sui::event;
use sui::package;
use sui::table::{Self, Table};

const VERSION: u64 = 1;
/// A claim is a SHA-256 hash, so a player's account never appears on Sui.
const CLAIM_LENGTH: u64 = 32;

#[error]
const EWrongVersion: vector<u8> = b"This version of the package is no longer used";
#[error]
const EAlreadyIssued: vector<u8> = b"This player already has a certificate for this course";
#[error]
const EBadClaim: vector<u8> = b"A claim must be 32 bytes";
#[error]
const ENotNewer: vector<u8> = b"The book is already on this version";

public struct CERTIFICATE has drop {}

/// Proof that somebody finished a course. It has `key` but not `store`, so only this module could move it, and it never does.
public struct Certificate has key {
    id: UID,
    /// 1 for the first certificate ever issued, then 2, and so on.
    number: u64,
    course: String,
    player: String,
    level: String,
    finished_ms: u64,
}

/// Whoever holds this can issue certificates. Kivora's server does, after checking that the course is finished.
public struct IssuerCap has key, store { id: UID }

/// Every claim that has been used, so nobody gets the same certificate twice.
public struct Book has key {
    id: UID,
    version: u64,
    issued: Table<vector<u8>, ID>,
}

public struct Issued has copy, drop {
    certificate: ID,
    number: u64,
    course: String,
    to: address,
}

fun init(witness: CERTIFICATE, ctx: &mut TxContext) {
    package::claim_and_keep(witness, ctx);
    transfer::transfer(IssuerCap { id: object::new(ctx) }, ctx.sender());
    transfer::share_object(Book { id: object::new(ctx), version: VERSION, issued: table::new(ctx) });
}

/// Gives a player their certificate.
public fun issue(
    _: &IssuerCap,
    book: &mut Book,
    claim: vector<u8>,
    course: String,
    player: String,
    level: String,
    to: address,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    assert!(book.version == VERSION, EWrongVersion);
    assert!(claim.length() == CLAIM_LENGTH, EBadClaim);
    assert!(!book.issued.contains(claim), EAlreadyIssued);
    let certificate = Certificate {
        id: object::new(ctx),
        number: book.issued.length() + 1,
        course,
        player,
        level,
        finished_ms: clock.timestamp_ms(),
    };
    let id = object::id(&certificate);
    book.issued.add(claim, id);
    event::emit(Issued { certificate: id, number: certificate.number, course, to });
    transfer::transfer(certificate, to);
}

/// The owner can throw a certificate away. The claim stays used, so it can't be issued again.
public fun burn(certificate: Certificate) {
    let Certificate { id, .. } = certificate;
    id.delete();
}

/// After an upgrade, this moves the book on, so the old code stops working.
public fun migrate(_: &IssuerCap, book: &mut Book) {
    assert!(book.version < VERSION, ENotNewer);
    book.version = VERSION;
}

public fun number(c: &Certificate): u64 { c.number }

public fun course(c: &Certificate): String { c.course }

public fun player(c: &Certificate): String { c.player }

public fun level(c: &Certificate): String { c.level }

public fun finished_ms(c: &Certificate): u64 { c.finished_ms }

/// The certificate for a claim, if there is one.
public fun find(book: &Book, claim: vector<u8>): Option<ID> {
    if (book.issued.contains(claim)) option::some(book.issued[claim]) else option::none()
}

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) { init(CERTIFICATE {}, ctx) }

#[test_only]
public fun set_version_for_testing(book: &mut Book, version: u64) { book.version = version }
