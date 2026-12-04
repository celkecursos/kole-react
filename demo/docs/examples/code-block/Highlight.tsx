import { CodeBlock } from '../../../../src';

const php = `// total do pedido
public function total(Order $order): float
{
    return $order->items->sum(fn ($item) => $item->price * 2);
}`;

const js = `const response = await fetch('/api/orders');
if (response.ok) {
  console.log(await response.json());
}`;

export default function Example() {
  return (
    <div className="demo-stack" data-demo-highlight>
      <CodeBlock language="php" code={php} />
      <CodeBlock language="js" code={js} />
    </div>
  );
}
