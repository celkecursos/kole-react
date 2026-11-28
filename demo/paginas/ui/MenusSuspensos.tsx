import { useState } from 'react';
import {
  Button,
  PageHeader,
  EmailField,
  CheckboxField,
  PasswordField,
  DropdownMenu,
  useToast,
  type DropdownMenuItem,
  type ButtonSeverity,
} from '../../../src';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const ACOES = (t: TradutorDemo['t']): DropdownMenuItem[] => ([
  { id: 'acao', label: t('paginas.menus.textos.acao') },
  { id: 'outra', label: t('paginas.menus.textos.outraAcao') },
  { id: 'mais', label: t('paginas.menus.textos.maisAlgumaCoisa') },
]);

const ACOES_SEPARADAS = (t: TradutorDemo['t']): DropdownMenuItem[] => ([...ACOES(t), { type: 'divider' }, { id: 'separado', label: t('paginas.menus.textos.linkSeparado') }]);

const CORES = (t: TradutorDemo['t']): Array<{ cor: ButtonSeverity; rotulo: string }> => ([
  { cor: 'primary', rotulo: t('paginas.menus.textos.primario') },
  { cor: 'secondary', rotulo: t('paginas.menus.textos.secundario') },
  { cor: 'success', rotulo: t('paginas.menus.textos.sucesso') },
  { cor: 'info', rotulo: t('paginas.menus.textos.info') },
  { cor: 'warning', rotulo: t('paginas.menus.textos.aviso') },
  { cor: 'danger', rotulo: t('paginas.menus.textos.perigo') },
]);

