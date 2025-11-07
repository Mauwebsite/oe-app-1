
import React from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import AuthPage from '@/pages/AuthPage';
import HomePage from '@/pages/HomePage';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from "@/components/ui/toaster";
import { useFirebaseMessaging } from '@/hooks/useFirebaseMessaging';

function App() {
  const { session, loading } = useAuth();
  useFirebaseMessaging(); // Initialize Firebase Messaging

  // Handle dark mode initialization
  React.useEffect(() => {
    const savedTheme = localStorage.getItem('oeAppTheme') || 'light';
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  if (loading) {
    return (
       <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={session ? 'home' : 'auth'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {session ? <HomePage /> : <AuthPage />}
        </motion.div>
      </AnimatePresence>
      <Toaster />
    </>
  );
}

export default App;
