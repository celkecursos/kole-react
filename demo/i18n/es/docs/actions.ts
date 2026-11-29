import type { PartialDemoTexts } from '../../types';
import type { actionsDocs as Pt } from '../../pt-BR/docs/actions';

export const actionsDocs: PartialDemoTexts<typeof Pt> = {
  button: {
    title: 'Botón',
    texts: {
      summary: 'Dispara una acción. Tiene ocho colores, seis apariencias, tres tamaños, icono, estado de carga y modo alternancia.',
      useSingleSolidPrimary: 'Use una única acción `primary` sólida por área de la pantalla; las demás en `outline`, `soft` o `text`.',
      iconOnlyButtonNeeds: 'El botón solo con icono necesita `aria-label` (el nombre que anuncia el lector de pantalla) y `tooltip` (el globo para quien ve).',
      defaultTypeButtonInside: 'El valor predeterminado es `type="button"`: dentro de un formulario, pase `type="submit"` al botón que envía.',
      loadingButtonStaysFocusable: 'Con `loading`, el botón sigue enfocable y rechaza el clic (`aria-busy`), en vez de salir del foco como con `disabled`.',
      standardizeSeveralButtonsOnce: 'Para estandarizar varios botones a la vez (color, tamaño), use el `ButtonGroup`.',
      severityPropPicksColor: 'La prop `severity` elige el color. El predeterminado es `primary`, el azul de acción.',
      appearancePropChangesVisual: 'La prop `appearance` cambia el peso visual sin cambiar el color.',
      anyLucideIconName: 'Cualquier icono de Lucide por el nombre. `highlightedIcon` pone el icono en un segmento más oscuro.',
      description: 'Colores, apariencias, icono y carga',
    },
    sections: {
      basic: 'Básico',
      colors: 'Colores',
      appearances: 'Apariencias',
      sizesShape: 'Tamaños y formato',
      icon: 'Con icono',
      loadingDisabledToggle: 'Cargando, deshabilitado y alternancia',
    },
  },
  buttonGroup: {
    title: 'Grupo de botones',
    texts: {
      summary: 'Botones unidos en un bloque (ButtonGroup), alineados en una barra (ButtonToolbar) o funcionando como selector (ToggleGroup).',
      alwaysPassLabelBecomes: 'Pase siempre `label`: se vuelve el nombre del grupo para el lector de pantalla (`role="group"`).',
      togglegroupTakesOptionsValue: '`ToggleGroup` recibe `options`, `value` y `onChange`; con `multiple`, el valor es una lista. Cada botón marca `aria-pressed`.',
      pickOptionFormChoicegroup: 'Para elegir una opción en un formulario, `ChoiceGroup` tiene etiqueta, error y validación de campo.',
      buttonsInsideInheritSeverity: 'Los botones de adentro heredan `severity`, `appearance`, `format` y `size`, y cada uno puede sobrescribirlos.',
      description: 'Botones unidos, barra y alternancia',
    },
    sections: { group: 'Grupo', toggle: 'Alternancia', buttonBar: 'Barra de botones' },
  },
  dropdownMenu: {
    title: 'Menú desplegable',
    texts: {
      summary: 'Un botón que abre una lista de acciones. Acepta títulos, divisores, atajos, enlaces y el modo dividido.',
      opensClickEnterDown: 'Se abre con clic, Enter o flecha hacia abajo; las flechas recorren los elementos y Esc cierra devolviendo el foco al botón.',
      itemHrefBecomesLink: 'Un elemento con `href` se vuelve enlace. `type: \'titulo\'` y `type: \'divisor\'` organizan listas largas.',
      customTriggerAvatarCard: 'Para un disparador propio (avatar, tarjeta), use la prop `trigger`, que recibe las props de accesibilidad para aplicar en el elemento.',
      description: 'Lista de acciones en un botón',
    },
    sections: { basic: 'Básico', splitButton: 'Botón dividido' },
  },
  rowAction: {
    title: 'Acción de fila',
    texts: {
      summary: 'Botón solo con icono para las acciones de cada fila de una tabla o lista: ver, editar, eliminar.',
      useInsideActionsProp: 'Úselo dentro de la prop `actions` de la `Table`, que reserva la última columna para ellas.',
      labelRequiredBecomesAccessible: 'El `label` es obligatorio: se vuelve el nombre accesible y la sugerencia del botón.',
      keepSameOrderColors: 'Mantenga el mismo orden y los mismos colores en todas las pantallas (ver, editar, eliminar).',
      description: 'Icono de acción en tablas',
    },
    sections: { basic: 'Básico' },
  },
  closeButton: {
    title: 'Botón cerrar',
    texts: {
      summary: 'La × estándar de diálogos, tarjetas, alertas y paneles, con nombre accesible y área táctil adecuada.',
      labelDefaultFecharBecomes: 'El `label` (predeterminado "Fechar") se vuelve el `aria-label`; cámbielo cuando haya más de uno en la pantalla ("Fechar aviso").',
      dialogCardAlertAlready: '`Dialog`, `Card` y `Alert` ya traen su propio botón: use este solo en componentes de la app.',
      description: 'La × de tarjetas y paneles',
    },
    sections: { variants: 'Variantes' },
  },
};
