import { useRef, useState } from 'react';
import {
  Button,
  PageHeader,
  AttachmentField,
  SearchField,
  ChassisField,
  CityField,
  CnhField,
  CnpjField,
  CpfField,
  CpfCnpjField,
  EmailField,
  ImeiField,
  CheckboxField,
  LicensePlateField,
  RenavamField,
  SelectField,
  PasswordField,
  PhoneField,
  TextField,
  PersonTypeField,
  StateField,
  MultiStateField,
  ChoiceGroup,
  Form,
  FormSection,
  Picklist,
  FileViewer,
  isCpf,
  useToast,
  type Attachment,
  type AttachmentFieldRef,
  type City,
  type PicklistValue,
} from '../../src';
import { Bloco, retrato } from './Bloco';
import { OPCOES_PAGAMENTO } from './dados';
import { useT, type TradutorDemo } from '../i18n/useT';

interface Servidor {
  id: number;
  name: string;
  matricula: string;
  lotacao: string;
}

const SERVIDORES: Servidor[] = [
  'Ana Pereira',
  'Bruno Lima',
  'Carla Dias',
  'Daniel Moreira',
  'Eduarda Martins',
  'Fábio Andrade',
  'Gabriela Rocha',
  'Henrique Alves',
  'Isabela Costa',
  'João Ribeiro',
  'Larissa Gomes',
  'Marcelo Nunes',
].map((name, i) => ({ id: i + 1, name: name, matricula: `${2010 + i}${String(i * 37).padStart(4, '0')}`, lotacao: ['TI', 'RH', 'Financeiro', 'Jurídico'][i % 4] }));

// simulates the module's API: variable delay, to show stale responses being discarded
const buscarServidores = (termo: string) =>
  new Promise<Servidor[]>((r) =>
    setTimeout(() => r(SERVIDORES.filter((s) => s.name.toLowerCase().includes(termo.toLowerCase()))), 300 + Math.random() * 500),
  );

const MUNICIPIOS: Record<string, string[]> = {
  PR: ['Curitiba', 'Londrina', 'Maringá', 'Ponta Grossa', 'Cascavel', 'São José dos Pinhais', 'Foz do Iguaçu', 'Colombo', 'Guarapuava', 'Paranaguá'],
  SP: ['São Paulo', 'Campinas', 'Guarulhos', 'São Bernardo do Campo', 'Santos', 'Ribeirão Preto', 'Sorocaba'],
  GO: ['Goiânia', 'Aparecida de Goiânia', 'Anápolis', 'Rio Verde', 'Luziânia'],
};
const buscarMunicipios = async (uf: string): Promise<City[]> => (MUNICIPIOS[uf] ?? []).map((name, i) => ({ id: `${uf}-${i}`, name: name }));

const PERMISSOES = (t: TradutorDemo['t']) => ([t('paginas.campos.textos.cadastrarPedido'), t('paginas.campos.textos.editarPedido'), t('paginas.campos.textos.excluirPedido'), t('paginas.campos.textos.aprovarDesconto'), t('paginas.campos.textos.emitirNotaFiscal'), t('paginas.campos.textos.gerenciarCategorias'), t('paginas.campos.textos.verRelatorios'), t('paginas.campos.textos.exportarDados')]);

const ARQUIVOS: Record<string, Attachment | null> = {
  imagem: { name: 'perfil.svg', size: 17_500, type: 'image/svg+xml', url: retrato('#1f5fe0', 'AP') },
  outro: { name: 'relatorio-final.xlsx', size: 1_482_000, type: 'application/vnd.ms-excel', url: '#' },
  semUrl: { name: 'reuniao-gravada.mp4', size: 0, type: 'video/mp4' },
};

