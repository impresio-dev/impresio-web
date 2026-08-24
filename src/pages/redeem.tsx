import { ComingSoon } from '@/components/coming-soon';
import { Coins } from 'lucide-react';

export default function RedeemPage() {
  return (
    <ComingSoon
      icon={Coins}
      title="Redeem Points for IMPRO Token"
      tagline="Your ledger points are on-chain-anchored proof of what you've earned. The next step is a real IMPRO token you can redeem them for, planned to launch on Robinhood Chain."
      points={[
        'Your finalized (cleared) balance will be redeemable 1:1 into IMPRO once the token contract is live; pending balances stay locked until an epoch settles, exactly like today.',
        'Redemption will require a bound wallet (already supported today under Wallet) and a minimum trust score, so farmed accounts can\'t cash out.',
        'Every redemption will be published to the public Pool/Ledger history for full transparency: no off-chain, invisible payouts.',
        'Until launch, your points keep accruing normally: nothing about how you earn today changes.',
      ]}
    />
  );
}
