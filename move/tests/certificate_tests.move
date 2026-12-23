#[test_only]
module kivora::certificate_tests;

use kivora::certificate::{Self, Book, Certificate, IssuerCap};
use sui::clock;
use sui::test_scenario::{Self as ts, Scenario};

const KIVORA: address = @0xA;
const ADA: address = @0xB;
const BEN: address = @0xC;

fun start(): Scenario {
    let mut s = ts::begin(KIVORA);
    certificate::init_for_testing(s.ctx());
    s
}

fun claim(n: u8): vector<u8> { vector::tabulate!(32, |_| n) }

fun give(s: &mut Scenario, c: vector<u8>, to: address) {
    s.next_tx(KIVORA);
    let cap = s.take_from_sender<IssuerCap>();
    let mut book = s.take_shared<Book>();
    let mut time = clock::create_for_testing(s.ctx());
    if (time.timestamp_ms() < 1_000) time.set_for_testing(1_000);
    cap.issue(&mut book, c, b"Seal".to_string(), b"Ada".to_string(), b"Beginner".to_string(), to, &time, s.ctx());
    time.destroy_for_testing();
    ts::return_shared(book);
    s.return_to_sender(cap);
}

#[test]
fun a_player_gets_what_they_earned() {
    let mut s = start();
    give(&mut s, claim(1), ADA);
    s.next_tx(ADA);
    let c = s.take_from_sender<Certificate>();
    assert!(c.number() == 1 && c.course() == b"Seal".to_string() && c.player() == b"Ada".to_string());
    assert!(c.level() == b"Beginner".to_string() && c.finished_ms() == 1_000);
    let book = s.take_shared<Book>();
    assert!(book.find(claim(1)) == option::some(object::id(&c)) && book.find(claim(2)).is_none());
    ts::return_shared(book);
    s.return_to_sender(c);
    s.end();
}

#[test]
fun numbers_go_up() {
    let mut s = start();
    give(&mut s, claim(1), ADA);
    give(&mut s, claim(2), BEN);
    s.next_tx(BEN);
    let c = s.take_from_sender<Certificate>();
    assert!(c.number() == 2);
    s.return_to_sender(c);
    s.end();
}

#[test, expected_failure(abort_code = certificate::EAlreadyIssued)]
fun nobody_gets_the_same_one_twice() {
    let mut s = start();
    give(&mut s, claim(1), ADA);
    give(&mut s, claim(1), BEN);
    s.end();
}

#[test, expected_failure(abort_code = certificate::EAlreadyIssued)]
fun throwing_it_away_does_not_free_the_claim() {
    let mut s = start();
    give(&mut s, claim(1), ADA);
    s.next_tx(ADA);
    s.take_from_sender<Certificate>().burn();
    give(&mut s, claim(1), ADA);
    s.end();
}

#[test, expected_failure(abort_code = certificate::EBadClaim)]
fun a_short_claim_is_refused() {
    let mut s = start();
    give(&mut s, b"short", ADA);
    s.end();
}

#[test, expected_failure(abort_code = ts::EEmptyInventory)]
fun a_player_has_no_issuer_cap() {
    let mut s = start();
    s.next_tx(ADA);
    let cap = s.take_from_sender<IssuerCap>();
    s.return_to_sender(cap);
    s.end();
}

#[test, expected_failure(abort_code = certificate::EWrongVersion)]
fun old_code_stops_after_an_upgrade() {
    let mut s = start();
    s.next_tx(KIVORA);
    let mut book = s.take_shared<Book>();
    book.set_version_for_testing(2);
    ts::return_shared(book);
    give(&mut s, claim(1), ADA);
    s.end();
}

#[test, expected_failure(abort_code = certificate::ENotNewer)]
fun the_book_cannot_be_moved_back() {
    let mut s = start();
    s.next_tx(KIVORA);
    let cap = s.take_from_sender<IssuerCap>();
    let mut book = s.take_shared<Book>();
    cap.migrate(&mut book);
    ts::return_shared(book);
    s.return_to_sender(cap);
    s.end();
}
