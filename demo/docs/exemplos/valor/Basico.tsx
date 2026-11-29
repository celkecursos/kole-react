import { HideAmountsButton, AmountsProvider, Money } from '../../../../src';

export default function Example() {
  return (
    // everything inside the provider obeys the eye
    <AmountsProvider>
      <div className="demo-pilha">
        <div className="demo-linha">
          <Money value={48110.91} size="accent" />
          <HideAmountsButton />
        </div>
        <div className="demo-linha">
          <Money value={8900} type="income" strong />
          <Money value={2200} type="expense" strong />
          <Money value={800} type="neutral" />
          <Money value={-312.4} colorize />
          <Money value={1250000} compact />
          <Money value={189} strikethrough />
        </div>
      </div>
    </AmountsProvider>
  );
}
