import { useState, type FormEvent } from 'react';
import {
  Accordion,
  AccordionItem,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CheckboxField,
  ContentCard,
  CtaBanner,
  EmailField,
  EmptyState,
  FeatureCard,
  HeroSection,
  Icon,
  PillFilter,
  PricingCard,
  SearchInput,
  SectionHeader,
  SiteSection,
  StatsBar,
  TestimonialCard,
  TextField,
} from '../../../src';
import { useT } from '../../i18n/useT';
import { Image } from './Site';

/*
 * Course pages of the template website: catalog, course sales page and a free
 * material that asks for name and email. Fixed sample data, for the visual test.
 */

type Category = 'backend' | 'frontend' | 'database';
type Level = 'beginner' | 'intermediate' | 'advanced';

interface Course {
  n: number;
  category: Category;
  level: Level;
  hours: number;
  lessons: number;
  popular?: boolean;
}

const COURSES: Course[] = [
  { n: 1, category: 'backend', level: 'beginner', hours: 4, lessons: 22, popular: true },
  { n: 2, category: 'frontend', level: 'intermediate', hours: 32, lessons: 96, popular: true },
  { n: 3, category: 'backend', level: 'beginner', hours: 24, lessons: 70, popular: true },
  { n: 4, category: 'database', level: 'beginner', hours: 18, lessons: 54 },
  { n: 5, category: 'frontend', level: 'beginner', hours: 20, lessons: 62 },
  { n: 6, category: 'backend', level: 'intermediate', hours: 28, lessons: 80 },
  { n: 7, category: 'frontend', level: 'beginner', hours: 22, lessons: 66 },
  { n: 8, category: 'database', level: 'advanced', hours: 16, lessons: 44 },
];

/** Modules of the sample course: lessons and their minutes. */
const MODULES = [
  [6, 8, 12, 9],
  [10, 14, 11, 16, 9],
  [12, 15, 18, 10, 14, 11],
  [13, 17, 12, 15],
  [9, 12, 10],
];

function useCourses() {
  const { t } = useT();
  const x = (k: string, v?: Record<string, string | number>) => t(`pages.siteCourses.texts.${k}` as never, v as never);
  return { x, title: (c: Course) => x(`c${c.n}`), summary: (c: Course) => x(`s${c.n}`) };
}

function CourseCard({ course }: { course: Course }) {
  const { x, title, summary } = useCourses();
  return (
    <ContentCard
      href="/site/courses/course"
      media={<Image legendNode={x(course.category)} ratio="16 / 9" />}
      tags={
        <>
          <Badge color="primary" appearance="soft" format="pill" label={x(course.category)} />
          {course.popular && <Badge color="accent" format="pill" label={x('mostWantedBadge')} />}
        </>
      }
      title={title(course)}
      summary={summary(course)}
      footer={`${x(course.level)} · ${x('hoursLessons', { hours: course.hours, lessons: course.lessons })}`}
    />
  );
}

/* ---------------- Cursos ---------------- */

export function Courses({ navigate }: { navigate: (route: string) => void }) {
  const { t } = useT();
  const { x, title } = useCourses();
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | Category>('all');
  const filtered = COURSES.filter((c) => (category === 'all' || c.category === category) && (!search || title(c).toLowerCase().includes(search.toLowerCase())));
  return (
    <>
      <SiteSection background="surface" label={x('courses')}>
        <Breadcrumb items={[{ label: t('pages.site.texts.home'), route: '/site', icon: 'house' }, { label: x('courses') }]} />
        <SectionHeader
          level={1}
          size="page"
          title={x('courses')}
          description={x('coursesDescription')}
          action={<SearchInput value={term} onChange={setTerm} onSearch={setSearch} placeholder={x('searchCourses')} />}
        />
        <PillFilter
          label={x('category')}
          layout="scroll"
          value={category}
          onChange={(c) => setCategory(c as 'all' | Category)}
          options={(['all', 'backend', 'frontend', 'database'] as const).map((c) => ({ value: c, label: x(c) }))}
        />
      </SiteSection>
      {category === 'all' && !search && (
        <SiteSection label={x('mostWanted')}>
          <SectionHeader title={x('mostWanted')} />
          <div className="demo-site-grid demo-site-grid--300">
            {COURSES.filter((c) => c.popular).map((c) => (
              <CourseCard key={c.n} course={c} />
            ))}
          </div>
        </SiteSection>
      )}
      <SiteSection spacing="wide" label={x('allCourses')}>
        <SectionHeader title={x('allCourses')} />
        {filtered.length ? (
          <div className="demo-site-grid demo-site-grid--260">
            {filtered.map((c) => (
              <CourseCard key={c.n} course={c} />
            ))}
          </div>
        ) : (
          <EmptyState title={x('noCourses')} description={x('noCoursesText')} icon="search" />
        )}
      </SiteSection>
      <SiteSection spacing="wide" label={x('freeMaterial')}>
        <CtaBanner
          title={x('notSureWhere')}
          description={x('notSureWhereText')}
          actions={<Button label={x('getFreeMaterial')} size="large" severity="accent" onClick={() => navigate('/site/free-material')} />}
        />
      </SiteSection>
    </>
  );
}

