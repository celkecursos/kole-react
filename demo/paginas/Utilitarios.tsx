import { useState, type ReactNode } from 'react';
import {
  PageHeader,
  CurrencyField,
  SelectField,
  TextField,
  BR_STATES,
  Icon,
  ChoiceGroup,
  Status,
  FIELD_TYPES,
  FIELD_TYPE_LIST,
  PERSON_TYPES,
  applyMask,
  decodeJwt,
  jwtExpiration,
  formatBytes,
  formatCpfCnpj,
  formatNumber,
  fileIcon,
  initials,
  isJwtExpired,
  joinList,
  shortName,
  fileName,
  properName,
  normalize,
  numberToWords,
  parseBrDate,
  greetingByHour,
  dueStatus,
  relativeTime,
  severityColor,
  SEVERITIES,
  fileKind,
  entityTitle,
  validate,
  currencyToWords,
  type Mode,
  type FieldType,
} from '../../src';
import { Bloco } from './Bloco';
import { useT, type TradutorDemo } from '../i18n/useT';
import { localeAtivo } from '../i18n/formatos';

function Linha({ codigo, children }: { codigo: string; children: ReactNode }) {
  return (
    <>
      <code>{codigo}</code>
      <div className="demo-util-res">{children}</div>
    </>
  );
}

