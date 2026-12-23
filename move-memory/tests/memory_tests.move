#[test_only]
module kivora_memory::memory_tests;

use kivora_memory::memory;
use sui::test_scenario;

const HELEN: address = @0xA;
const THIEF: address = @0xB;

#[test]
fun the_owner_can_open_it() {
    let mut s = test_scenario::begin(HELEN);
    memory::try_open(HELEN.to_bytes(), s.ctx());
    s.end();
}

#[test, expected_failure(abort_code = memory::ENotYours)]
fun nobody_else_can() {
    let mut s = test_scenario::begin(THIEF);
    memory::try_open(HELEN.to_bytes(), s.ctx());
    abort
}

#[test, expected_failure(abort_code = memory::ENotYours)]
fun a_longer_name_does_not_pass() {
    let mut s = test_scenario::begin(HELEN);
    let mut id = HELEN.to_bytes();
    id.push_back(0);
    memory::try_open(id, s.ctx());
    abort
}

#[test, expected_failure(abort_code = memory::ENotYours)]
fun an_empty_name_does_not_pass() {
    let mut s = test_scenario::begin(HELEN);
    memory::try_open(vector[], s.ctx());
    abort
}
