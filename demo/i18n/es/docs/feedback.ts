import type { PartialDemoTexts } from '../../types';
import type { feedbackDocs as Pt } from '../../pt-BR/docs/feedback';

export const feedbackDocs: PartialDemoTexts<typeof Pt> = {
  alert: {
    title: 'Alerta',
    texts: {
      summary: 'Mensaje fijo en la página: información, éxito, atención o error. Para avisos pasajeros, use el toast.',
      dismissibleDisappearsOwnWhen: '`dismissible` desaparece solo al hacer clic en la ×; con `onClose`, decide la app (por ejemplo, recordar que la persona ya lo descartó).',
      iconComesSeverityChange: 'El icono viene de la severidad. Cámbielo con `icon` o quítelo con `icon={false}`.',
      feedbackActionSavedDeleted: 'El retorno de una acción (guardó, eliminó) es toast; la alerta es para lo que tiene que seguir visible.',
      description: 'Mensaje fijo en la página',
    },
    sections: {
      severities: 'Severidades',
      appearances: 'Apariencias',
      actionClose: 'Con acción y cerrar',
    },
  },
  toast: {
    title: 'Toast',
    texts: {
      summary: 'Aviso pasajero en la esquina de la pantalla: retorno de una acción (guardó, eliminó, falló). Se va solo después de algunos segundos.',
      usetoastAlreadyWorksInside: '`useToast()` ya funciona dentro del `UiProvider`. Los atajos son `success`, `info`, `warning` y `danger` (título, detalle); `show` acepta todas las opciones.',
      hoveringFocusingToastPauses: 'Pasar el mouse o el foco sobre el toast pausa el tiempo; la × lo cierra de inmediato.',
      whatNeedsStayVisible: 'Lo que tiene que seguir visible (aviso de vencimiento, error de carga) es `Alert`, no toast.',
      toastComponentCanAlso: 'El componente `Toast` también se puede usar directo, como aviso fijo en la página.',
      description: 'Aviso pasajero',
    },
    sections: {
      severities: 'Severidades',
      appearancePositionDuration: 'Apariencia, posición y duración',
      cardFixedPage: 'Tarjeta fija en la página',
    },
  },
  confirm: {
    title: 'Confirmación',
    texts: {
      summary: 'El diálogo de \'¿está seguro?\' como una función: await confirmar(...) devuelve true o false. Incluye el atajo de eliminación y el aviso de un solo botón.',
      uiproviderAlreadyIncludesConfirmprovider: 'El `UiProvider` ya incluye el `ConfirmProvider`: en la app, basta `useConfirm()`.',
      confirmarRemoveAlwaysRed: '`confirmar.remove` es siempre rojo y con papelera, para que la eliminación se vea igual en todo el sistema.',
      confirmarNotifyHasSingle: '`confirmar.notify` tiene un solo botón (OK) y devuelve una Promise que se resuelve al cerrar.',
      escOutsideClickCount: 'Esc y el clic fuera cuentan como rechazar.',
      description: '¿Está seguro? y eliminación',
    },
    sections: { confirmRemoveNotify: 'Confirmar, eliminar y avisar' },
  },
  dialog: {
    title: 'Diálogo',
    texts: {
      summary: 'Ventana sobre la página para una tarea corta: registro rápido, detalles, filtros. Puede ser central o lateral (cajón).',
      controlledAppHoldsOpen: 'Es controlado: la app guarda el `open` y cierra en `onClose` (Esc, clic fuera y la ×). Con `dismissible={false}`, solo los botones lo cierran.',
      focusEntersDialogOpen: 'El foco entra en el diálogo al abrir, queda atrapado dentro de él y vuelve al botón que lo abrió al cerrar.',
      youSureUseUseconfirm: 'Para "¿está seguro?", use `useConfirm()`, que ya arma el diálogo de confirmación.',
      smallScreensFullscreenbelowMd: 'En pantallas pequeñas, `fullScreenBelow="md"` lo abre en pantalla completa.',
      appearanceSideDocksDialog: '`appearance="side"` pega el diálogo a la derecha; `tone="dark"` pinta el encabezado con el color de la marca.',
      description: 'Modal central o lateral',
    },
    sections: { basic: 'Básico', sideDrawer: 'Lateral (cajón)' },
  },
  tooltip: {
    title: 'Sugerencia',
    texts: {
      summary: 'Globo corto que aparece al pasar el mouse o enfocar el elemento: el nombre de un botón solo con icono, una explicación rápida.',
      wrapSingleFocusableElement: 'Envuelva un único elemento enfocable (botón, enlace). La sugerencia es solo visual (`aria-hidden`): el nombre accesible tiene que estar en el propio elemento, por `aria-label` o texto.',
      appearsHoverKeyboardFocus: 'Aparece al pasar el mouse y con el foco del teclado; Esc la oculta. En un botón deshabilitado, la sugerencia sigue accesible por el Tab.',
      noInteractiveContentInside: 'Nada de contenido interactivo dentro de la sugerencia: para eso, use el `Popover`, que se abre con el clic.',
      description: 'Globo al pasar el mouse y con el foco',
    },
    sections: { positions: 'Posiciones' },
  },
  popover: {
    title: 'Globo',
    texts: {
      summary: 'Contenido flotante sujeto a un elemento: explicación más larga, detalles de un elemento. Se abre con el clic (predeterminado), con el foco o al pasar el mouse.',
      defaultTriggerClickPopover: 'Con el disparador predeterminado (`click`), el globo queda abierto hasta hacer clic fuera o pulsar Esc.',
      shortPhraseOnlyNames: 'Una frase corta que solo nombra el botón es `Tooltip`; acciones y formularios piden `DropdownMenu` o `Dialog`.',
      popoverSwitchesSidesOwn: 'El globo cambia de lado solo cuando no cabe en la `position` pedida.',
      description: 'Contenido flotante con el clic',
    },
    sections: { clickHover: 'Clic y pasar el mouse' },
  },
  loading: {
    title: 'Cargando',
    texts: {
      summary: 'Aviso de espera con animación y mensaje, en un área o cubriendo toda la pantalla (bloqueante).',
      blockingWhenNothingScreen: '`blocking` es para cuando nada en la pantalla se puede usar (generar archivo, cambiar de empresa): retiene el foco y lo devuelve al terminar.',
      firstLoadListsPrefer: 'En la primera carga de listas, prefiera el `loading` de la `Table` y de la `CardList`, que muestran siluetas (`Skeleton`).',
      hasRoleStatusScreen: 'Tiene `role="status"`: el lector de pantalla anuncia el mensaje. `logo` cambia la animación por el logotipo de la app.',
      description: 'Pantalla o área ocupada',
    },
    sections: { areaBlocking: 'En área y bloqueante' },
  },
  spinner: {
    title: 'Indicador de carga',
    texts: {
      summary: 'Indicador de actividad en tres formas (anillo, pulso, puntos), con color y tamaño.',
      labelAlwaysAnnouncedScreen: 'El `label` siempre se anuncia al lector de pantalla (`role="status"`); `showLabel` también lo muestra en pantalla.',
      insideButtonUseButton: 'Dentro de un botón, use el `loading` del `Button`, que ya cambia el icono por el indicador.',
      sizeAlsoAcceptsCss: '`size` acepta también una medida CSS (`"3rem"`).',
      description: 'Indicador de actividad',
    },
    sections: { shapesColorsSizes: 'Formas, colores y tamaños' },
  },
  skeleton: {
    title: 'Skeleton',
    texts: {
      summary: 'Silueta animada en lugar del contenido que todavía está cargando, para que la página no salte cuando llegan los datos.',
      decorativeAriaHiddenAnnounce: 'Es decorativo (`aria-hidden`): anuncie la espera de otra forma, como `aria-busy` en el área o un `Spinner`.',
      makeSkeletonSizeReal: 'Haga la silueta del tamaño del contenido real: mismo número de líneas, misma altura.',
      tableCardlistAlreadyShow: '`Table` y `CardList` ya muestran siluetas con `loading`.',
      description: 'Silueta del contenido',
    },
    sections: { cardLoading: 'Tarjeta cargando' },
  },
  progress: {
    title: 'Progreso',
    texts: {
      summary: 'Barra de avance: envío, meta, etapas. Muestra el valor de varias formas y acepta segmentos de color.',
      alwaysPassLabelBars: 'Pase siempre `label`: es el nombre de la barra (`role="progressbar"`) para el lector de pantalla.',
      formatChangesValueText: '`format` cambia el texto del valor (ej.: "3 de 8 etapas"). `milestones` dibuja marcas en el riel.',
      withoutKnowingHowMuch: 'Sin saber cuánto falta, use `Spinner` o `Loading` en vez de una barra que no avanza.',
      description: 'Barra de avance',
    },
    sections: { variations: 'Variaciones' },
  },
  emptyState: {
    title: 'Vacío',
    texts: {
      summary: 'Qué mostrar cuando no hay nada: lista sin registros, búsqueda sin resultado, bandeja de entrada vacía.',
      sayWhatWouldHappen: 'Diga lo que pasaría aquí y cuál es el próximo paso; cuando lo haya, ofrezca la acción en un botón.',
      tableCardlistAlreadyHave: '`Table` y `CardList` ya tienen el estado vacío por las props `emptyTitle`, `emptyDescription` y `emptyActions`.',
      description: 'Nada para mostrar',
    },
    sections: { withoutAction: 'Con y sin acción' },
  },
};