const ANEXOS_INICIAIS: Attachment[] = [
  { name: 'retrato-ana.svg', size: 18_432, type: 'image/svg+xml', url: retrato('#1f5fe0', 'AP') },
  { name: 'proposta-comercial-2026.docx', size: 254_000, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
];

export function PaginaCampos() {
  const { t, tc } = useT();
  const toast = useToast();
  const anexoRef = useRef<AttachmentFieldRef>(null);
  const [doc, setDoc] = useState({ cpf: '529.982.247-24', cnpj: '', cpfCnpj: '', email: '', telefone: '', celular: '', placa: '', renavam: '', chassi: '', cnh: '', imei: '' });
  const [senha, setSenha] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [uf, setUf] = useState<string | null>('PR');
  const [ufs, setUfs] = useState<string[]>(['PR', 'SC']);
  const [cidade, setCidade] = useState<City | string | null>(null);
  const [cidadeLivre, setCidadeLivre] = useState<City | string | null>('');
  const [tipoPessoa, setTipoPessoa] = useState<'F' | 'J' | null>('F');
  const [servidor, setServidor] = useState<Servidor | null>(null);
  const [permissoes, setPermissoes] = useState<PicklistValue<string>>({ source: PERMISSOES(t).slice(2), target: PERMISSOES(t).slice(0, 2) });
  const [anexos, setAnexos] = useState<Attachment[]>(ANEXOS_INICIAIS);
  const [arquivo, setArquivo] = useState('imagem');
  const [texto, setTexto] = useState('');
  const [esc, setEsc] = useState('mes');
  const [radio, setRadio] = useState('a');
  const [marc, setMarc] = useState(true);
  const [chave, setChave] = useState(false);

  const mudar = (k: keyof typeof doc) => (v: string) => setDoc((d) => ({ ...d, [k]: v }));

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.campos.titulo')} icon="pencil" breadcrumb />

      <Bloco titulo={t('paginas.campos.secoes.camposBasicos')} descricao={t('paginas.campos.textos.textoIconeErroAviso')}>
        <div className="demo-grade">
          <TextField label={t('paginas.campos.textos.texto')} placeholder={t('paginas.campos.textos.digite')} value={texto} onChange={setTexto} tooltip={t('paginas.campos.textos.textoDeAjuda')} />
          <TextField label={t('paginas.campos.textos.comIcone')} icon="search" placeholder={t('paginas.campos.textos.pesquisar')} />
          <TextField label={t('paginas.campos.textos.obrigatorioComErro')} required error={t('paginas.campos.textos.campoObrigatorio')} />
          <TextField label={t('paginas.campos.textos.comAviso')} warning={t('paginas.campos.textos.confiraSeOValor')} defaultValue="123" />
          <TextField label={t('paginas.campos.textos.desabilitado')} disabled defaultValue={t('paginas.campos.textos.naoEditavel')} />
          <TextField label={t('paginas.campos.textos.somenteLeitura')} readOnly defaultValue={t('paginas.campos.textos.somenteLeitura')} />
          <SelectField label={t('paginas.campos.textos.select')} options={OPCOES_PAGAMENTO.map((o) => ({ ...o, label: tc(o.label) }))} placeholder={t('paginas.campos.textos.formaDePagamento')} />
        </div>
        <div className="demo-linha">
          <TextField variant="inline" label={t('paginas.campos.textos.inline')} placeholder={t('paginas.campos.textos.valor')} />
          <SelectField variant="inline" label={t('paginas.campos.textos.pagamento')} options={OPCOES_PAGAMENTO.map((o) => ({ ...o, label: tc(o.label) }))} placeholder={t('paginas.campos.textos.todos')} />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.campos.secoes.escolhasEMarcacao')}>
        <div className="demo-linha">
          <ChoiceGroup
            label={t('paginas.campos.textos.segmentado')}
            options={[
              { value: 'dia', label: t('paginas.campos.textos.dia') },
              { value: 'semana', label: t('paginas.campos.textos.semana') },
              { value: 'mes', label: t('paginas.campos.textos.mes') },
            ]}
            value={esc}
            onChange={setEsc}
          />
          <ChoiceGroup
            label={t('paginas.campos.textos.radio')}
            appearance="radio"
            options={[
              { value: 'a', label: t('paginas.campos.textos.opcaoA') },
              { value: 'b', label: t('paginas.campos.textos.opcaoB') },
            ]}
            value={radio}
            onChange={setRadio}
          />
          <CheckboxField label={t('paginas.campos.textos.caixaDeMarcacao')} value={marc} onChange={setMarc} />
          <CheckboxField label={t('paginas.campos.textos.chave')} appearance="switch" value={chave} onChange={setChave} />
        </div>
      </Bloco>

      <Bloco
        titulo={t('paginas.campos.secoes.camposTipadosBr')}
        descricao={t('paginas.campos.textos.mascaraPlaceholderEValidacao')}
      >
        <div className="demo-grade">
          <CpfField label={t('paginas.campos.textos.cpf')} value={doc.cpf} onChange={mudar('cpf')} />
          <CnpjField label={t('paginas.campos.textos.cnpj')} value={doc.cnpj} onChange={mudar('cnpj')} tooltip={t('paginas.campos.textos.teste11222333')} />
          <CpfCnpjField label={t('paginas.campos.textos.cpfOuCnpj')} value={doc.cpfCnpj} onChange={mudar('cpfCnpj')} tooltip={t('paginas.campos.textos.aMascaraMudaPelo')} />
          <EmailField label={t('paginas.campos.textos.eMail')} value={doc.email} onChange={mudar('email')} />
          <PhoneField label={t('paginas.campos.textos.telefone')} value={doc.telefone} onChange={mudar('telefone')} tooltip={t('paginas.campos.textos.fixoOuCelular')} />
          <PhoneField label={t('paginas.campos.textos.celular')} type="mobile" value={doc.celular} onChange={mudar('celular')} />
          <LicensePlateField label={t('paginas.campos.textos.placa')} value={doc.placa} onChange={mudar('placa')} tooltip={t('paginas.campos.textos.antigaOuMercosul')} />
          <RenavamField label={t('paginas.campos.textos.renavam')} value={doc.renavam} onChange={mudar('renavam')} />
          <ChassisField label={t('paginas.campos.textos.chassi')} value={doc.chassi} onChange={mudar('chassi')} tooltip={t('paginas.campos.textos.teste9bwzzz377vt004251')} />
          <CnhField label={t('paginas.campos.textos.cnh')} value={doc.cnh} onChange={mudar('cnh')} tooltip={t('paginas.campos.textos.teste02650306461')} />
          <ImeiField label={t('paginas.campos.textos.imei')} value={doc.imei} onChange={mudar('imei')} tooltip={t('paginas.campos.textos.teste490154203237518')} />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.campos.secoes.dominioUfCidadeE')} descricao={t('paginas.campos.textos.trocarAUfLimpa')}>
        <div className="demo-grade">
          <StateField label={t('paginas.campos.textos.uf')} value={uf} onChange={setUf} />
          <CityField label={t('paginas.campos.textos.cidade')} uf={uf ?? ''} searchByState={buscarMunicipios} value={cidade} onChange={setCidade} tooltip={t('paginas.campos.textos.comSugestoesPrSp')} />
          <CityField label={t('paginas.campos.textos.cidadeTextoLivre')} uf={uf ?? ''} value={cidadeLivre} onChange={setCidadeLivre} tooltip={t('paginas.campos.textos.semBuscarporufAceitaTexto')} />
          <PersonTypeField label={t('paginas.campos.textos.tipoDePessoa')} value={tipoPessoa} onChange={setTipoPessoa} />
          <MultiStateField className="kl-col-2" label={t('paginas.campos.textos.ufsDeAtuacao')} display="abbr" value={ufs} onChange={setUfs} clearButton />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.campos.secoes.buscaRemota')} descricao={t('paginas.campos.textos.esperaADigitacaoParar')}>
        <div className="demo-grade-2">
          <SearchField<Servidor>
            label={t('paginas.campos.textos.servidorResponsavel')}
            search={buscarServidores}
            toLabel={(s) => s.name}
            toDetail={(s) => `Matrícula ${s.matricula} · ${s.lotacao}`}
            value={servidor}
            onChange={setServidor}
            placeholder={t('paginas.campos.textos.digiteONome')}
          />
          <div className="demo-util-res">{t('paginas.campos.textos.valor2')}{servidor ? JSON.stringify(servidor) : 'null'}</div>
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.campos.secoes.senha')}>
        <div className="demo-grade-2">
          <PasswordField label={t('paginas.campos.textos.senhaAtual')} value={senha} onChange={setSenha} tooltip={t('paginas.campos.textos.loginSemMedidorNem')} />
          <PasswordField
            label={t('paginas.campos.textos.novaSenha')}
            strength
            policy={{ min: 10, requireUppercase: true, requireDigit: true, requireSymbol: true }}
            autoComplete="new-password"
            value={novaSenha}
            onChange={setNovaSenha}
          />
          <PasswordField
            label={t('paginas.campos.textos.confirmarNovaSenha')}
            autoComplete="new-password"
            value={confirmar}
            onChange={setConfirmar}
            validate={(v) => (v === novaSenha ? '' : tc('As senhas não conferem'))}
          />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.campos.secoes.picklist')} descricao={t('paginas.campos.textos.cliqueCtrlParaVarios')}>
        <Picklist label={t('paginas.campos.textos.permissoesDoPerfil')} sourceLabel={t('paginas.campos.textos.disponiveis')} targetLabel={tc("Concedidas")} filter value={permissoes} onChange={setPermissoes} />
      </Bloco>

      <Bloco titulo={t('paginas.campos.secoes.anexos')} descricao={t('paginas.campos.textos.cliqueNumAnexoPara')}>
        <AttachmentField ref={anexoRef} label={t('paginas.campos.textos.documentos')} value={anexos} onChange={setAnexos} maxSize={5 * 1024 * 1024} accept="image/*,.pdf,.doc,.docx" />
        <div className="demo-linha">
          <Button
            label={t('paginas.campos.textos.enviarAnexos')}
            icon="upload"
            severity="secondary"
            onClick={() => {
              const daSessao = anexos.filter((a) => anexoRef.current?.getFile(a));
              toast.info(t('paginas.campos.textos.uploadSimulado'), t('paginas.campos.textos.nArquivoSNovo', { n: daSessao.length, v: anexos.length - daSessao.length }));
            }}
          />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.campos.secoes.visualizadorDeArquivo')} descricao={t('paginas.campos.textos.naImagemEAmpliam')}>
        <ChoiceGroup
          label={t('paginas.campos.textos.arquivo')}
          value={arquivo}
          onChange={setArquivo}
          options={[
            { value: 'imagem', label: t('paginas.campos.textos.imagem') },
            { value: 'outro', label: t('paginas.campos.textos.planilhaNaoRenderiza') },
            { value: 'semUrl', label: t('paginas.campos.textos.semUrl') },
          ]}
        />
        <div style={{ height: '22rem', display: 'flex', border: 'var(--hairline) solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden' }}>
          <FileViewer file={ARQUIVOS[arquivo]} onFail={(a) => toast.danger(t('paginas.campos.textos.falhaAoCarregar'), tc(a.name))} />
        </div>
      </Bloco>

      <Bloco titulo={t('paginas.campos.secoes.pendenciasReveladasAoSalvar')} descricao={t('paginas.campos.textos.semMexerNosCampos')}>
        <FormDemo />
      </Bloco>
    </div>
  );
}

