import { CodeBlock } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-stack">
      <CodeBlock language="php" code="$total = $order->items->sum(fn ($item) => $item->price * $item->quantity);" />
      <CodeBlock language="sql" copyable={false} code="select id, name from customers where active = 1 order by name;" />
      <CodeBlock
        language="bash"
        wrapLines
        code="php artisan migrate --force && php artisan config:cache && php artisan route:cache && php artisan view:cache && php artisan queue:restart"
      />
    </div>
  );
}
