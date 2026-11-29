import { useState } from 'react';
import { PageHeader, Pagination } from '../../../src';
import { Block } from '../Block';
import { useT } from '../../i18n/useT';

export function PaginationsPage() {
  const { t } = useT();
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(10);
  const [simple, setSimple] = useState(1);
  const [few, setFew] = useState(2);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.pagination.title')} icon="chevrons-right" breadcrumb />

      <Block title={t('pages.pagination.sections.full')} description={t('pages.pagination.texts.totalPagesChoiceItems')}>
        <Pagination
          total={230}
          page={page}
          size={size}
          optionsSize={[10, 25, 50]}
          onPageChange={setPage}
          onSizeChange={(t) => {
            setSize(t);
            setPage(1);
          }}
        />
      </Block>

      <Block title={t('pages.pagination.sections.noPageSizeChoice')} description={t('pages.pagination.texts.withoutOnsizechangeOnlyNavigation')}>
        <Pagination total={120} page={simple} size={10} onPageChange={setSimple} />
      </Block>

      <Block title={t('pages.pagination.sections.fewPages')}>
        <Pagination total={32} page={few} size={10} onPageChange={setFew} />
      </Block>

      <Block title={t('pages.pagination.sections.embedded')} description={t('pages.pagination.texts.noBorderOwnUse')}>
        <div style={{ border: 'var(--hairline) solid var(--border)', borderRadius: 'var(--r-card)' }}>
          <Pagination total={230} page={page} size={size} onPageChange={setPage} embedded />
        </div>
      </Block>
    </div>
  );
}
