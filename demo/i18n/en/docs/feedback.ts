import type { PartialDemoTexts } from '../../types';
import type { feedbackDocs as Pt } from '../../pt-BR/docs/feedback';

export const feedbackDocs: PartialDemoTexts<typeof Pt> = {
  alert: {
    title: 'Alert',
    texts: {
      summary: 'A message fixed on the page: information, success, warning or error. For passing notices, use the toast.',
      dismissibleDisappearsOwnWhen: '`dismissible` disappears on its own when the × is clicked; with `onClose`, the app decides (for example, remembering that the person already dismissed it).',
      iconComesSeverityChange: 'The icon comes from the severity. Change it with `icon` or remove it with `icon={false}`.',
      feedbackActionSavedDeleted: 'Feedback for an action (saved, deleted) is a toast; the alert is for what needs to stay visible.',
      description: 'Message fixed on the page',
    },
    sections: {
      severities: 'Severities',
      appearances: 'Appearances',
      actionClose: 'With action and close',
    },
  },
  toast: {
    title: 'Toast',
    texts: {
      summary: 'A passing notice in the corner of the screen: feedback for an action (saved, deleted, failed). It goes away on its own after a few seconds.',
      usetoastAlreadyWorksInside: '`useToast()` already works inside `UiProvider`. The shortcuts are `success`, `info`, `warning` and `danger` (title, detail); `show` accepts every option.',
      hoveringFocusingToastPauses: 'Hovering or focusing the toast pauses the timer; the × closes it right away.',
      whatNeedsStayVisible: 'What needs to stay visible (due-date warning, load error) is an `Alert`, not a toast.',
      toastComponentCanAlso: 'The `Toast` component can also be used directly, as a fixed notice on the page.',
      description: 'Passing notice',
    },
    sections: {
      severities: 'Severities',
      appearancePositionDuration: 'Appearance, position and duration',
      cardFixedPage: 'Card fixed on the page',
    },
  },
  confirm: {
    title: 'Confirmation',
    texts: {
      summary: 'The \'are you sure?\' dialog as a function: await confirmar(...) returns true or false. Includes the remove shortcut and the single-button notice.',
      uiproviderAlreadyIncludesConfirmprovider: '`UiProvider` already includes `ConfirmProvider`: in the app, just use `useConfirm()`.',
      confirmarRemoveAlwaysRed: '`confirmar.remove` is always red with a trash can, so deletion looks the same across the whole system.',
      confirmarNotifyHasSingle: '`confirmar.notify` has a single button (OK) and returns a Promise that resolves on close.',
      escOutsideClickCount: 'Esc and an outside click count as declining.',
      description: 'Are you sure? and removal',
    },
    sections: { confirmRemoveNotify: 'Confirm, remove and notify' },
  },
  dialog: {
    title: 'Dialog',
    texts: {
      summary: 'A window over the page for a short task: quick registration, details, filters. It can be centered or on the side (drawer).',
      controlledAppHoldsOpen: 'It\'s controlled: the app holds `open` and closes in `onClose` (Esc, outside click and the ×). With `dismissible={false}`, only the buttons close it.',
      focusEntersDialogOpen: 'Focus enters the dialog on open, stays trapped inside it and returns to the button that opened it on close.',
      youSureUseUseconfirm: 'For "are you sure?", use `useConfirm()`, which already builds the confirmation dialog.',
      smallScreensFullscreenbelowMd: 'On small screens, `fullScreenBelow="md"` opens it full screen.',
      appearanceSideDocksDialog: '`appearance="side"` docks the dialog to the right; `tone="dark"` paints the header in the brand color.',
      description: 'Centered or side modal',
    },
    sections: { basic: 'Basic', sideDrawer: 'Side (drawer)' },
  },
  tooltip: {
    title: 'Tooltip',
    texts: {
      summary: 'A short bubble that appears on hover or focus: the name of an icon-only button, a quick explanation.',
      wrapSingleFocusableElement: 'Wrap a single focusable element (button, link). The tooltip is visual only (`aria-hidden`): the accessible name must be on the element itself, via `aria-label` or text.',
      appearsHoverKeyboardFocus: 'It appears on hover and on keyboard focus; Esc hides it. On a disabled button, the tooltip stays reachable via Tab.',
      noInteractiveContentInside: 'No interactive content inside the tooltip: for that, use `Popover`, which opens on click.',
      description: 'Bubble on hover and focus',
    },
    sections: { positions: 'Positions' },
  },
  popover: {
    title: 'Popover',
    texts: {
      summary: 'Floating content attached to an element: a longer explanation, an item\'s details. Opens on click (default), on focus or on hover.',
      defaultTriggerClickPopover: 'With the default trigger (`click`), the popover stays open until you click outside or press Esc.',
      shortPhraseOnlyNames: 'A short phrase that only names the button is a `Tooltip`; actions and forms call for `DropdownMenu` or `Dialog`.',
      popoverSwitchesSidesOwn: 'The popover switches sides on its own when it doesn\'t fit in the requested `position`.',
      description: 'Floating content on click',
    },
    sections: { clickHover: 'Click and hover' },
  },
  loading: {
    title: 'Loading',
    texts: {
      summary: 'A waiting notice with animation and message, on an area or covering the whole screen (blocking).',
      blockingWhenNothingScreen: '`blocking` is for when nothing on screen can be used (generating a file, switching company): it holds focus and gives it back when done.',
      firstLoadListsPrefer: 'On the first load of lists, prefer the `loading` of `Table` and `CardList`, which show skeletons (`Skeleton`).',
      hasRoleStatusScreen: 'It has `role="status"`: the screen reader announces the message. `logo` swaps the animation for the app\'s logo.',
      description: 'Busy screen or area',
    },
    sections: { areaBlocking: 'On an area and blocking' },
  },
  spinner: {
    title: 'Spinner',
    texts: {
      summary: 'Activity indicator in three shapes (ring, pulse, dots), with color and size.',
      labelAlwaysAnnouncedScreen: '`label` is always announced to the screen reader (`role="status"`); `showLabel` also shows it on screen.',
      insideButtonUseButton: 'Inside a button, use `Button`\'s `loading`, which already swaps the icon for the spinner.',
      sizeAlsoAcceptsCss: '`size` also accepts a CSS measure (`"3rem"`).',
      description: 'Activity indicator',
    },
    sections: { shapesColorsSizes: 'Shapes, colors and sizes' },
  },
  skeleton: {
    title: 'Skeleton',
    texts: {
      summary: 'An animated silhouette in place of content that is still loading, so the page doesn\'t jump when the data arrives.',
      decorativeAriaHiddenAnnounce: 'It\'s decorative (`aria-hidden`): announce the wait another way, such as `aria-busy` on the area or a `Spinner`.',
      makeSkeletonSizeReal: 'Make the skeleton the size of the real content: same number of lines, same height.',
      tableCardlistAlreadyShow: '`Table` and `CardList` already show skeletons with `loading`.',
      description: 'Content silhouette',
    },
    sections: { cardLoading: 'Card loading' },
  },
  progress: {
    title: 'Progress',
    texts: {
      summary: 'Progress bar: upload, target, steps. It shows the value in several ways and accepts colored segments.',
      alwaysPassLabelBars: 'Always pass `label`: it\'s the bar\'s name (`role="progressbar"`) for screen readers.',
      formatChangesValueText: '`format` changes the value text (e.g. "3 of 8 steps"). `milestones` draws marks on the track.',
      withoutKnowingHowMuch: 'Without knowing how much is left, use `Spinner` or `Loading` instead of a bar that doesn\'t move.',
      description: 'Progress bar',
    },
    sections: { variations: 'Variations' },
  },
  emptyState: {
    title: 'Empty',
    texts: {
      summary: 'What to show when there\'s nothing: a list with no records, a search with no results, an empty inbox.',
      sayWhatWouldHappen: 'Say what would happen here and what the next step is; when there is one, offer the action as a button.',
      tableCardlistAlreadyHave: '`Table` and `CardList` already have the empty state through the `emptyTitle`, `emptyDescription` and `emptyActions` props.',
      description: 'Nothing to show',
    },
    sections: { withoutAction: 'With and without action' },
  },
};
