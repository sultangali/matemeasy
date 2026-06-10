import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from '@/pages/Home';
import { Login } from '@/pages/auth/Login';
import { Register } from '@/pages/auth/Register';
import { Forgot } from '@/pages/auth/Forgot';
import { Reset } from '@/pages/auth/Reset';
import { AppLayout } from '@/pages/app/AppLayout';
import { Dashboard } from '@/pages/app/Dashboard';
import { QuestionBank } from '@/pages/app/teacher/QuestionBank';
import { QuestionConstructor } from '@/pages/app/teacher/QuestionConstructor';
import { TestBuilder } from '@/pages/app/teacher/TestBuilder';
import { Topics } from '@/pages/app/student/Topics';
import { TestRunner } from '@/pages/app/student/TestRunner';
import { ResultPage } from '@/pages/app/student/ResultPage';
import { Stats } from '@/pages/app/student/Stats';
import { Achievements } from '@/pages/app/student/Achievements';
import { Leaderboard } from '@/pages/app/student/Leaderboard';
import { MathBattle } from '@/pages/app/student/MathBattle';
import { Analytics } from '@/pages/app/teacher/Analytics';
import { Classes } from '@/pages/app/teacher/Classes';
import { CommandPalette } from '@/components/CommandPalette';
import { NotFound } from '@/pages/NotFound';
import { useEasterEgg } from '@/hooks/useEasterEgg';
import { useTranslation } from 'react-i18next';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/stores/useAuth';

export default function App() {
  const bootstrap = useAuth((s) => s.bootstrap);
  const { i18n } = useTranslation();
  useEasterEgg(); // π in any input → cake + achievement

  // Restore any existing session on first load.
  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  // Keep <html lang> in sync with the active locale (a11y / SEO).
  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? 'kk';
  }, [i18n.resolvedLanguage]);

  return (
    <BrowserRouter>
      {/* Skip-link for keyboard / screen-reader users. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-fg"
      >
        Перейти к содержимому
      </a>
      <CommandPalette />
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />
        <Route path="/auth/forgot" element={<Forgot />} />
        <Route path="/auth/reset" element={<Reset />} />

        {/* Focused, full-screen test taking — outside the sidebar shell. */}
        <Route
          path="/app/test/:testId"
          element={
            <ProtectedRoute>
              <TestRunner />
            </ProtectedRoute>
          }
        />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="topics" element={<Topics />} />
          <Route path="stats" element={<Stats />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="battle" element={<MathBattle />} />
          <Route path="result/:attemptId" element={<ResultPage />} />

          <Route
            path="teacher/classes"
            element={
              <ProtectedRoute roles={['teacher', 'admin']}>
                <Classes />
              </ProtectedRoute>
            }
          />
          <Route
            path="teacher/analytics"
            element={
              <ProtectedRoute roles={['teacher', 'admin']}>
                <Analytics />
              </ProtectedRoute>
            }
          />

          {/* Teacher */}
          <Route
            path="teacher/tests/new"
            element={
              <ProtectedRoute roles={['teacher', 'admin']}>
                <TestBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="teacher/questions"
            element={
              <ProtectedRoute roles={['teacher', 'admin']}>
                <QuestionBank />
              </ProtectedRoute>
            }
          />
          <Route
            path="teacher/questions/new"
            element={
              <ProtectedRoute roles={['teacher', 'admin']}>
                <QuestionConstructor />
              </ProtectedRoute>
            }
          />
          <Route
            path="teacher/questions/:id"
            element={
              <ProtectedRoute roles={['teacher', 'admin']}>
                <QuestionConstructor />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