export function PaginaMenusSuspensos() {
  const { t, tc } = useT();
  const toast = useToast();
  const escolher = (id: string) => toast.info(t('paginas.menus.textos.itemEscolhido'), id);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [lembrar, setLembrar] = useState(false);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.menus.titulo')} icon="chevron-down" breadcrumb />

      <Bloco titulo={t('paginas.menus.secoes.menuSuspenso')} descricao={t('paginas.menus.textos.oGatilhoPodeSer')}>
        <div className="demo-linha">
          <DropdownMenu label={t('paginas.menus.textos.botaoComMenu')} format="rectangle" items={ACOES(t)} onSelect={escolher} />
          <DropdownMenu label={t('paginas.menus.textos.linkComMenu')} severity="secondary" format="rectangle" items={ACOES(t)} onSelect={escolher} />
          <DropdownMenu label={t('paginas.menus.textos.opcoes')} appearance="text" items={ACOES(t)} onSelect={escolher} />
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.menus.secoes.botoesSolidos')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <DropdownMenu key={c.cor} label={tc(c.rotulo)} severity={c.cor} format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.pilula')} descricao={t('paginas.menus.textos.formatoPadraoDoBotao')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <DropdownMenu key={c.cor} label={tc(c.rotulo)} severity={c.cor} items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.contorno')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <DropdownMenu key={c.cor} label={tc(c.rotulo)} severity={c.cor} appearance="outline" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.contornoEmPilula')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <DropdownMenu key={c.cor} label={tc(c.rotulo)} severity={c.cor} appearance="outline" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.botaoDividido')} descricao={t('paginas.menus.textos.aAcaoPrincipalFica')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <DropdownMenu
                key={c.cor}
                split
                label={tc(c.rotulo)}
                severity={c.cor}
                format="rectangle"
                items={ACOES_SEPARADAS(t)}
                onSelect={escolher}
                onMainClick={() => toast.success(tc(c.rotulo), t('paginas.menus.textos.acaoPrincipal'))}
              />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.tamanhos')}>
          <div className="demo-linha demo-linha--centro">
            <DropdownMenu label={t('paginas.menus.textos.botaoGrande')} size="large" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            <DropdownMenu split label={t('paginas.menus.textos.grandeDividido')} severity="secondary" size="large" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
          </div>
          <div className="demo-linha demo-linha--centro">
            <DropdownMenu label={t('paginas.menus.textos.botaoPequeno')} size="small" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            <DropdownMenu split label={t('paginas.menus.textos.pequenoDividido')} severity="secondary" size="small" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas-4">
        <Bloco titulo={t('paginas.menus.secoes.paraCima')}>
          <div className="demo-linha">
            <DropdownMenu label={t('paginas.menus.textos.paraCima')} direction="top" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            <DropdownMenu split label={t('paginas.menus.textos.dividido')} direction="top" severity="info" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.paraADireita')}>
          <div className="demo-linha">
            <DropdownMenu label={t('paginas.menus.textos.direita')} direction="right" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            <DropdownMenu split label={t('paginas.menus.textos.dividido')} direction="right" severity="info" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.paraAEsquerda')}>
          <div className="demo-linha">
            <DropdownMenu label={t('paginas.menus.textos.esquerda')} direction="left" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            <DropdownMenu split label={t('paginas.menus.textos.dividido')} direction="left" severity="info" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.itemAtivo')} descricao={t('paginas.menus.textos.marcaAOpcaoAtual')}>
          <div>
            <DropdownMenu
              label={t('paginas.menus.textos.ordenar')}
              icon="arrow-up-down"
              format="rectangle"
              items={[
                { id: 'recentes', label: t('paginas.menus.textos.maisRecentes'), active: true },
                { id: 'antigos', label: t('paginas.menus.textos.maisAntigos') },
                { id: 'valor', label: t('paginas.menus.textos.maiorValor') },
              ]}
              onSelect={escolher}
            />
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.menus.secoes.itemDesabilitado')} descricao={t('paginas.menus.textos.segueVisivelMasNao')}>
          <div>
            <DropdownMenu
              label={t('paginas.menus.textos.pedido')}
              format="rectangle"
              items={[
                { id: 'editar', label: t('paginas.menus.textos.editar') },
                { id: 'faturar', label: t('paginas.menus.textos.faturar'), disabled: true },
                { id: 'cancelar', label: t('paginas.menus.textos.cancelar') },
              ]}
              onSelect={escolher}
            />
          </div>
        </Bloco>
        <div className="demo-span-2">
          <Bloco titulo={t('paginas.menus.secoes.fechamento')} descricao={t('paginas.menus.textos.escolheSeOMenu')}>
            <div className="demo-linha">
              <DropdownMenu label={t('paginas.menus.textos.padrao')} format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.cliqueFora')} closeOn="outside" severity="secondary" format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.cliqueDentro')} closeOn="inside" severity="info" format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.manual')} closeOn="manual" severity="warning" format="rectangle" items={ACOES(t)} onSelect={escolher} />
            </div>
          </Bloco>
        </div>
        <Bloco titulo={t('paginas.menus.secoes.comFormulario')} descricao={t('paginas.menus.textos.painelLivreFechaSo')}>
          <div className="demo-linha">
            <DropdownMenu label={t('paginas.menus.textos.entrar')} icon="log-in" severity="secondary" format="rectangle" closeOn="outside" menuWidth="17rem">
              {(fechar) => (
                <form
                  className="demo-menu-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    toast.success(t('paginas.menus.textos.entrou'), email || t('paginas.menus.textos.semEMail'));
                    fechar();
                  }}
                >
                  <EmailField label={t('paginas.menus.textos.eMail')} value={email} onChange={setEmail} />
                  <PasswordField label={t('paginas.menus.textos.senha')} value={senha} onChange={setSenha} />
                  <CheckboxField label={t('paginas.menus.textos.lembrarDeMim')} value={lembrar} onChange={setLembrar} />
                  <Button type="submit" label={t('paginas.menus.textos.entrar')} format="rectangle" block />
                  <div className="demo-menu-form-rodape">
                    <a href="#/ui/menus">{t('paginas.menus.textos.novoPorAquiCadastre')}</a>
                    <a href="#/ui/menus">{t('paginas.menus.textos.esqueceuASenha')}</a>
                  </div>
                </form>
              )}
            </DropdownMenu>
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas-4">
        <Bloco titulo={t('paginas.menus.secoes.centralizado')} descricao={t('paginas.menus.textos.oPainelAbreCentrado')}>
          <div>
            <DropdownMenu label={t('paginas.menus.textos.centralizado')} align="center" format="rectangle" items={ACOES(t)} onSelect={escolher} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.centralizadoParaCima')}>
          <div>
            <DropdownMenu label={t('paginas.menus.textos.paraCima')} direction="top" align="center" severity="secondary" format="rectangle" items={ACOES(t)} onSelect={escolher} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.itensLinkOuBotao')} descricao={t('paginas.menus.textos.itemComHrefVira')}>
          <div>
            <DropdownMenu
              label={t('paginas.menus.textos.menu')}
              severity="info"
              format="rectangle"
              items={[
                { id: 'painel', label: t('paginas.menus.textos.irAoPainel'), icon: 'house', href: '#/' },
                { id: 'perfil', label: t('paginas.menus.textos.meuPerfil'), icon: 'user', href: '#/perfil' },
                { type: 'divider' },
                { id: 'copiar', label: t('paginas.menus.textos.copiarLink'), icon: 'copy', extra: 'Ctrl+C' },
                { id: 'excluir', label: t('paginas.menus.textos.excluir'), icon: 'trash-2', destructive: true },
              ]}
              onSelect={escolher}
            />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.deslocamentoEReferencia')} descricao={t('paginas.menus.textos.afastaOPainelOu')}>
          <div className="demo-linha">
            <DropdownMenu label={t('paginas.menus.textos.deslocado')} offset={[10, 20]} format="rectangle" items={ACOES(t)} onSelect={escolher} />
            <DropdownMenu split label={t('paginas.menus.textos.referencia')} reference="parent" severity="info" format="rectangle" items={ACOES(t)} onSelect={escolher} />
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas-4">
        <div className="demo-span-3">
          <Bloco titulo={t('paginas.menus.secoes.alinhamento')} descricao={t('paginas.menus.textos.inicioPadraoFimOu')}>
            <div className="demo-linha">
              <DropdownMenu label={t('paginas.menus.textos.inicio')} format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.alinhadoADireita')} align="end" severity="secondary" format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.inicioFimNaTela')} largeScreenAlign="end" severity="info" format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.fimInicioNaTela')} align="end" largeScreenAlign="start" severity="warning" format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.esquerda')} direction="left" severity="success" format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.direita')} direction="right" severity="danger" format="rectangle" items={ACOES(t)} onSelect={escolher} />
              <DropdownMenu label={t('paginas.menus.textos.paraCima')} direction="top" severity="accent" format="rectangle" items={ACOES(t)} onSelect={escolher} />
            </div>
          </Bloco>
        </div>
        <Bloco titulo={t('paginas.menus.secoes.painelEscuro')}>
          <div>
            <DropdownMenu
              label={t('paginas.menus.textos.menuEscuro')}
              severity="dark"
              format="rectangle"
              dark
              items={[
                { id: 'acao', label: t('paginas.menus.textos.acao'), active: true },
                { id: 'outra', label: t('paginas.menus.textos.outraAcao') },
                { id: 'mais', label: t('paginas.menus.textos.maisAlgumaCoisa') },
                { type: 'divider' },
                { id: 'separado', label: t('paginas.menus.textos.linkSeparado') },
              ]}
              onSelect={escolher}
            />
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.menus.secoes.painelAlinhadoADireita')}>
          <div>
            <DropdownMenu label={t('paginas.menus.textos.alinhadoADireita')} align="end" format="rectangle" items={ACOES(t)} onSelect={escolher} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.responsivoFimNaTela')} descricao={t('paginas.menus.textos.inicioNoCelularFim')}>
          <div>
            <DropdownMenu label={t('paginas.menus.textos.responsivo')} largeScreenAlign="end" severity="secondary" format="rectangle" items={ACOES(t)} onSelect={escolher} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.responsivoInicioNaTela')} descricao={t('paginas.menus.textos.fimNoCelularInicio')}>
          <div>
            <DropdownMenu label={t('paginas.menus.textos.responsivo')} align="end" largeScreenAlign="start" severity="info" format="rectangle" items={ACOES(t)} onSelect={escolher} />
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.menus.secoes.paineisColoridos')} descricao={t('paginas.menus.textos.oItemEmFoco')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <DropdownMenu key={c.cor} label={tc(c.rotulo)} severity={c.cor} color={c.cor} format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            ))}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.fantasma')} descricao={t('paginas.menus.textos.contornoDiscretoQueSe')}>
          <div className="demo-linha">
            {CORES(t).map((c) => (
              <DropdownMenu key={c.cor} label={tc(c.rotulo)} severity={c.cor} appearance="ghost" format="rectangle" items={ACOES_SEPARADAS(t)} onSelect={escolher} />
            ))}
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas-4">
        <Bloco titulo={t('paginas.menus.secoes.textoNaoInterativo')} descricao={t('paginas.menus.textos.linhaDeTextoQue')}>
          <div>
            <DropdownMenu label={t('paginas.menus.textos.menu')} format="rectangle" items={[{ type: 'text', label: t('paginas.menus.textos.textoDoMenu') }, ...ACOES(t)]} onSelect={escolher} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.titulos')} descricao={t('paginas.menus.textos.rotulamGruposDeAcoes')}>
          <div>
            <DropdownMenu
              label={t('paginas.menus.textos.menu')}
              severity="secondary"
              format="rectangle"
              items={[{ type: 'title', label: t('paginas.menus.textos.tituloDoGrupo') }, ...ACOES(t), { type: 'title', label: t('paginas.menus.textos.outroGrupo') }, { id: 'arquivar', label: t('paginas.menus.textos.arquivar') }]}
              onSelect={escolher}
            />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.divisores')}>
          <div>
            <DropdownMenu
              label={t('paginas.menus.textos.menu')}
              severity="info"
              format="rectangle"
              items={[{ type: 'title', label: t('paginas.menus.textos.titulo') }, ...ACOES_SEPARADAS(t)]}
              onSelect={escolher}
            />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.menus.secoes.textoLivre')} descricao={t('paginas.menus.textos.qualquerConteudoDentroDo')}>
          <div>
            <DropdownMenu label={t('paginas.menus.textos.sobre')} icon="info" appearance="outline" format="rectangle" menuWidth="16rem">
              <div className="demo-menu-texto">
                <p>{t('paginas.menus.textos.umTextoDeExemplo')}</p>
                <p>{t('paginas.menus.textos.eAquiMaisUm')}</p>
              </div>
            </DropdownMenu>
          </div>
        </Bloco>
      </div>
    </div>
  );
}
