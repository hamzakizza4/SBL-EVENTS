/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AdminContentSyncProvider } from './context/AdminContentSyncContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { HomeView } from './components/HomeView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteAnnouncementBar } from './components/SiteAnnouncementBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WebsiteTourGuide } from './components/WebsiteTourGuide';
import { useSmoothInertiaScroll } from './hooks/useSmoothInertiaScroll';
import { Lock, Crown, ShieldCheck } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';

// Code-split heavy route views & secondary modals so initial load stays ultra-fast
const ServicesView = lazy(() =>
  import('./components/ServicesView').then((m) => ({ default: m.ServicesView }))
);
const GalleryView = lazy(() =>
  import('./components/GalleryView').then((m) => ({ default: m.GalleryView }))
);
const CalendarView = lazy(() =>
  import('./components/CalendarView').then((m) => ({ default: m.CalendarView }))
);
const AboutView = lazy(() =>
  import('./components/AboutView').then((m) => ({ default: m.AboutView }))
);
const TestimonialsView = lazy(() =>
  import('./components/TestimonialsView').then((m) => ({ default: m.TestimonialsView }))
);
const ContactBookingView = lazy(() =>
  import('./components/ContactBookingView').then((m) => ({ default: m.ContactBookingView }))
);
const StagePlannerView = lazy(() =>
  import('./components/StagePlannerView').then((m) => ({ default: m.StagePlannerView }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const SplashScreen = lazy(() =>
  import('./components/SplashScreen').then((m) => ({ default: m.SplashScreen }))
);
const EmailConfirmationModal = lazy(() =>
  import('./components/EmailConfirmationModal').then((m) => ({ default: m.EmailConfirmationModal }))
);
const GlobalSearchModal = lazy(() =>
  import('./components/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);
const KeyboardShortcutsModal = lazy(() =>
  import('./components/KeyboardShortcutsModal').then((m) => ({ default: m.KeyboardShortcutsModal }))
);
const AdminCardEditModal = lazy(() =>
  import('./components/AdminCardEditModal').then((m) => ({ default: m.AdminCardEditModal }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-24 text-center">
    <div className="w-10 h-10 rounded-full border-2 border-[#C3B4EE] border-t-[#4E458E] animate-spin mb-4" />
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4E458E]">
      Loading SBL View...
    </p>
  </div>
);

const AppContent: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    isAdminLoggedIn,
    currentAdminUser,
    isEmailModalOpen,
    closeEmailModal,
    activeEmailConfirmation,
    triggerMockEmailConfirmation,
    openSearch,
    toggleSearch,
    openShortcuts,
    openBookingModal,
    isSplashScreenOpen,
  } = useApp();

  useSmoothInertiaScroll(true);

  useEffect(() => {
    if (import.meta.env.PROD) {
      registerSW({ immediate: true });
      return;
    }

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          registrations.forEach((registration) => {
            registration.unregister().catch(() => {});
          });
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleSearch();
        return;
      }

      if (isInput) return;

      if (e.key === '/') {
        e.preventDefault();
        openSearch();
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        openShortcuts();
        return;
      }

      if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        openBookingModal();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [toggleSearch, openSearch, openShortcuts, openBookingModal]);

  const renderCurrentView = () => {
    switch (currentPage) {
      case 'home':
        return <HomeView key="home" />;
      case 'services':
        return <ServicesView key="services" />;
      case 'gallery':
        return <GalleryView key="gallery" />;
      case 'calendar':
        return <CalendarView key="calendar" />;
      case 'about':
        return <AboutView key="about" />;
      case 'testimonials':
        return <TestimonialsView key="testimonials" />;
      case 'booking':
        return <ContactBookingView key="booking" defaultTab="booking" />;
      case 'contact':
        return <ContactBookingView key="contact" defaultTab="inquiry" />;
      case 'lookup':
        return <ContactBookingView key="lookup" defaultTab="lookup" />;
      case 'stage-planner':
        return <StagePlannerView key="stage-planner" />;
      case 'admin':
        return <AdminDashboard key="admin" />;
      default:
        return <HomeView key="home-default" />;
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip pastel-atmosphere-canvas bg-[#EBF3FC] text-[#18203B] flex flex-col selection:bg-[#C6B7EE] selection:text-[#18203B] font-body">
      <Navbar />
      <OfflineIndicator />
      <SiteAnnouncementBar />

      <main className="flex-grow min-w-0 w-full pb-28 lg:pb-0">
        <Suspense fallback={<RouteLoadingFallback />}>
          <div key={currentPage} className="w-full min-w-0">
            {renderCurrentView()}
          </div>
        </Suspense>
      </main>

      {/* Persistent Desktop Admin Quick-Access Button */}
      <div className="hidden lg:flex fixed bottom-6 left-6 z-30">
        <button
          id="desktop-floating-admin-quick-btn"
          onClick={() => {
            setCurrentPage('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`btn-effect-glass-3d px-4 py-2 text-xs font-medium flex items-center gap-2 cursor-pointer ${
            currentPage === 'admin'
              ? '!bg-gradient-to-r !from-[#273668] !to-[#4E458E] !text-white !border-[#4E458E]'
              : isAdminLoggedIn
              ? '!text-[#4E458E] !border-[#8D7AD8]/45'
              : '!text-[#566085] hover:!text-[#18203B]'
          }`}
          title={
            isAdminLoggedIn
              ? `Logged in: ${currentAdminUser?.name} (${currentAdminUser?.userId})`
              : 'Open SBL Staff & Admin Console'
          }
        >
          {isAdminLoggedIn ? (
            currentAdminUser?.isMajorAdmin ? (
              <Crown className="w-3.5 h-3.5 text-[#D97757]" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-[#4E458E]" />
            )
          ) : (
            <Lock className="w-3.5 h-3.5" />
          )}
          <span>
            {isAdminLoggedIn
              ? `${currentAdminUser?.isMajorAdmin ? 'Major Admin' : 'Admin'} · ${currentAdminUser?.name.split(' ')[0]}`
              : 'Admin Portal'}
          </span>
        </button>
      </div>

      <FloatingWhatsAppButton />
      <MobileBottomNav />
      <Footer />
      <WebsiteTourGuide />
      <ToastContainer />

      <Suspense fallback={null}>
        <GlobalSearchModal />
        <KeyboardShortcutsModal />
        <AdminCardEditModal />
        {isSplashScreenOpen && <SplashScreen />}
        {isEmailModalOpen && (
          <EmailConfirmationModal
            isOpen={isEmailModalOpen}
            onClose={closeEmailModal}
            bookingData={activeEmailConfirmation}
            onResendEmail={(email) => {
              if (activeEmailConfirmation) {
                triggerMockEmailConfirmation(activeEmailConfirmation, email);
              }
            }}
          />
        )}
      </Suspense>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AdminContentSyncProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </AdminContentSyncProvider>
    </ErrorBoundary>
  );
}
