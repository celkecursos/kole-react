import type { PartialDemoTexts } from '../../types';
import type { errorPages as Pt } from '../../pt-BR/pages/error';

export const errorPages: PartialDemoTexts<typeof Pt> = {
  error: {
    texts: {
      backHome: 'Volver al inicio',
      unauthorizedAccess: 'Acceso no autorizado',
      sign: 'Iniciar sesión',
      somethingWentWrongOur: 'Algo salió mal de nuestro lado',
      tryAgain: 'Intentar de nuevo',
      incidentCode7f3a2c91: 'Código del incidente: 7F3A-2C91 · informe al soporte si el error continúa',
      pageNotFound: 'Página no encontrada',
      backPreviousPage: 'Volver a la página anterior',
      gestor: 'Gestor',
      salesManagement: 'Gestión comercial',
    },
  },
};
