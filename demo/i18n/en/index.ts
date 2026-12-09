/** Demo texts in English. Partial: whatever's missing comes out in pt-BR. */
import type { PartialDemoTexts } from '../types';
import { menu } from './menu';
import { generalPages } from './pages/general';
import { tablesPages } from './pages/tables';
import { uiPages } from './pages/ui';
import { advancedPages } from './pages/advanced';
import { appsPages } from './pages/apps';
import { financePages } from './pages/finance';
import { clmsPages } from './pages/clms';
import { examsAppPages } from './pages/examsApp';
import { sitePages } from './pages/site';
import { errorPages } from './pages/error';
import { guidesDocs } from './docs/guides';
import { actionsDocs } from './docs/actions';
import { formsDocs } from './docs/forms';
import { dataDocs } from './docs/data';
import { feedbackDocs } from './docs/feedback';
import { navigationDocs } from './docs/navigation';
import { screensDocs } from './docs/screens';

export const demoTextsEn: PartialDemoTexts = {
  menu,
  pages: { ...generalPages, ...tablesPages, ...uiPages, ...advancedPages, ...appsPages, ...financePages, ...clmsPages, ...examsAppPages, ...sitePages, ...errorPages },
  docs: { ...guidesDocs, ...actionsDocs, ...formsDocs, ...dataDocs, ...feedbackDocs, ...navigationDocs, ...screensDocs },
};
