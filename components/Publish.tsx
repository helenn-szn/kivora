"use client";
import dynamic from "next/dynamic";

// Wallets only exist in the browser, so this loads there.
const Step = dynamic(() => import("./PublishStep.tsx"), { ssr: false, loading: () => <button className="btn light" disabled>Getting it ready…</button> });

/** Where the team puts the deposit code on Testnet, once. It goes away after that. */
export const Publish = () => (
  <section className="commit main">
    <div className="cin">
      <h1>Publish the deposit on Testnet</h1>
      <ol>
        <li><b>What</b>The small program that holds deposits and gives them back.</li>
        <li><b>Locked</b>Once it&apos;s up, nobody can change it. That includes us.</li>
        <li><b>Cost</b>Free practice coins only. No real money.</li>
      </ol>
      <Step />
    </div>
  </section>
);
