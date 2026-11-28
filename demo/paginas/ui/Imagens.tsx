import { Avatar, PageHeader, Figure, Photo, Image, Status, type Attachment } from '../../../src';
import { Bloco, cena, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const FOTOS: Attachment[] = [
  { name: 'frente.svg', size: 18_000, type: 'image/svg+xml', url: retrato('#0b1a36', 'AP') },
  { name: 'perfil.svg', size: 17_500, type: 'image/svg+xml', url: retrato('#1f5fe0', 'AP') },
  { name: 'lateral.svg', size: 17_900, type: 'image/svg+xml', url: retrato('#f7931e', 'AP') },
];

const IMG = {
  mar: cena('#1f5fe0', '#0b1a36'),
  tarde: cena('#f7931e', '#7a2e0e', '#fff3c4'),
  campo: cena('#4fb3e8', '#15803d'),
  noite: cena('#0b1a36', '#1f2a44', '#e8eef8'),
  rosa: cena('#e879a6', '#5b2140'),
  deserto: cena('#f2c86b', '#a85d1e', '#fff8e1'),
  floresta: cena('#7cc4a0', '#14532d', '#fef3c7'),
};

const TEXTO = (t: TradutorDemo['t']) => (t('paginas.imagens.textos.textoDeExemploCorrendo'));

export function PaginaImagens() {
  const { t } = useT();
  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.imagens.titulo')} icon="image" breadcrumb />

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.imagens.secoes.imagemResponsiva')} descricao={t('paginas.imagens.textos.encolheParaCaberNo')}>
          <div>
            <Image src={IMG.mar} alt={t('paginas.imagens.textos.paisagemAzulComSol')} ratio="1 / 1" width="12.5rem" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.imagens.secoes.comCantosArredondados')} descricao={<>cantos=&quot;arredondado&quot;</>}>
          <div>
            <Image src={IMG.tarde} alt={t('paginas.imagens.textos.paisagemAoEntardecer')} corners="rounded" ratio="1 / 1" width="12.5rem" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.imagens.secoes.imagemRedonda')} descricao={<>cantos=&quot;circulo&quot; com proporção 1 / 1.</>}>
          <div>
            <Image src={IMG.campo} alt={t('paginas.imagens.textos.paisagemDeCampo')} corners="circle" ratio="1 / 1" width="12.5rem" />
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.imagens.secoes.alinhadaAEsquerda')}>
          <div className="demo-img-fluxo">
            <Image src={IMG.rosa} alt={t('paginas.imagens.textos.paisagemRosada')} corners="rounded" align="left" ratio="1 / 1" width="8rem" />
            <p>{TEXTO(t)}</p>
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.imagens.secoes.centralizada')}>
          <div>
            <Image src={IMG.floresta} alt={t('paginas.imagens.textos.paisagemVerde')} corners="rounded" align="center" ratio="1 / 1" width="12.5rem" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.imagens.secoes.alinhadaADireita')}>
          <div className="demo-img-fluxo">
            <Image src={IMG.deserto} alt={t('paginas.imagens.textos.paisagemDeDeserto')} corners="rounded" align="right" ratio="1 / 1" width="8rem" />
            <p>{TEXTO(t)}</p>
          </div>
        </Bloco>
      </div>

      <div className="demo-colunas-4">
        <div className="demo-span-2">
          <Bloco titulo={t('paginas.imagens.secoes.figuras')} descricao={t('paginas.imagens.textos.imagemComLegendaA')}>
            <div className="demo-img-fluxo">
              <Figure src={IMG.noite} alt={t('paginas.imagens.textos.paisagemNoturna')} legend={t('paginas.imagens.textos.umaLegendaParaA')} ratio="4 / 3" width="12rem" />
              <Figure
                src={IMG.mar}
                alt={t('paginas.imagens.textos.paisagemAzul')}
                legend={t('paginas.imagens.textos.umaLegendaParaA')}
                legendAlign="end"
                align="right"
                ratio="4 / 3"
                width="12rem"
              />
            </div>
          </Bloco>
        </div>
        <Bloco titulo={t('paginas.imagens.secoes.miniatura')} descricao={t('paginas.imagens.textos.bordaFinaERespiro')}>
          <div>
            <Image src={IMG.campo} alt={t('paginas.imagens.textos.paisagemDeCampo')} thumbnail ratio="1 / 1" width="10rem" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.imagens.secoes.miniaturaRedonda')}>
          <div>
            <Image src={IMG.tarde} alt={t('paginas.imagens.textos.paisagemAoEntardecer')} thumbnail corners="circle" ratio="1 / 1" width="10rem" />
          </div>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.imagens.secoes.recorteEmProporcao')} descricao={t('paginas.imagens.textos.aMesmaImagemRecortada')}>
        <div className="demo-linha">
          {['1 / 1', '4 / 3', '16 / 9', '3 / 4'].map((p) => (
            <Figure key={p} src={IMG.deserto} alt={t('paginas.imagens.textos.recorteP', { p })} legend={p} legendAlign="center" ratio={p} width="11rem" />
          ))}
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.imagens.secoes.avatares')} descricao={t('paginas.imagens.textos.iniciaisDoNomeQuando')}>
          <div className="demo-linha demo-linha--centro">
            <Avatar name="Ana Pereira" />
            <Avatar name="Bruno Lima" tone="dark" />
            <Avatar name="Carla Dias" format="square" size="2.5rem" />
            <Avatar name="Daniel Moreira" photo={retrato('#15803d', 'DM')} size="3rem" />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.imagens.secoes.foto')} descricao={t('paginas.imagens.textos.tamanhosSmMdE')}>
          <div className="demo-linha">
            <Photo name="Ana Pereira" photos={FOTOS[0].url} size="sm" />
            <Photo
              name="Ana Pereira"
              photos={FOTOS}
              zoomable
              overlay={
                <span style={{ position: 'absolute', left: 6, top: 6 }}>
                  <Status label={t('paginas.imagens.textos.t3Fotos')} severity="info" />
                </span>
              }
            />
            <Photo name="Ana Pereira" photos={FOTOS[2]} size="lg" zoomable />
            <Photo name="Bruno Lima" />
            <Photo name="Carla Dias" noPhoto={<span style={{ fontSize: 'var(--fs-caption)', color: 'var(--t4)' }}>{t('paginas.imagens.textos.fotoIndisponivel')}</span>} />
          </div>
        </Bloco>
      </div>
    </div>
  );
}
