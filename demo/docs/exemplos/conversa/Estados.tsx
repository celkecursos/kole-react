import { Message } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-pilha-p">
      <Message author="user" name="Você" state="sending">
        Mensagem ainda sendo enviada
      </Message>
      <Message author="assistant" name="Assistente" avatar state="error" error="O serviço demorou demais para responder." onRetry={() => undefined}>
        Começo de resposta que parou no meio
      </Message>
      <Message author="system">Ana Pereira entrou na conversa</Message>
    </div>
  );
}
