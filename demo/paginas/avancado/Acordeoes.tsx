import { useState, type ReactNode } from 'react';
import { Accordion, Button, PageHeader, AccordionItem, Collapsible, type AccordionProps } from '../../../src';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';
import { rico } from '../../i18n/rico';

const TEXTO = (t: TradutorDemo['t']) => ((
  <>{rico(t('paginas.acordeoes.textos.esteEOCorpo'))}</>
));

/** Os 3 itens de exemplo, com o primeiro aberto. */
function Exemplo(props: Omit<AccordionProps, 'children'> & { icones?: boolean }) {
  const { t } = useT();
  const { icones, ...resto } = props;
  return (
    <Accordion defaultOpenItems={['um']} {...resto}>
      <AccordionItem value="um" title={t('paginas.acordeoes.textos.item1DoAcordeao')} icon={icones ? 'package' : undefined}>
        {TEXTO(t)}
      </AccordionItem>
      <AccordionItem value="dois" title={t('paginas.acordeoes.textos.item2DoAcordeao')} icon={icones ? 'truck' : undefined}>{t('paginas.acordeoes.textos.conteudoDoSegundoItem')}</AccordionItem>
      <AccordionItem value="tres" title={t('paginas.acordeoes.textos.item3DoAcordeao')} icon={icones ? 'wallet' : undefined}>{t('paginas.acordeoes.textos.conteudoDoTerceiroItem')}</AccordionItem>
    </Accordion>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <h2 className="demo-secao-titulo">{titulo}</h2>
      {children}
    </>
  );
}

