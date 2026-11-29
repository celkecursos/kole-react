import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="calendar"
      icon="calendar"
      component="Calendar"
      others={['MiniCalendar']}
      types={['CalendarEvent', 'CalendarPeriod', 'EventChange', 'RecurrenceRule', 'CalendarDraft', 'TimeRange']}
      importValue={['type CalendarEvent', 'MiniCalendar', 'expandRecurrence']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.calendar.texts.onperiodchangeReportsVisiblePeriod'))}</li>
          <li>{rich(t('docs.calendar.texts.weekDayEventsLaid'))}</li>
          <li>{rich(t('docs.calendar.texts.colorUsesTokensPrimary'))}</li>
          <li>{rich(t('docs.calendar.texts.oneventchangeEventsCanDragged'))}</li>
          <li>{rich(t('docs.calendar.texts.creatingOntimeselectReceivesRange'))}</li>
          <li>{rich(t('docs.calendar.texts.recurringEventsComputedApp'))}</li>
          <li>{rich(t('docs.calendar.texts.minicalendarPicksDayOnselect'))}</li>
          <li>{t('docs.calendar.texts.keyboardMonthArrowsMove')}</li>
        </ul>
      }
    >
      <Example id="calendar/Month" title={t('docs.calendar.sections.monthView')} />
      <Example id="calendar/Week" title={t('docs.calendar.sections.weekView')} />
      <Example id="calendar/List" title={t('docs.calendar.sections.listView')} />
      <Example id="calendar/Drag" title={t('docs.calendar.sections.dragStretch')} />
      <Example id="calendar/Repeat" title={t('docs.calendar.sections.weeklySeriesMiniCalendar')} />
      <Example id="calendar/Registration" title={t('docs.calendar.sections.createEditRepeat')} />
    </ComponentPage>
  );
}
