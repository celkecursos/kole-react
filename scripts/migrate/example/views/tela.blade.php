<x-kole::botao rotulo="Salvar" severidade="secundario" :desabilitado="$ocupado" />
<x-kole::campo-texto rotulo="Nome" name="nome" />
<div class="lp-card minha-classe">
  <x-kole::componente-inventado />
</div>
<x-kole::avatar nome="Ana" />
<x-kole::pagina titulo="Painel">
  <form data-lp-confirmar="Remover?" class="lp-nao-movel"></form>
  <x-kole::paginacao :paginador="$users" :por-pagina="[10, 20]" />
  <x-kole::campo-marcacao aparencia="chave" obrigatorio />
</x-kole::pagina>
<x-kole::card titulo="Resumo">
  <x-slot:ferramentas><button>x</button></x-slot>
  <x-kole::status :severidade="$ativo ? 'ok' : 'neutral'" rotulo="Situação" />
  <x-slot name="rodape">pé</x-slot>
</x-kole::card>
<x-minha-caixa><x-slot:acoes>fica</x-slot></x-minha-caixa>
<x-kole::estrutura :ambiente="['rotulo' => 'Homologação']" versao="v1"><x-slot:rodape>pé</x-slot:rodape></x-kole::estrutura>
<x-kole::tabela><tr><td class="is-destaque">Ana</td></tr></x-kole::tabela>
<div class="is-destaque minha">fica</div>