export function PaginaAcordeoes() {
  const { t } = useT();
  const [link, setLink] = useState(false);
  const [primeiro, setPrimeiro] = useState(false);
  const [segundo, setSegundo] = useState(false);
  const [lateral, setLateral] = useState(false);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.acordeoes.titulo')} icon="list" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.acordeoes.secoes.acordeaoBasico')} descricao={t('paginas.acordeoes.textos.abrirUmItemFecha')}>
          <Exemplo />
        </Bloco>
        <Bloco titulo={t('paginas.acordeoes.secoes.sempreAberto')} descricao={t('paginas.acordeoes.textos.comMultiploAbrirUm')}>
          <Exemplo multiple />
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.acordeoes.secoes.semBorda')} descricao={t('paginas.acordeoes.textos.encostadoNoContainerPara')}>
        <Exemplo variant="no-border" />
      </Bloco>

      <Secao titulo={t('paginas.acordeoes.secoes.coresSolidas')}>
        <div className="demo-colunas">
          <Bloco titulo={t('paginas.acordeoes.secoes.primario')}>
            <Exemplo variant="solid" />
          </Bloco>
          <Bloco titulo={t('paginas.acordeoes.secoes.destaque')}>
            <Exemplo variant="solid" color="accent" />
          </Bloco>
        </div>
      </Secao>

      <Secao titulo={t('paginas.acordeoes.secoes.coresSuaves')}>
        <div className="demo-colunas">
          <Bloco titulo={t('paginas.acordeoes.secoes.primario')}>
            <Exemplo variant="soft" />
          </Bloco>
          <Bloco titulo={t('paginas.acordeoes.secoes.destaque')}>
            <Exemplo variant="soft" color="accent" />
          </Bloco>
        </div>
      </Secao>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.acordeoes.secoes.iconeDeMaisE')} descricao={t('paginas.acordeoes.textos.itensSeparadosCom')}>
          <Exemplo separated icon="more" />
        </Bloco>
        <Bloco titulo={t('paginas.acordeoes.secoes.umaCorPorItem')} descricao={t('paginas.acordeoes.textos.aCorDoItem')}>
          <Accordion separated variant="soft" defaultOpenItems={['um']}>
            <AccordionItem value="um" title={t('paginas.acordeoes.textos.item1DoAcordeao')} color="primary">
              {TEXTO(t)}
            </AccordionItem>
            <AccordionItem value="dois" title={t('paginas.acordeoes.textos.item2DoAcordeao')} color="danger">{t('paginas.acordeoes.textos.conteudoDoSegundoItem2')}</AccordionItem>
            <AccordionItem value="tres" title={t('paginas.acordeoes.textos.item3DoAcordeao')} color="accent">{t('paginas.acordeoes.textos.conteudoDoTerceiroItem')}</AccordionItem>
          </Accordion>
        </Bloco>
      </div>

      <Secao titulo={t('paginas.acordeoes.secoes.bordasColoridas')}>
        <div className="demo-colunas">
          <Bloco titulo={t('paginas.acordeoes.secoes.primario')}>
            <Exemplo variant="outline" separated />
          </Bloco>
          <Bloco titulo={t('paginas.acordeoes.secoes.sucesso')}>
            <Exemplo variant="outline" separated color="success" />
          </Bloco>
        </div>
      </Secao>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.acordeoes.secoes.iconeAEsquerda')} descricao={t('paginas.acordeoes.textos.comIconeNoTitulo')}>
          <Exemplo separated iconPosition="start" icones />
        </Bloco>
        <Bloco titulo={t('paginas.acordeoes.secoes.semIcone')}>
          <Exemplo separated icon="none" />
        </Bloco>
      </div>

      <Secao titulo={t('paginas.acordeoes.secoes.recolhivel')}>
        <div className="demo-colunas">
          <Bloco titulo={t('paginas.acordeoes.secoes.exemplo')} descricao={t('paginas.acordeoes.textos.qualquerConteudoPodeAbrir')}>
            <div className="demo-linha">
              <Button label={t('paginas.acordeoes.textos.linkComRecolhivel')} appearance="text" format="rectangle" onClick={() => setLink((v) => !v)} aria-expanded={link} />
              <Button label={t('paginas.acordeoes.textos.botaoComRecolhivel')} format="rectangle" onClick={() => setLink((v) => !v)} aria-expanded={link} />
            </div>
            <Collapsible open={link}>
              <div className="demo-recolhivel-caixa">{t('paginas.acordeoes.textos.umConteudoDeExemplo')}</div>
            </Collapsible>
          </Bloco>
          <Bloco titulo={t('paginas.acordeoes.secoes.variosAlvos')} descricao={t('paginas.acordeoes.textos.umBotaoPodeControlar')}>
            <div className="demo-linha">
              <Button label={t('paginas.acordeoes.textos.alternarOPrimeiro')} format="rectangle" onClick={() => setPrimeiro((v) => !v)} aria-expanded={primeiro} />
              <Button label={t('paginas.acordeoes.textos.alternarOSegundo')} severity="secondary" format="rectangle" onClick={() => setSegundo((v) => !v)} aria-expanded={segundo} />
              <Button
                label={t('paginas.acordeoes.textos.alternarOsDois')}
                severity="success"
                format="rectangle"
                onClick={() => {
                  setPrimeiro((v) => !v);
                  setSegundo((v) => !v);
                }}
              />
            </div>
            <div className="demo-colunas">
              <Collapsible open={primeiro}>
                <div className="demo-recolhivel-caixa">{t('paginas.acordeoes.textos.primeiroRecolhivelAbreCom')}</div>
              </Collapsible>
              <Collapsible open={segundo}>
                <div className="demo-recolhivel-caixa">{t('paginas.acordeoes.textos.segundoRecolhivelAbreCom')}</div>
              </Collapsible>
            </div>
          </Bloco>
        </div>
      </Secao>

      <Bloco titulo={t('paginas.acordeoes.secoes.recolhivelHorizontal')} descricao={<>orientacao=&quot;horizontal&quot; anima a largura em vez da altura.</>}>
        <div>
          <Button label={t('paginas.acordeoes.textos.alternarNaLargura')} format="rectangle" onClick={() => setLateral((v) => !v)} aria-expanded={lateral} />
        </div>
        <div className="demo-recolhivel-faixa">
          <Collapsible open={lateral} orientation="horizontal">
            <div className="demo-recolhivel-caixa demo-recolhivel-caixa--largura">{t('paginas.acordeoes.textos.esteConteudoApareceAbrindo')}</div>
          </Collapsible>
        </div>
      </Bloco>
    </div>
  );
}