const FORM_VAZIO = { email: '', cpf: '', responsavel: null as Servidor | null, anexos: [] as Attachment[] };

function FormDemo() {
  const { t } = useT();
  const toast = useToast();
  const [aberto, setAberto] = useState(false);
  const [obrig, setObrig] = useState(FORM_VAZIO);
  return (
    <>
      <div className="demo-linha">
        <Button
          label={t('paginas.campos.textos.abrirFormulario')}
          icon="app-window"
          severity="secondary"
          onClick={() => {
            setObrig(FORM_VAZIO);
            setAberto(true);
          }}
        />
      </div>
      <Form
        layout="modal"
        entity="servidor"
        size="medium"
        open={aberto}
        onCancel={() => setAberto(false)}
        onSave={() => {
          const ok = obrig.email && isCpf(obrig.cpf) && obrig.responsavel && obrig.anexos.length;
          if (ok) {
            setAberto(false);
            toast.success(t('paginas.campos.textos.servidorSalvo'));
          }
        }}
      >
        <FormSection legend={t('paginas.campos.secoes.identificacao')} icon="id-card">
          <CpfField label={t('paginas.campos.textos.cpf')} required value={obrig.cpf} onChange={(cpf) => setObrig((o) => ({ ...o, cpf }))} />
          <EmailField className="kl-col-2" label={t('paginas.campos.textos.eMail')} required value={obrig.email} onChange={(email) => setObrig((o) => ({ ...o, email }))} />
          <SearchField<Servidor>
            className="kl-col-full"
            label={t('paginas.campos.textos.chefiaImediata')}
            required
            search={buscarServidores}
            toLabel={(s) => s.name}
            value={obrig.responsavel}
            onChange={(responsavel) => setObrig((o) => ({ ...o, responsavel }))}
          />
        </FormSection>
        <FormSection legend={t('paginas.campos.secoes.documentos')} icon="paperclip">
          <AttachmentField className="kl-col-full" label={t('paginas.campos.textos.portariaDeNomeacao')} min={1} multiple={false} value={obrig.anexos} onChange={(anexos) => setObrig((o) => ({ ...o, anexos }))} />
        </FormSection>
      </Form>
    </>
  );
}
