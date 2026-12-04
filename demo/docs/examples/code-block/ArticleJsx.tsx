import { ArticleContent } from '../../../../src';

export default function Example() {
  return (
    <div data-demo-highlight>
      <ArticleContent>
        <p>Em JSX, cada pre com code vira um CodeBlock:</p>
        <pre>
          <code className="language-js">{"const total = items.reduce((sum, item) => sum + item.price, 0);"}</code>
        </pre>
      </ArticleContent>
    </div>
  );
}
