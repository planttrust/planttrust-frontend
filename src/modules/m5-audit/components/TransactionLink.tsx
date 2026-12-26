export function TransactionLink({ hash }: { hash: string }) {
  if (!/^[a-f0-9]{64}$/i.test(hash)) return <span className="font-mono break-all">{hash}</span>;

  return (
    <a
      className="font-mono break-all text-brand underline underline-offset-4"
      href={'https://testnet.xrpl.org/transactions/' + hash}
    >
      {hash}
      <span className="sr-only"> on the XRPL Testnet Explorer</span>
    </a>
  );
}
