import { ContextSwitcher } from '../../../../src';
import { useT } from '../../../i18n/useT';
import { CLMS, isClms, systemOf, type ClmsSystem } from './routes';
import { CertificateData, Certificates, CourseLessons, Forum, LessonPage, MyCourses, NewQuestion, StudentProfile, Terms, Topic } from './Student';
import { AdminCourse, AdminDashboard, Permissions, Roles, UserDetail, UserForm, Users } from './Admin';
import { Actions, Contacts, Machines, Sequence, Servers, Tags } from './Email';
import { ImportPanel } from './Import';
import { S3Upload, VideoAnalysis, VimeoDownload } from './Videos';
import './clms.css';

export { isClms };

const SYSTEMS: { id: ClmsSystem | 'site'; key: string; desc: string; icon: string; color: string; route: string }[] = [
  { id: 'admin', key: 'sysAdmin', desc: 'Celke Adm', icon: 'settings', color: 'primary', route: CLMS.admin },
  { id: 'student', key: 'sysStudent', desc: 'Celke CLMS', icon: 'play', color: 'chart-3', route: CLMS.student },
  { id: 'email', key: 'sysEmail', desc: 'Celke LeadEmail', icon: 'mail', color: 'chart-2', route: CLMS.email },
  { id: 'import', key: 'sysImport', desc: 'Celke Import', icon: 'download', color: 'chart-4', route: CLMS.import },
  { id: 'videos', key: 'sysVideos', desc: 'Celke Video', icon: 'image', color: 'chart-5', route: CLMS.videos },
];

/** The system switcher, at the top of the AppShell (each Celke system is one option). */
export function ClmsSwitcher({ route, navigate }: { route: string; navigate: (r: string) => void }) {
  const { t } = useT();
  const x = (k: string) => t(`pages.clms.texts.${k}` as never);
  return (
    <ContextSwitcher
      label={x('switchSystem')}
      options={SYSTEMS.map((s) => ({ id: s.id, name: x(s.key), description: s.desc, icon: s.icon, color: s.color }))}
      value={systemOf(route)}
      onChange={(id) => navigate(SYSTEMS.find((s) => s.id === id)!.route)}
      actions={[{ id: 'site', label: x('sysSite'), icon: 'globe' }]}
      onActionSelect={() => navigate('/site')}
    />
  );
}

/** CLMS solution: the screens of the Celke systems (student area, admin, email…), one per route. */
export function ClmsPage({ route, navigate }: { route: string; navigate: (r: string) => void }) {
  switch (route) {
    case CLMS.course:
      return <CourseLessons navigate={navigate} />;
    case CLMS.lesson:
      return <LessonPage navigate={navigate} />;
    case CLMS.forum:
      return <Forum navigate={navigate} />;
    case CLMS.topic:
      return <Topic navigate={navigate} />;
    case CLMS.newQuestion:
      return <NewQuestion navigate={navigate} />;
    case CLMS.certificates:
      return <Certificates navigate={navigate} />;
    case CLMS.certificateData:
      return <CertificateData navigate={navigate} />;
    case CLMS.terms:
      return <Terms navigate={navigate} />;
    case CLMS.profile:
      return <StudentProfile />;
    case CLMS.admin:
      return <AdminDashboard navigate={navigate} />;
    case CLMS.users:
      return <Users navigate={navigate} />;
    case CLMS.user:
      return <UserDetail navigate={navigate} />;
    case CLMS.newUser:
      return <UserForm navigate={navigate} />;
    case CLMS.roles:
      return <Roles navigate={navigate} />;
    case CLMS.permissions:
      return <Permissions />;
    case CLMS.adminCourse:
      return <AdminCourse />;
    case CLMS.email:
      return <Machines navigate={navigate} />;
    case CLMS.sequence:
      return <Sequence navigate={navigate} />;
    case CLMS.contacts:
      return <Contacts />;
    case CLMS.tags:
      return <Tags />;
    case CLMS.actions:
      return <Actions />;
    case CLMS.servers:
      return <Servers />;
    case CLMS.import:
      return <ImportPanel />;
    case CLMS.videos:
      return <VideoAnalysis />;
    case CLMS.vimeo:
      return <VimeoDownload />;
    case CLMS.s3:
      return <S3Upload />;
  }
  return <MyCourses navigate={navigate} />;
}
