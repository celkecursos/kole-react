import { useState } from 'react';
import { Button, PageHeader, Loading, EmptyState, useConfirm, useToast } from '../../../src';
import { Bloco } from '../Bloco';
import { useT } from '../../i18n/useT';

export function PaginaNotificacoes() {
  const { t, tc } = useT();
  const toast = useToast();
  const confirmar = useConfirm();
  const [bloqueio, setBloqueio] = useState(false);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.notificacoes.titulo')} icon="bell" breadcrumb />

      <Bloco titulo={t('paginas.notificacoes.secoes.toasts')} descricao={t('paginas.notificacoes.textos.aparecemNoCantoE')}>
        <div className="demo-linha">
          <Button label={t('paginas.notificacoes.textos.sucesso')} severity="success" appearance="outline" onClick={() => toast.success(t('paginas.notificacoes.textos.registroSalvo'), t('paginas.notificacoes.textos.asAlteracoesForamGravadas'))} />
          <Button label={t('paginas.notificacoes.textos.informacao')} appearance="outline" onClick={() => toast.info(t('paginas.notificacoes.textos.sincronizando'))} />
          <Button label={t('paginas.notificacoes.textos.atencao')} severity="warning" appearance="outline" onClick={() => toast.warning(t('paginas.notificacoes.textos.sessaoExpiraEm5'))} />
          <Button label={t('paginas.notificacoes.textos.erro')} severity="danger" appearance="outline" onClick={() => toast.danger(t('paginas.notificacoes.textos.falhaAoSalvar'), t('paginas.notificacoes.textos.tenteNovamente'))} />
          <Button
            label={t('paginas.notificacoes.textos.semFecharSozinho')}
            severity="secondary"
            appearance="outline"
            onClick={() => toast.show({ severity: 'info', title: t('paginas.notificacoes.textos.importacaoEmAndamento'), detail: t('paginas.notificacoes.textos.fecheNoQuandoQuiser'), duration: 0 })}
          />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.notificacoes.secoes.confirmacoes')} descricao={t('paginas.notificacoes.textos.useconfirmacaoDevolveUmaPromise')}>
        <div className="demo-linha">
          <Button
            label={t('paginas.notificacoes.textos.confirmar')}
            severity="secondary"
            onClick={async () => {
              const ok = await confirmar({ title: t('paginas.notificacoes.textos.enviarPedidoAoCliente'), message: t('paginas.notificacoes.textos.oClienteRecebeO'), acceptLabel: tc('Enviar') });
              toast.info(ok ? t('paginas.notificacoes.textos.confirmado') : t('paginas.notificacoes.textos.cancelado'));
            }}
          />
          <Button
            label={t('paginas.notificacoes.textos.confirmarRemover')}
            icon="trash-2"
            severity="danger"
            appearance="outline"
            onClick={async () => toast.info((await confirmar.remove({ message: t('paginas.notificacoes.textos.fiatStradaQbx7h42') })) ? t('paginas.notificacoes.textos.removido') : t('paginas.notificacoes.textos.cancelado'))}
          />
          <Button
            label={t('paginas.notificacoes.textos.confirmarAvisar')}
            icon="info"
            severity="secondary"
            onClick={() => confirmar.notify({ title: t('paginas.notificacoes.textos.prazoEncerrado'), message: t('paginas.notificacoes.textos.oPeriodoDeRecursos'), severity: 'warning' })}
          />
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.notificacoes.secoes.carregandoBloqueante')} descricao={t('paginas.notificacoes.textos.cobreATelaInteira')}>
          <div>
            <Button
              label={t('paginas.notificacoes.textos.processar')}
              icon="refresh-cw"
              severity="secondary"
              onClick={() => {
                setBloqueio(true);
                setTimeout(() => setBloqueio(false), 1800);
              }}
            />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.notificacoes.secoes.estadoVazio')} descricao={t('paginas.notificacoes.textos.quandoAListaNao')}>
          <EmptyState title={t('paginas.notificacoes.textos.nenhumItemNoPedido')} description={t('paginas.notificacoes.textos.adicioneOsProdutosQue')}>
            <Button label={t('paginas.notificacoes.textos.adicionarItem')} icon="plus" onClick={() => toast.info(t('paginas.notificacoes.textos.adicionarItem'))} />
          </EmptyState>
        </Bloco>
      </div>

      {bloqueio && <Loading blocking message={t('paginas.notificacoes.textos.processando')} />}
    </div>
  );
}
