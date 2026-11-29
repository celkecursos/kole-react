import type { PartialDemoTexts } from '../../types';
import type { errorPages as Pt } from '../../pt-BR/pages/error';

export const errorPages: PartialDemoTexts<typeof Pt> = {
  error: {
    texts: {
      backHome: 'Back to home',
      unauthorizedAccess: 'Unauthorized access',
      sign: 'Sign in',
      somethingWentWrongOur: 'Something went wrong on our end',
      tryAgain: 'Try again',
      incidentCode7f3a2c91: 'Incident code: 7F3A-2C91 · tell support if the error persists',
      pageNotFound: 'Page not found',
      backPreviousPage: 'Back to the previous page',
      gestor: 'Gestor',
      salesManagement: 'Sales management',
    },
  },
};
