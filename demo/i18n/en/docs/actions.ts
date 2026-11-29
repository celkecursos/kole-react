import type { PartialDemoTexts } from '../../types';
import type { actionsDocs as Pt } from '../../pt-BR/docs/actions';

export const actionsDocs: PartialDemoTexts<typeof Pt> = {
  button: {
    title: 'Button',
    texts: {
      summary: 'Triggers an action. It has eight colors, six appearances, three sizes, an icon, a loading state and toggle mode.',
      useSingleSolidPrimary: 'Use a single solid `primary` action per screen area; the others in `outline`, `soft` or `text`.',
      iconOnlyButtonNeeds: 'An icon-only button needs `aria-label` (the name the screen reader announces) and `tooltip` (the tooltip for sighted users).',
      defaultTypeButtonInside: 'The default is `type="button"`: inside a form, pass `type="submit"` to the button that submits.',
      loadingButtonStaysFocusable: 'With `loading`, the button stays focusable and refuses the click (`aria-busy`), instead of leaving focus like with `disabled`.',
      standardizeSeveralButtonsOnce: 'To standardize several buttons at once (color, size), use `ButtonGroup`.',
      severityPropPicksColor: 'The `severity` prop picks the color. The default is `primary`, the action blue.',
      appearancePropChangesVisual: 'The `appearance` prop changes the visual weight without changing the color.',
      anyLucideIconName: 'Any Lucide icon by name. `highlightedIcon` puts the icon in a darker segment.',
      description: 'Colors, appearances, icon and loading',
    },
    sections: {
      basic: 'Basic',
      colors: 'Colors',
      appearances: 'Appearances',
      sizesShape: 'Sizes and shape',
      icon: 'With icon',
      loadingDisabledToggle: 'Loading, disabled and toggle',
    },
  },
  buttonGroup: {
    title: 'Button group',
    texts: {
      summary: 'Buttons joined in a block (ButtonGroup), aligned in a bar (ButtonToolbar) or working as a selector (ToggleGroup).',
      alwaysPassLabelBecomes: 'Always pass `label`: it becomes the group\'s name for screen readers (`role="group"`).',
      togglegroupTakesOptionsValue: '`ToggleGroup` takes `options`, `value` and `onChange`; with `multiple`, the value is a list. Each button sets `aria-pressed`.',
      pickOptionFormChoicegroup: 'To pick an option in a form, `ChoiceGroup` has a label, error and field validation.',
      buttonsInsideInheritSeverity: 'The buttons inside inherit `severity`, `appearance`, `format` and `size`, and each one can override them.',
      description: 'Joined buttons, bar and toggle',
    },
    sections: { group: 'Group', toggle: 'Toggle', buttonBar: 'Button bar' },
  },
  dropdownMenu: {
    title: 'Dropdown menu',
    texts: {
      summary: 'A button that opens a list of actions. It accepts headings, dividers, shortcuts, links and split mode.',
      opensClickEnterDown: 'Opens on click, Enter or down arrow; the arrows move through the items and Esc closes it, returning focus to the button.',
      itemHrefBecomesLink: 'An item with `href` becomes a link. `type: \'titulo\'` and `type: \'divisor\'` organize long lists.',
      customTriggerAvatarCard: 'For a custom trigger (avatar, card), use the `trigger` prop, which receives the accessibility props to spread on the element.',
      description: 'List of actions in a button',
    },
    sections: { basic: 'Basic', splitButton: 'Split button' },
  },
  rowAction: {
    title: 'Row action',
    texts: {
      summary: 'Icon-only button for the actions on each row of a table or list: view, edit, delete.',
      useInsideActionsProp: 'Use it inside the `actions` prop of `Table`, which reserves the last column for them.',
      labelRequiredBecomesAccessible: '`label` is required: it becomes the accessible name and the button\'s tooltip.',
      keepSameOrderColors: 'Keep the same order and colors on every screen (view, edit, delete).',
      description: 'Action icon in tables',
    },
    sections: { basic: 'Basic' },
  },
  closeButton: {
    title: 'Close button',
    texts: {
      summary: 'The standard × for dialogs, cards, alerts and panels, with an accessible name and a proper touch area.',
      labelDefaultFecharBecomes: '`label` (default "Fechar") becomes the `aria-label`; change it when there\'s more than one on screen ("Fechar aviso").',
      dialogCardAlertAlready: '`Dialog`, `Card` and `Alert` already bring their own button: use this one only in app components.',
      description: 'The × of cards and panels',
    },
    sections: { variants: 'Variants' },
  },
};
