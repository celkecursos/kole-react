import { ArticleContent } from '../../../../src';

// the text as an editor saves it (already sanitized by the app)
const html = `<p>O HTML salvo por um editor vem com <code>pre</code> e a classe da linguagem. O kole monta a barra com a linguagem e o Copiar:</p>
<pre class="language-php"><code class="language-php">Route::get('/pedidos', [OrderController::class, 'index'])-&gt;name('orders.index');</code></pre>
<p>Sem linguagem, o <code>pre</code> ganha só o Copiar:</p>
<pre>npm run build</pre>`;

export default function Example() {
  return (
    <div data-demo-highlight>
      <ArticleContent html={html} />
    </div>
  );
}
