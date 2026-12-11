/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AdminContentSyncProvider } from './context/AdminContentSyncContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { HomeView } from './components/HomeView';
import { ServicesView } from './components/ServicesView';
import { GalleryView } from './components/GalleryView';
import { CalendarView } from './components/CalendarView';
import { AboutView } from './components/AboutView';
import { TestimonialsView } from './components/TestimonialsView';
import { ContactBookingView } from './components/ContactBookingView';
import { AdminDashboard } from './components/AdminDashboard';
import { StagePlannerView } from './components/StagePlannerView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { SplashScreen } from './components/SplashScreen';
import { EmailConfirmationModal } from './components/EmailConfirmationModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { AdminCardEditModal } from './components/AdminCardEditModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteAnnouncementBar } from './components/SiteAnnouncementBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AnimatePresence, motion } from 'motion/react';
import { useSmoothInertiaScroll } from './hooks/useSmoothInertiaScroll';
import { Lock, Crown, ShieldCheck } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';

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
  } = useApp();

  // Enable silky smooth inertia wheel scrolling across views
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
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="w-full min-w-0"
          >
            {renderCurrentView()}
          </motion.div>
        </AnimatePresence>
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
      <GlobalSearchModal />
      <KeyboardShortcutsModal />
      <ToastContainer />
      <AdminCardEditModal />
      <SplashScreen />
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