/* ---------------- Curso (página de vendas) ---------------- */

export function CoursePage({ navigate }: { navigate: (route: string) => void }) {
  const { t } = useT();
  const { x, title, summary } = useCourses();
  const course = COURSES[0];
  const lessons = MODULES.flat().length;
  const minutes = MODULES.flat().reduce((s, m) => s + m, 0);
  const hours = Math.round(minutes / 60);
  return (
    <>
      <HeroSection
        top={<Breadcrumb items={[{ label: t('pages.site.texts.home'), route: '/site', icon: 'house' }, { label: x('courses'), route: '/site/courses' }, { label: title(course) }]} />}
        eyebrowBadge={`${x(course.category)} · ${x(course.level)}`}
        title={title(course)}
        description={summary(course)}
        aside={
          <div className="demo-site-hero-media">
            <div className="demo-site-hero-background" aria-hidden="true" />
            <Image legendNode={x('presentationVideo')} ratio="16 / 9" className="demo-site-img--dark" />
          </div>
        }
      >
        <div className="demo-line">
          <Button label={x('enroll')} size="large" severity="accent" onClick={() => navigate('/site/contact')} />
          <Button label={x('seeContent')} size="large" severity="secondary" appearance="outline" onClick={() => document.getElementById('demo-course-content')?.scrollIntoView({ behavior: 'smooth' })} />
        </div>
        <StatsBar
          appearance="simple"
          label={x('courseFigures')}
          items={[
            { value: String(course.hours), label: x('hoursOfContent') },
            { value: String(course.lessons), label: x('lessons') },
            { value: '3.400', suffix: '+', label: x('students') },
            { value: '4,9', label: x('rating') },
          ]}
        />
      </HeroSection>

      <SiteSection label={x('whatYouWillLearn')}>
        <SectionHeader title={x('whatYouWillLearn')} />
        <div className="demo-site-grid demo-site-grid--340">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <FeatureCard key={n} format="horizontal" icon="check" title={x(`learn${n}`)} />
          ))}
        </div>
      </SiteSection>

      <div id="demo-course-content">
        <SiteSection width="narrow" label={x('courseContent')}>
          <SectionHeader title={x('courseContent')} description={x('courseContentDescription', { modules: MODULES.length, lessons, hours })} />
          <Accordion icon="more" defaultOpenItems={['0']}>
            {MODULES.map((mins, i) => (
              <AccordionItem
                key={i}
                value={String(i)}
                title={
                  <span className="demo-site-module-title">
                    {x(`module${i + 1}`)}
                    <small>{x('moduleSummary', { lessons: mins.length, minutes: mins.reduce((s, m) => s + m, 0) })}</small>
                  </span>
                }
              >
                <ol className="demo-site-lessons">
                  {mins.map((m, j) => (
                    <li key={j}>
                      <Icon icon="play" />
                      <span>{x('lessonN', { n: MODULES.slice(0, i).flat().length + j + 1 })}</span>
                      <small>{x('minutes', { n: m })}</small>
                    </li>
                  ))}
                </ol>
              </AccordionItem>
            ))}
          </Accordion>
        </SiteSection>
      </div>

      <SiteSection spacing="wide" background="surface" label={x('investment')}>
        <div className="demo-site-split demo-site-course-offer">
          <div className="demo-site-text">
            <SectionHeader eyebrow={x('investment')} title={x('fullAccess')} description={x('oneYearAccess')} />
            <p className="demo-site-guarantee">
              <Icon icon="shield" />
              {x('guarantee')}
            </p>
          </div>
          <PricingCard
            name={title(course)}
            description={x('cashPrice')}
            price="297"
            items={[1, 2, 3, 4, 5].map((n) => x(`include${n}`))}
            featured
            accentLabel={x('mostWantedBadge')}
            action={<Button label={x('enroll')} block size="large" severity="accent" onClick={() => navigate('/site/contact')} />}
          />
        </div>
      </SiteSection>

      <SiteSection label={x('whatStudentsSay')}>
        <SectionHeader title={x('whatStudentsSay')} />
        <div className="demo-site-grid demo-site-grid--320">
          {[1, 2, 3].map((n) => (
            <TestimonialCard key={n} text={x(`testimonial${n}`)} name={x('studentName')} role={x('studentRole')} rating={n === 3 ? 4 : 5} />
          ))}
        </div>
      </SiteSection>

      <SiteSection width="narrow" label={x('faq')}>
        <SectionHeader title={x('faq')} align="center" />
        <Accordion icon="more" defaultOpenItems={['0']}>
          {[1, 2, 3, 4].map((n, i) => (
            <AccordionItem key={n} value={String(i)} title={x(`faqQ${n}`)}>
              {x(`faqA${n}`)}
            </AccordionItem>
          ))}
        </Accordion>
      </SiteSection>

      <SiteSection spacing="wide" label={x('readyToStart')}>
        <CtaBanner
          title={x('readyToStart')}
          description={x('readyToStartText')}
          actions={<Button label={x('enroll')} size="large" severity="accent" onClick={() => navigate('/site/contact')} />}
        />
      </SiteSection>
    </>
  );
}

