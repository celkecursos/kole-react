import type { TextosDemoParciais } from '../../tipos';
import type { docsFeedback as Pt } from '../../pt-BR/docs/feedback';

export const docsFeedback: TextosDemoParciais<typeof Pt> = {
  alerta: {
    titulo: 'Alerta',
    textos: {
      resumo: 'Mensaje fijo en la página: información, éxito, atención o error. Para avisos pasajeros, use el toast.',
      dispensavelSomeSozinhoAo: '`dismissible` desaparece solo al hacer clic en la ×; con `onClose`, decide la app (por ejemplo, recordar que la persona ya lo descartó).',
      oIconeVemDa: 'El icono viene de la severidad. Cámbielo con `icon` o quítelo con `icon={false}`.',
      retornoDeUmaAcao: 'El retorno de una acción (guardó, eliminó) es toast; la alerta es para lo que tiene que seguir visible.',
      descricao: 'Mensaje fijo en la página',
    },
    secoes: {
      severidades: 'Severidades',
      aparencias: 'Apariencias',
      comAcaoEFechar: 'Con acción y cerrar',
    },
  },
  toast: {
    titulo: 'Toast',
    textos: {
      resumo: 'Aviso pasajero en la esquina de la pantalla: retorno de una acción (guardó, eliminó, falló). Se va solo después de algunos segundos.',
      usetoastJaFuncionaDentro: '`useToast()` ya funciona dentro del `UiProvider`. Los atajos son `success`, `info`, `warning` y `danger` (título, detalle); `show` acepta todas las opciones.',
      passarOMouseOu: 'Pasar el mouse o el foco sobre el toast pausa el tiempo; la × lo cierra de inmediato.',
      oQuePrecisaContinuar: 'Lo que tiene que seguir visible (aviso de vencimiento, error de carga) es `Alert`, no toast.',
      oComponenteToastTambem: 'El componente `Toast` también se puede usar directo, como aviso fijo en la página.',
      descricao: 'Aviso pasajero',
    },
    secoes: {
      severidades: 'Severidades',
      aparenciaPosicaoEDuracao: 'Apariencia, posición y duración',
      cartaoFixoNaPagina: 'Tarjeta fija en la página',
    },
  },
  confirmacao: {
    titulo: 'Confirmación',
    textos: {
      resumo: 'El diálogo de \'¿está seguro?\' como una función: await confirmar(...) devuelve true o false. Incluye el atajo de eliminación y el aviso de un solo botón.',
      oProvedoruiJaInclui: 'El `UiProvider` ya incluye el `ConfirmProvider`: en la app, basta `useConfirm()`.',
      confirmarRemoverESempre: '`confirmar.remove` es siempre rojo y con papelera, para que la eliminación se vea igual en todo el sistema.',
      confirmarAvisarTemUm: '`confirmar.notify` tiene un solo botón (OK) y devuelve una Promise que se resuelve al cerrar.',
      escECliqueFora: 'Esc y el clic fuera cuentan como rechazar.',
      descricao: '¿Está seguro? y eliminación',
    },
    secoes: { confirmarRemoverEAvisar: 'Confirmar, eliminar y avisar' },
  },
  dialogo: {
    titulo: 'Diálogo',
    textos: {
      resumo: 'Ventana sobre la página para una tarea corta: registro rápido, detalles, filtros. Puede ser central o lateral (cajón).',
      eControladoOApp: 'Es controlado: la app guarda el `open` y cierra en `onClose` (Esc, clic fuera y la ×). Con `dismissible={false}`, solo los botones lo cierran.',
      oFocoEntraNo: 'El foco entra en el diálogo al abrir, queda atrapado dentro de él y vuelve al botón que lo abrió al cerrar.',
      paraTemCertezaUse: 'Para "¿está seguro?", use `useConfirm()`, que ya arma el diálogo de confirmación.',
      emTelasPequenasTelacheiaabaixo: 'En pantallas pequeñas, `fullScreenBelow="md"` lo abre en pantalla completa.',
      aparenciaLateralEncostaO: '`appearance="side"` pega el diálogo a la derecha; `tone="dark"` pinta el encabezado con el color de la marca.',
      descricao: 'Modal central o lateral',
    },
    secoes: { basico: 'Básico', lateralGaveta: 'Lateral (cajón)' },
  },
  dica: {
    titulo: 'Sugerencia',
    textos: {
      resumo: 'Globo corto que aparece al pasar el mouse o enfocar el elemento: el nombre de un botón solo con icono, una explicación rápida.',
      envolvaUmUnicoElemento: 'Envuelva un único elemento enfocable (botón, enlace). La sugerencia es solo visual (`aria-hidden`): el nombre accesible tiene que estar en el propio elemento, por `aria-label` o texto.',
      apareceNoHoverE: 'Aparece al pasar el mouse y con el foco del teclado; Esc la oculta. En un botón deshabilitado, la sugerencia sigue accesible por el Tab.',
      nadaDeConteudoInterativo: 'Nada de contenido interactivo dentro de la sugerencia: para eso, use el `Popover`, que se abre con el clic.',
      descricao: 'Globo al pasar el mouse y con el foco',
    },
    secoes: { posicoes: 'Posiciones' },
  },
  balao: {
    titulo: 'Globo',
    textos: {
      resumo: 'Contenido flotante sujeto a un elemento: explicación más larga, detalles de un elemento. Se abre con el clic (predeterminado), con el foco o al pasar el mouse.',
      comOGatilhoPadrao: 'Con el disparador predeterminado (`click`), el globo queda abierto hasta hacer clic fuera o pulsar Esc.',
      fraseCurtaQueSo: 'Una frase corta que solo nombra el botón es `Tooltip`; acciones y formularios piden `DropdownMenu` o `Dialog`.',
      oBalaoTrocaDe: 'El globo cambia de lado solo cuando no cabe en la `position` pedida.',
      descricao: 'Contenido flotante con el clic',
    },
    secoes: { cliqueEPassar: 'Clic y pasar el mouse' },
  },
  carregando: {
    titulo: 'Cargando',
    textos: {
      resumo: 'Aviso de espera con animación y mensaje, en un área o cubriendo toda la pantalla (bloqueante).',
      bloqueanteEParaQuando: '`blocking` es para cuando nada en la pantalla se puede usar (generar archivo, cambiar de empresa): retiene el foco y lo devuelve al terminar.',
      naPrimeiraCargaDe: 'En la primera carga de listas, prefiera el `loading` de la `Table` y de la `CardList`, que muestran siluetas (`Skeleton`).',
      temRoleStatusO: 'Tiene `role="status"`: el lector de pantalla anuncia el mensaje. `logo` cambia la animación por el logotipo de la app.',
      descricao: 'Pantalla o área ocupada',
    },
    secoes: { emAreaEBloqueante: 'En área y bloqueante' },
  },
  girador: {
    titulo: 'Indicador de carga',
    textos: {
      resumo: 'Indicador de actividad en tres formas (anillo, pulso, puntos), con color y tamaño.',
      oRotuloESempre: 'El `label` siempre se anuncia al lector de pantalla (`role="status"`); `showLabel` también lo muestra en pantalla.',
      dentroDeBotaoUse: 'Dentro de un botón, use el `loading` del `Button`, que ya cambia el icono por el indicador.',
      tamanhoAceitaTambemUma: '`size` acepta también una medida CSS (`"3rem"`).',
      descricao: 'Indicador de actividad',
    },
    secoes: { formasCoresETamanhos: 'Formas, colores y tamaños' },
  },
  skeleton: {
    titulo: 'Skeleton',
    textos: {
      resumo: 'Silueta animada en lugar del contenido que todavía está cargando, para que la página no salte cuando llegan los datos.',
      eDecorativoAriaHidden: 'Es decorativo (`aria-hidden`): anuncie la espera de otra forma, como `aria-busy` en el área o un `Spinner`.',
      facaASilhuetaDo: 'Haga la silueta del tamaño del contenido real: mismo número de líneas, misma altura.',
      tabelaEListacardsJa: '`Table` y `CardList` ya muestran siluetas con `loading`.',
      descricao: 'Silueta del contenido',
    },
    secoes: { cartaoCarregando: 'Tarjeta cargando' },
  },
  progresso: {
    titulo: 'Progreso',
    textos: {
      resumo: 'Barra de avance: envío, meta, etapas. Muestra el valor de varias formas y acepta segmentos de color.',
      passeSempreRotuloE: 'Pase siempre `label`: es el nombre de la barra (`role="progressbar"`) para el lector de pantalla.',
      formatarTrocaOTexto: '`format` cambia el texto del valor (ej.: "3 de 8 etapas"). `milestones` dibuja marcas en el riel.',
      semSaberQuantoFalta: 'Sin saber cuánto falta, use `Spinner` o `Loading` en vez de una barra que no avanza.',
      descricao: 'Barra de avance',
    },
    secoes: { variacoes: 'Variaciones' },
  },
  vazio: {
    titulo: 'Vacío',
    textos: {
      resumo: 'Qué mostrar cuando no hay nada: lista sin registros, búsqueda sin resultado, bandeja de entrada vacía.',
      digaOQueAconteceria: 'Diga lo que pasaría aquí y cuál es el próximo paso; cuando lo haya, ofrezca la acción en un botón.',
      tabelaEListacardsJa: '`Table` y `CardList` ya tienen el estado vacío por las props `emptyTitle`, `emptyDescription` y `emptyActions`.',
      descricao: 'Nada para mostrar',
    },
    secoes: { comESemAcao: 'Con y sin acción' },
  },
};
