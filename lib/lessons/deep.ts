// Pages for people who already build. They replace the plain ones; the quiz stays the same.
// Facts checked against docs.sui.io on 23 December 2026.
import type { Idea } from "../course.ts";

export const DEEP: Record<string, Idea[]> = {
  "what-is-sui": [
    { title: "State is a set of objects", text: "There's no account balance table at the centre. State is a map from ID to a versioned, typed object. A transaction lists its input objects up front, so the scheduler knows the conflicts before it runs anything." },
    { title: "Stake decides who validates", text: "Delegated proof of stake. The validator set and voting power are fixed for an epoch of about 24 hours, then change over. SUI pays gas, backs stake and circulates as money, with a cap of 10 billion. Walrus storage is paid in WAL, not SUI." },
    { title: "Parallel by default", tag: "Why it works this way", text: "Transactions with disjoint inputs execute at the same time. Throughput therefore depends on how you design your objects. One hot shared object can undo it all." },
  ],
  objects: [
    { title: "Address-owned takes the fast path", text: "One address can use it, the sender names the exact version, and there's no contention. Lowest latency. The version goes up on every write, and the old reference is dead." },
    { title: "Shared goes through consensus", text: "Anyone can pass it in, so consensus assigns the version and orders the writes. Your Move code must do the authorising, with a capability or a sender check. Heavy writes to one object cost you throughput." },
    { title: "Immutable, wrapped and party", text: "Immutable objects have no owner and any number of readers. Published packages work this way. Wrapped objects live inside another and can't be used by ID. Party objects have one owner but are ordered by consensus, so you can have several transactions in flight." },
    { title: "The design rule", tag: "Why it works this way", text: "Default to address-owned. Share only what truly has many writers, such as a market or a pool. Splitting one shared object into many is often the biggest speed-up you'll get." },
  ],
  agreement: [
    { title: "Mysticeti orders the work", text: "A DAG-based protocol. Validators propose blocks in parallel and vote on validity as they go. The commit gives every honest validator the same order, with no single leader to wait for." },
    { title: "Certified effects are finality", text: "Validators execute deterministically and acknowledge the same effects digest. A quorum of those acknowledgements makes it irreversible, typically 400 to 700 ms after you submit. Voting power is by stake, and a quorum is more than two thirds." },
    { title: "Checkpoints come after", text: "Checkpoints are built from consensus commits and signed by a quorum. They're the permanent record that indexers read. Don't wait for one to show success: certified effects are enough. A node can lag behind for a few seconds, though, so a missing read isn't a failed write." },
  ],
  zklogin: [
    { title: "What the address is made of", text: "The issuer, the app's audience, the user's subject ID and a salt. Change the app's client ID and the same Google user gets a different address." },
    { title: "The nonce ties login to key", text: "You make an ephemeral key pair and put its public key and a max epoch into the OAuth nonce. The provider signs a JWT containing that nonce, which links this login to that key until the epoch passes." },
    { title: "The proof goes on Sui, not the JWT", text: "A prover turns the JWT into a zero-knowledge proof. Each transaction carries the ephemeral signature, the proof inputs and the max epoch. Treat the JWT and the proof as secrets, and never log them." },
    { title: "The salt is yours to run", tag: "Why it works this way", text: "It hides the link between the login and the address, and it acts as a second factor: a stolen Google account alone can't sign. A service such as Enoki can store it, or you can. Either way, plan the backup first." },
  ],
  gas: [
    { title: "The formula", text: "Net fee = computation units x gas price + storage units x storage price - rebate. Storage is 100 units a byte. Prices are in MIST, a billionth of a SUI." },
    { title: "Computation comes in buckets", text: "The smallest is 1,000 units, then 5,000, 10,000, 20,000 and up to 5 million, where the transaction aborts. Shaving a few instructions changes nothing unless you drop a bucket." },
    { title: "The rebate is 99.99%", text: "Delete an object and almost all of its storage fee returns to whoever pays the gas. So deleting can cost less than nothing. Build a way to clean up old objects into your design." },
    { title: "Reference price and sponsors", text: "Each epoch, validators submit their lowest price, and the protocol takes the one at two thirds of the stake. Tips are optional. A sponsor can sign as the gas owner, and transfers of certain stablecoins have had no gas fee since May 2026." },
  ],
  ptbs: [
    { title: "Seven commands", text: "MoveCall, TransferObjects, SplitCoins, MergeCoins, MakeMoveVec, Publish and Upgrade. You can chain over 1,000 of them under one signature." },
    { title: "Results flow forward", text: "Arguments are GasCoin, Input(i), Result(i) or NestedResult(i, j). A command can only use results from an earlier one. That lets you pass a value between packages that know nothing about each other.", code: "const [coin] = tx.splitCoins(tx.gas, [100]);\nconst ticket = tx.moveCall({\n  target: `${PKG}::shop::buy`,\n  arguments: [tx.object(SHOP), coin],\n});\ntx.transferObjects([ticket], friend);" },
    { title: "Atomic across packages", tag: "Why it works this way", text: "Every command succeeds or none do. You get flash loans and multi-step swaps without writing a contract to hold the pieces together." },
  ],
};