// token de exemplo (assinatura falsa): só o payload é lido
const JWT_EXEMPLO = (t: TradutorDemo['t']) => ([
  'eyJhbGciOiJIUzI1NiJ9',
  btoa(JSON.stringify({ sub: '52998224725', name: t('paginas.utilitarios.textos.gabriellyRibeiroDaSilva'), iat: 1790000000, exp: 1790003600 }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, ''),
  'assinatura',
].join('.'));

export function PaginaUtilitarios() {
  const { t, idioma, tc } = useT();
  const [tipo, setTipo] = useState<FieldType | null>('cpf');
  const [valorTipo, setValorTipo] = useState('529.982.247-25');
  const [numero, setNumero] = useState('1234567');
  const [moeda, setMoeda] = useState<number | null>(1500.5);
  const [itens, setItens] = useState('Contato, Endereço, Documentos');
  const [data, setData] = useState('31/02/2026');
  const [vencimento, setVencimento] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [entidade, setEntidade] = useState('veículo');
  const [modo, setModo] = useState<Mode>('create');
  const [nome, setNome] = useState('GABRIELLY RIBEIRO DA SILVA');
  const [bytes, setBytes] = useState('5242880');
  const [arquivo, setArquivo] = useState('relatorio.xlsx');
  const [jwt, setJwt] = useState(JWT_EXEMPLO(t));

  const msg = tipo ? validate(tipo, valorTipo, idioma) : '';
  const meta = tipo ? FIELD_TYPES[tipo] : null;
  const payload = decodeJwt(jwt);
  const exp = jwtExpiration(jwt);
  const dataBr = parseBrDate(data);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.utilitarios.titulo')} icon="code" breadcrumb />

      <Bloco titulo={t('paginas.utilitarios.secoes.validadoresETiposDe')} descricao={t('paginas.utilitarios.textos.validarTipoValorDevolve')}>
        <div className="demo-grade">
          <SelectField<FieldType> label={t('paginas.utilitarios.textos.tipo')} options={FIELD_TYPE_LIST.map((t) => ({ value: t, label: t }))} value={tipo} onChange={setTipo} />
          <TextField
            className="kl-col-2"
            label={t('paginas.utilitarios.textos.valor')}
            value={valorTipo}
            onChange={(v) => setValorTipo(meta?.mask ? applyMask(v, meta.mask) : v)}
            placeholder={meta?.placeholder}
          />
          <div style={{ alignSelf: 'end' }}>
            {valorTipo.trim() ? <Status label={msg || t('paginas.utilitarios.textos.valido')} severity={msg ? 'danger' : 'success'} /> : <Status label={t('paginas.utilitarios.textos.vazioValido')} />}
          </div>
        </div>
        <div className="demo-util">
          <Linha codigo="FIELD_TYPES[tipo].mask">{meta?.mask ? JSON.stringify(meta.mask) : '— (digitação livre)'}</Linha>
          <Linha codigo="FIELD_TYPES[tipo].placeholder">{meta?.placeholder}</Linha>
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.utilitarios.secoes.porExtensoDocumentos')}>
        <div className="demo-grade">
          <TextField label={t('paginas.utilitarios.textos.numero')} value={numero} onChange={(v) => setNumero(v.replace(/[^\d-]/g, ''))} inputMode="numeric" />
          <CurrencyField label={t('paginas.utilitarios.textos.valorEmReais')} value={moeda} onChange={setMoeda} />
          <TextField className="kl-col-2" label={t('paginas.utilitarios.textos.itensSeparadosPorVirgula')} value={itens} onChange={setItens} />
        </div>
        <div className="demo-util">
          <Linha codigo={`numberToWords(${numero || 0})`}>{numberToWords(Number(numero) || 0)}</Linha>
          <Linha codigo={`currencyToWords(${moeda ?? 0})`}>{currencyToWords(moeda ?? 0)}</Linha>
          <Linha codigo="joinList(itens)">{joinList(itens.split(','), idioma)}</Linha>
          <Linha codigo="formatNumber(12400, { compact: true })">{formatNumber(12400, { compact: true , language: idioma })}</Linha>
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.utilitarios.secoes.textoENomes')}>
        <div className="demo-grade">
          <TextField className="kl-col-2" label={t('paginas.utilitarios.textos.nome')} value={nome} onChange={setNome} />
        </div>
        <div className="demo-util">
          <Linha codigo="properName(nome)">{properName(nome)}</Linha>
          <Linha codigo="shortName(nome)">{shortName(nome)}</Linha>
          <Linha codigo="initials(nome)">{initials(nome)}</Linha>
          <Linha codigo="normalize(nome)">{normalize(nome)}</Linha>
          <Linha codigo="greetingByHour()">{greetingByHour(undefined, idioma)}</Linha>
          <Linha codigo="formatCpfCnpj('11222333000181')">{formatCpfCnpj('11222333000181')}</Linha>
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.utilitarios.secoes.datasPtBr')} descricao={t('paginas.utilitarios.textos.validacaoPorIdaE')}>
        <div className="demo-grade">
          <TextField label={t('paginas.utilitarios.textos.data')} mask="00/00/0000" placeholder={t('paginas.utilitarios.textos.ddMmAaaa')} value={data} onChange={setData} />
        </div>
        <div className="demo-util">
          <Linha codigo={`parseBrDate('${data}')`}>{dataBr ? dataBr.toString() : 'null'}</Linha>
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.utilitarios.secoes.tempoRelativoEPrazos')} descricao={t('paginas.utilitarios.textos.datasAaaaMmDd')}>
        <div className="demo-grade">
          <TextField label={t('paginas.utilitarios.textos.vencimento')} type="date" value={vencimento} onChange={setVencimento} />
        </div>
        <div className="demo-util">
          <Linha codigo="relativeTime(agora - 5 min)">{relativeTime(new Date(Date.now() - 5 * 60_000), undefined, idioma)}</Linha>
          <Linha codigo="relativeTime(agora - 26 h)">{relativeTime(new Date(Date.now() - 26 * 3_600_000), undefined, idioma)}</Linha>
          <Linha codigo="relativeTime(agora + 3 dias)">{relativeTime(new Date(Date.now() + 3 * 86_400_000), undefined, idioma)}</Linha>
          {vencimento && (
            <Linha codigo={`dueStatus('${vencimento}')`}>{JSON.stringify(dueStatus(vencimento, undefined, undefined, idioma))}</Linha>
          )}
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.utilitarios.secoes.entidadeETitulosDe')} descricao={t('paginas.utilitarios.textos.verboSubstantivoSemArtigo')}>
        <div className="demo-grade">
          <TextField label={t('paginas.utilitarios.textos.entidade')} value={entidade} onChange={setEntidade} />
          <ChoiceGroup
            className="kl-col-2"
            label={t('paginas.utilitarios.textos.modo')}
            value={modo}
            onChange={setModo}
            options={[
              { value: 'create', label: t('paginas.utilitarios.textos.novo') },
              { value: 'edit', label: t('paginas.utilitarios.textos.editar') },
              { value: 'view', label: t('paginas.utilitarios.textos.leitura') },
            ]}
          />
        </div>
        <div className="demo-util">
          <Linha codigo={`entityTitle('${entidade}', '${modo}')`}>{entityTitle(entidade, modo)}</Linha>
          <Linha codigo={`entityTitle({ name: 'contrato', create: 'Firmar contrato' }, '${modo}')`}>{entityTitle({ name: 'contrato', create: tc('Firmar contrato') }, modo)}</Linha>
          <Linha codigo={`fileName('Ficha: Cliente/Fornecedor "X"')`}>{fileName('Ficha: Cliente/Fornecedor "X"')}</Linha>
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.utilitarios.secoes.anexos')}>
        <div className="demo-grade">
          <TextField label={t('paginas.utilitarios.textos.bytes')} value={bytes} onChange={(v) => setBytes(v.replace(/\D/g, ''))} inputMode="numeric" />
          <TextField label={t('paginas.utilitarios.textos.nomeDoArquivo')} value={arquivo} onChange={setArquivo} />
        </div>
        <div className="demo-util">
          <Linha codigo={`formatBytes(${bytes || 0})`}>{formatBytes(Number(bytes))}</Linha>
          <Linha codigo={`fileKind('', '${arquivo}')`}>{fileKind('', arquivo)}</Linha>
          <Linha codigo={`fileIcon('', '${arquivo}')`}>
            <Icon icon={fileIcon('', arquivo)} /> {fileIcon('', arquivo)}
          </Linha>
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.utilitarios.secoes.jwt')} descricao={t('paginas.utilitarios.textos.soLeOPayload')}>
        <TextField label={t('paginas.utilitarios.textos.token')} value={jwt} onChange={setJwt} />
        <div className="demo-util">
          <Linha codigo="decodeJwt(token)">{payload ? JSON.stringify(payload) : 'null'}</Linha>
          <Linha codigo="jwtExpiration(token)">{exp ? exp.toLocaleString(localeAtivo()) : 'null'}</Linha>
          <Linha codigo="isJwtExpired(token, 60)">{String(isJwtExpired(jwt, 60))}</Linha>
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.utilitarios.secoes.constantesESeveridades')}>
        <div className="demo-util">
          <Linha codigo="BR_STATES.length">{t('paginas.utilitarios.textos.n26EstadosDf', { n: BR_STATES.length })}</Linha>
          <Linha codigo="BR_STATES.find(e => e.uf === 'PR')">{JSON.stringify(BR_STATES.find((e) => e.uf === 'PR'))}</Linha>
          <Linha codigo="PERSON_TYPES">{JSON.stringify(PERSON_TYPES)}</Linha>
          <Linha codigo="severityColor(sev)">
            <span className="demo-linha">
              {SEVERITIES.map((s) => (
                <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 3, background: severityColor(s) }} />
                  {s}
                </span>
              ))}
            </span>
          </Linha>
        </div>
      </Bloco>
    </div>
  );
}
