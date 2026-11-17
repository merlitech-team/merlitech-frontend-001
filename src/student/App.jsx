import { useEffect, useState } from 'react';
import styles from './App.module.css';

import Courses from './pages/courses';
import Lessons from './pages/lessons';
import Resources from './pages/resources';
import Tasks from './pages/tasks';
import Payments from './pages/payments';
import Akodee from './pages/AKoDeE';

import {
  fetchCourses,
  fetchLessons,
} from './toBackE/lesFromBE';
import { fetchStudentResources } from './toBackE/resFromBE';
import { fetchTasks } from './toBackE/tasksFromBE';
import { getCash, setCash } from './cashe';
import { apiReq } from './toBackend/api';

const MENU_ITEMS = [
  { key: 'courses', label: 'Courses' },
  { key: 'lessons', label: 'Lessons' },
  { key: 'resources', label: 'Resources' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'payments', label: 'Payments' },
  { key: 'AKoDee', label: 'AKodeE' },
];

export default function App({ user: propUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('courses');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(
    () => propUser || getCash('user', {})
  );
  const userInitial = (currentUser?.name || 'S').charAt(0).toUpperCase();

  // Check if student has paid (defaults to false until confirmed true)
  const isPaid = Boolean(currentUser?.isPaid);

  const [counts, setCounts] = useState({
    courses: 0,
    lessons: 0,
    resources: 0,
    tasks: 0,
  });

  const updateCount = (key, value) => {
    setCounts(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  function handleLogoutClick() {
    setProfileOpen(false);
    localStorage.clear();
    setCash('user', null);
    setCash('token', null);
    setCash('studentCourses', null);
    setCash('studentLessons', null);
    setCash('studentResources', null);
    setCash('tasks', null);

    if (onLogout) {
      onLogout();
    } else {
      window.location.href = '/login';
    }
  }

  // Fetch live profile so dashboard unlocks immediately once admin ticks Paid
  useEffect(() => {
    async function syncProfileAndMetrics() {
      try {
        const token = getCash('token') || currentUser?.token || '';
        const profileRes = await apiReq('/merlitech/profile', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (profileRes?.success && profileRes.data) {
          const updatedUser = { ...currentUser, ...profileRes.data, token };
          setCurrentUser(updatedUser);
          setCash('user', updatedUser);
        }

        const [
          coursesRes,
          lessonsRes,
          resourcesRes,
          tasksRes,
        ] = await Promise.all([
          fetchCourses(true),
          fetchLessons(true),
          fetchStudentResources(true),
          fetchTasks(true),
        ]);

        setCounts({
          courses: coursesRes?.success ? coursesRes.data.length : 0,
          lessons: lessonsRes?.success ? lessonsRes.data.length : 0,
          resources: resourcesRes?.success ? resourcesRes.data.length : 0,
          tasks: tasksRes?.success ? tasksRes.data.length : 0,
        });
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      }
    }

    syncProfileAndMetrics();
  }, []);

  return (
    <div className={styles.appShell}>
      {/* MOBILE TOP BAR */}
      <header className={styles.topBar}>
        <button
          className={styles.hamburgerBtn}
          onClick={() => setMobileMenuOpen(true)}
        >
          ☰
        </button>

        <div className={styles.brandTitle}>
          <strong>MERLITeCH PORTAL</strong>
          <span>Student Dashboard</span>
        </div>
      </header>

      {/* SIDEBAR */}
      <aside
        className={`${styles.leftSidebar} ${
          mobileMenuOpen ? styles.open : ''
        }`}
      >
        <div className={styles.sidebarHeader}>
          <div className={styles.brandLogo}>
            MERLITeCH Student
          </div>

          <button
            className={styles.closeDrawer}
            onClick={() => setMobileMenuOpen(false)}
          >
            ✕
          </button>
        </div>

        <nav className={styles.sidebarNav}>
          {MENU_ITEMS.map(item => (
            <button
              key={item.key}
              className={`${styles.menuItem} ${
                activeTab === item.key ? styles.active : ''
              }`}
              onClick={() => {
                setActiveTab(item.key);
                setMobileMenuOpen(false);
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {mobileMenuOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* MAIN */}
      <main className={styles.mainArea}>
        <div className={styles.headerRow}>
          <div className={styles.pageHeader}>
            <h1>Student Dashboard</h1>
            <p>Welcome Back To MERLITeCH {user?.name || "Student"}</p>
          </div>

          {/* TOP-RIGHT PROFILE AVATAR & DROPDOWN (Always above payment overlay) */}
          <div className={styles.profileWrapper} style={{ zIndex: 300 }}>
            <button
              type="button"
              className={styles.avatarBtn}
              onClick={() => setProfileOpen(prev => !prev)}
              title="Account"
            >
              {userInitial}
            </button>

            {profileOpen && (
              <div className={styles.profileDropdown}>
                <div className={styles.profileInfo}>
                  <span className={styles.profileName}>
                    {currentUser?.name || 'Student'}
                  </span>
                  {currentUser?.email && (
                    <span className={styles.profileEmail}>
                      {currentUser.email}
                    </span>
                  )}
                </div>

                <div className={styles.dropdownDivider} />

                <button
                  type="button"
                  className={styles.logoutBtn}
                  onClick={handleLogoutClick}
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* METRICS */}
        <section className={styles.metricsGrid}>
          <div
            className={`${styles.metricCard} ${
              activeTab === 'courses' ? styles.metricActive : ''
            }`}
            onClick={() => setActiveTab('courses')}
          >
            <div className={styles.metricNumber}>
              {counts.courses}
            </div>
            <div className={styles.metricName}>Courses</div>
          </div>

          <div
            className={`${styles.metricCard} ${
              activeTab === 'lessons' ? styles.metricActive : ''
            }`}
            onClick={() => setActiveTab('lessons')}
          >
            <div className={styles.metricNumber}>
              {counts.lessons}
            </div>
            <div className={styles.metricName}>Lessons</div>
          </div>

          <div
            className={`${styles.metricCard} ${
              activeTab === 'resources' ? styles.metricActive : ''
            }`}
            onClick={() => setActiveTab('resources')}
          >
            <div className={styles.metricNumber}>
              {counts.resources}
            </div>
            <div className={styles.metricName}>Resources</div>
          </div>

          <div
            className={`${styles.metricCard} ${
              activeTab === 'tasks' ? styles.metricActive : ''
            }`}
            onClick={() => setActiveTab('tasks')}
          >
            <div className={styles.metricNumber}>
              {counts.tasks}
            </div>
            <div className={styles.metricName}>Tasks</div>
          </div>

          <div
            className={`${styles.metricCard} ${
              activeTab === 'payments' ? styles.metricActive : ''
            }`}
            onClick={() => setActiveTab('payments')}
          >
            <div className={styles.metricNumber}>MWK</div>
            <div className={styles.metricName}>Payments</div>
          </div>
        </section>

        {/* CONTENT */}
        <section className={styles.contentCard}>
          {activeTab === 'courses' && (
            <Courses
              onCountChange={count => updateCount('courses', count)}
            />
          )}

          {activeTab === 'lessons' && (
            <Lessons
              onCountChange={count => updateCount('lessons', count)}
            />
          )}

          {activeTab === 'resources' && (
            <Resources
              onCountChange={count => updateCount('resources', count)}
            />
          )}

          {activeTab === 'tasks' && (
            <Tasks
              onCountChange={count => updateCount('tasks', count)}
            />
          )}

          {activeTab === 'payments' && <Payments />}

          {activeTab === 'AKoDee' && <Akodee />}
        </section>

        {/* SEMI-TRANSPARENT PAYMENT LOCK BANNER WHEN isPaid IS FALSE */}
        {!isPaid && (
          <div className={styles.paymentLockOverlay}>
            <div className={styles.paymentBannerBox}>
              <div className={styles.paymentBannerHeader}>
                <span className={styles.lockBadge}>ACCOUNT PENDING PAYMENT</span>
                <h2>Complete Your Payment to Unlock Full Access</h2>
                <p>
                  Once you send your payment proof, an administrator will verify and unlock your portal.
                </p>
              </div>

              <Payments />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
