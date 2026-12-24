#[test_only]
module kivora_deposit::deposit_tests;

use kivora_deposit::deposit::{Self, Deposit, Ledger, ReleaseCap};
use std::unit_test::assert_eq;
use sui::coin::{Self, Coin};
use sui::sui::SUI;
use sui::test_scenario as ts;

const KIVORA: address = @0xb706efd81a0547522a3c07969f780a74960212891a51fc3dcf22d1ffe0121ff8;
const ADA: address = @0xADA;
const EVE: address = @0xE4E;
const CLAIM: vector<u8> = x"000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";

fun begin(): ts::Scenario {
    // Whoever publishes it, only Kivora's own address gets the cap.
    let mut s = ts::begin(EVE);
    deposit::init_for_testing(s.ctx());
    s
}

fun put(s: &mut ts::Scenario, who: address, amount: u64) {
    s.next_tx(who);
    let c = coin::mint_for_testing<SUI>(amount, s.ctx());
    let mut l = s.take_shared<Ledger>();
    l.put_down(c, b"Walrus".to_string(), CLAIM, s.ctx());
    ts::return_shared(l);
}

#[test]
fun all_of_it_comes_back_to_the_player_years_later() {
    let mut s = begin();
    put(&mut s, ADA, 500);
    // Five years pass.
    s.later_epoch(5 * 365 * 86_400_000, KIVORA);
    let cap = s.take_from_sender<ReleaseCap>();
    let d = s.take_shared<Deposit<SUI>>();
    assert_eq!(d.player(), ADA);
    assert_eq!(d.amount(), 500);
    assert_eq!(d.claim(), CLAIM);
    assert_eq!(d.course(), b"Walrus".to_string());
    cap.give_back(d, s.ctx());
    s.return_to_sender(cap);
    s.next_tx(ADA);
    let c = s.take_from_sender<Coin<SUI>>();
    assert_eq!(c.value(), 500);
    s.return_to_sender(c);
    // Kivora kept nothing, and the deposit is gone.
    assert!(!ts::has_most_recent_for_address<Coin<SUI>>(KIVORA));
    assert!(!ts::has_most_recent_shared<Deposit<SUI>>());
    let l = s.take_shared<Ledger>();
    assert!(l.used(CLAIM));
    ts::return_shared(l);
    s.end();
}

#[test]
fun the_publisher_gets_no_cap() {
    let mut s = begin();
    s.next_tx(EVE);
    assert!(!s.has_most_recent_for_sender<ReleaseCap>());
    s.end();
}

#[test, expected_failure(abort_code = deposit::ENothing)]
fun an_empty_deposit_is_refused() {
    let mut s = begin();
    put(&mut s, ADA, 0);
    abort 0
}

#[test, expected_failure(abort_code = deposit::EBadClaim)]
fun a_short_claim_is_refused() {
    let mut s = begin();
    s.next_tx(ADA);
    let mut l = s.take_shared<Ledger>();
    l.put_down(coin::mint_for_testing<SUI>(5, s.ctx()), b"Walrus".to_string(), b"short", s.ctx());
    abort 0
}

#[test, expected_failure(abort_code = sui::derived_object::EObjectAlreadyExists)]
fun a_claim_works_once_even_after_the_coins_went_back() {
    let mut s = begin();
    put(&mut s, ADA, 500);
    s.next_tx(KIVORA);
    let cap = s.take_from_sender<ReleaseCap>();
    cap.give_back(s.take_shared<Deposit<SUI>>(), s.ctx());
    s.return_to_sender(cap);
    put(&mut s, ADA, 500);
    abort 0
}
