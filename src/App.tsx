import { lazy, Suspense, useEffect, useState } from 'react';
import { PortfolioProvider } from './context/PortfolioContext';
import { useCinematicScroll } from './hooks/useCinematicScroll';
import { NavbarAndOverlays } from './components/NavbarAndOverlays';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { OperationsAndArsenal } from './components/OperationsAndArsenal';
import { JourneyAndTerminal } from './components/JourneyAndTerminal';
import { DossierContactAssistant } from './components/DossierContactAssistant';
import { PortfolioDashboard } from './components/PortfolioDashboard';
import { CyberVerse } from './components/CyberVerse';

const CyberVerseGame = lazy(() => import('./components/CyberVerseGame'));

const SECTION_IDS = [
  'hero',
  'about',
  'operations',
  'certifications',
  'arsenal',
  'timeline',
  'terminal',
  'cyber-lab',
  'contact',
];

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [viewMode, setViewMode] = useState<'portfolio' | 'dashboard' | 'cyberverse'>('portfolio');
  const [activeSection, setActiveSection] = useState<string>('operations');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  useCinematicScroll(viewMode === 'portfolio');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (viewMode !== 'portfolio') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.05 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [viewMode]);

  const handleNavigate = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <PortfolioProvider>
      {viewMode === 'cyberverse' ? (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919] text-[#F5EFE5]">
              <div className="text-center">
                <div className="text-xs uppercase tracking-[0.25em] text-[#EFA15F] mb-2">
                  INITIALIZING FACILITY
                </div>
                <div className="font-serif-editorial text-3xl">Loading CyberVerse 3D...</div>
              </div>
            </div>
          }
        >
          <CyberVerseGame onExit={() => setViewMode('portfolio')} />
        </Suspense>
      ) : viewMode === 'dashboard' ? (
        <PortfolioDashboard
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onExit={() => setViewMode('portfolio')}
        />
      ) : (
        <div className="relative min-h-screen">
          <NavbarAndOverlays
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            activeSection={activeSection}
            onNavigate={handleNavigate}
            onSelectProject={(id) => {
              handleNavigate('operations');
              setSelectedProjectId(id);
            }}
            onSelectSkill={(id) => {
              handleNavigate('arsenal');
              setSelectedSkillId(id);
            }}
            onOpenDashboard={() => setViewMode('dashboard')}
            onEnterCyberVerse={() => setViewMode('cyberverse')}
          />

          <main>
            <HeroSection
              onNavigate={handleNavigate}
              onEnterCyberVerse={() => setViewMode('cyberverse')}
            />
            <AboutSection />
            <OperationsAndArsenal
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              selectedSkillId={selectedSkillId}
              onSelectSkill={setSelectedSkillId}
            />
            <JourneyAndTerminal onNavigate={handleNavigate} />
            <CyberVerse />
            <DossierContactAssistant onNavigate={handleNavigate} />
          </main>
        </div>
      )}
    </PortfolioProvider>
  );
}

export default App;