/* ---------------- Material gratuito ---------------- */

export function FreeMaterial() {
  const { x } = useCourses();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const required = (v: string) => (attempted && !v.trim() ? x('fieldRequired') : undefined);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    if (!name.trim() || !email.trim() || !consent) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    setSending(false);
    setSent(true);
  };

  return (
    <>
      <SiteSection spacing="wide" background="surface" label={x('freeMaterial')}>
        <div className="demo-site-split">
          <div className="demo-site-text">
            <Badge color="accent" format="pill" label={x('freeMaterial')} />
            <h1>{x('freeMaterialTitle')}</h1>
            <p>{x('freeMaterialDescription')}</p>
            <h2>{x('whatsInside')}</h2>
            <ul className="demo-site-checklist">
              {[1, 2, 3, 4].map((n) => (
                <li key={n}>
                  <Icon icon="check" />
                  {x(`inside${n}`)}
                </li>
              ))}
            </ul>
          </div>
          <Card className="demo-site-form">
            {sent ? (
              <EmptyState title={x('materialReady')} description={x('materialReadyText')} icon="circle-check">
                <Button label={x('downloadMaterial')} icon="download" size="large" />
              </EmptyState>
            ) : (
              <form className="demo-site-material-form" onSubmit={submit} noValidate>
                <Image legendNode={x('ebookCover')} ratio="16 / 9" />
                <TextField label={x('fullName')} autoComplete="name" required value={name} onChange={setName} error={required(name)} />
                <EmailField label={x('email')} autoComplete="email" required value={email} onChange={setEmail} error={required(email)} />
                <CheckboxField label={x('consent')} required value={consent} onChange={setConsent} error={attempted && !consent ? x('consentRequired') : undefined} />
                <Button type="submit" label={x('getMaterial')} icon="download" size="large" block loading={sending} />
              </form>
            )}
          </Card>
        </div>
      </SiteSection>
      {sent && (
        <SiteSection spacing="wide" label={x('featuredCourses')}>
          <SectionHeader title={x('featuredCourses')} />
          <div className="demo-site-grid demo-site-grid--300">
            {COURSES.filter((c) => c.popular).map((c) => (
              <CourseCard key={c.n} course={c} />
            ))}
          </div>
        </SiteSection>
      )}
    </>
  );
}
