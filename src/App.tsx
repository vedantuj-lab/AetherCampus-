import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AnalyticsPreviewSection } from './components/AnalyticsPreviewSection';
import { ArchitectureExplorerSection } from './components/ArchitectureExplorerSection';
import { AuthModal } from './components/AuthModal';
import { CampusPulseSection } from './components/CampusPulseSection';
import { DataCommandCenterSection } from './components/DataCommandCenterSection';
import { DeveloperExperienceSection } from './components/DeveloperExperienceSection';
import { HeroSection } from './components/HeroSection';
import { InstitutionOperationsSection } from './components/InstitutionOperationsSection';
import { Navbar } from './components/Navbar';
import { TestimonialsAndCtaSection } from './components/TestimonialsAndCtaSection';
import {
  ActivityLog,
  AuthUser,
  DashboardAnalytics,
  HealthResponse,
  InsightsData,
} from './types/api';

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  // In-memory JWT session (never persisted in localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);

  const loadHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) setHealth(await res.json());
    } catch {
      // Transient health check failure handled gracefully
    }
  }, []);

  const loadPlatformData = useCallback(async () => {
    try {
      const [healthRes, dashRes, insightRes, actRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/analytics/dashboard'),
        fetch('/api/insights'),
        fetch('/api/activities?limit=20'),
      ]);

      if (healthRes.ok) setHealth(await healthRes.json());
      if (dashRes.ok) {
        const j = await dashRes.json();
        setAnalytics(j.data);
      }
      if (insightRes.ok) {
        const j = await insightRes.json();
        setInsights(j.data);
      }
      if (actRes.ok) {
        const j = await actRes.json();
        setActivities(j.data || []);
      }
    } catch {
      // Handled gracefully by component loading/empty states
    }
  }, []);

  useEffect(() => {
    loadPlatformData();
  }, [loadPlatformData]);

  const handleDataMutated = useCallback(() => {
    loadPlatformData();
    setRefreshSignal((n) => n + 1);
  }, [loadPlatformData]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen quad-dark-canvas text-slate-100">
        <Navbar user={user} onOpenAuth={() => setAuthModalOpen(true)} />
        <main>
          <HeroSection
            health={health}
            analytics={analytics}
            activities={activities}
            onRefreshHealth={loadHealth}
          />
          <CampusPulseSection
            analytics={analytics}
            insights={insights}
            activities={activities}
          />
          <InstitutionOperationsSection
            analytics={analytics}
            insights={insights}
            activities={activities}
            token={token}
            refreshSignal={refreshSignal}
            onDataMutated={handleDataMutated}
            onRequireAuth={() => setAuthModalOpen(true)}
          />
          <DataCommandCenterSection
            token={token}
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            onDataMutated={handleDataMutated}
          />
          <ArchitectureExplorerSection />
          <AnalyticsPreviewSection analytics={analytics} insights={insights} />
          <DeveloperExperienceSection />
          <TestimonialsAndCtaSection />
        </main>

        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          user={user}
          token={token}
          onAuthenticated={(newToken, newUser) => {
            setToken(newToken);
            setUser(newUser);
          }}
          onLoggedOut={() => {
            setToken(null);
            setUser(null);
          }}
        />
      </div>
    </MotionConfig>
  );
}
