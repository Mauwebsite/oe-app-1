
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { User, Sun, Moon, Copy, Check, Download, LogOut } from 'lucide-react';

const SettingsPanel = ({ currentUserProfile, onSaveProfile, isPWAInstalled }) => {
  const [displayName, setDisplayName] = useState('');
  const [theme, setTheme] = useState(localStorage.getItem('oeAppTheme') || 'light');
  const [isCopied, setIsCopied] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const { toast } = useToast();
  const { signOut } = useAuth();

  useEffect(() => {
    if (currentUserProfile) {
      setDisplayName(currentUserProfile.display_name || '');
    }
  }, [currentUserProfile]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('oeAppTheme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('oeAppTheme', 'light');
    }
  }, [theme]);

  const handleSaveProfile = () => {
    if (!displayName.trim()) {
      toast({ title: "⚠️ Error", description: "Por favor ingresa tu nombre visible", variant: "destructive" });
      return;
    }
    onSaveProfile({ display_name: displayName.trim() });
  };
  
  const handleCopyHandle = () => {
    if (!currentUserProfile?.handle) return;
    navigator.clipboard.writeText(currentUserProfile.handle);
    setIsCopied(true);
    toast({ title: "✅ Handle copiado al portapapeles" });
    setTimeout(() => setIsCopied(false), 2000);
  };
  
  const handleInstallClick = () => {
    if (!installPrompt) {
      toast({ title: '¡App ya instalada!', description: 'O tu navegador no es compatible.' });
      return;
    }
    installPrompt.prompt();
    installPrompt.userChoice.then(() => setInstallPrompt(null));
  };


  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
       {installPrompt && !isPWAInstalled && (
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h3 className="text-xl font-bold mb-1">¡Instala Oe App!</h3>
                    <p className="text-sm opacity-90">Accede más rápido desde tu escritorio o móvil.</p>
                </div>
                <Button onClick={handleInstallClick} className="bg-white text-blue-600 hover:bg-gray-100 flex-shrink-0 font-bold">
                    <Download className="w-5 h-5 mr-2" />
                    Instalar
                </Button>
            </div>
        </div>
      )}
      
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full">
            <User className="w-6 h-6 text-blue-600 dark:text-blue-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Mi Perfil</h2>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName" className="text-gray-700 dark:text-gray-300 font-semibold">Tu nombre visible</Label>
            <Input id="displayName" type="text" placeholder="Tu nombre público" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full text-lg" />
          </div>
          <Button onClick={handleSaveProfile} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg rounded-xl">Guardar Perfil</Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Tu Handle Único</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Comparte este handle con tus contactos para que puedan agregarte.</p>
        <div className="flex items-center gap-2">
          <Input type="text" readOnly value={currentUserProfile?.handle || ''} className="truncate" />
          <Button variant="outline" size="icon" onClick={handleCopyHandle} className="flex-shrink-0">
            {isCopied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Preferencias</h3>
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl mt-4">
           <div className="flex items-center gap-3">
            {theme === 'light' ? <Sun className="w-6 h-6 text-yellow-500" /> : <Moon className="w-6 h-6 text-indigo-400" />}
            <p className="font-semibold text-gray-900 dark:text-gray-200">Modo Oscuro</p>
           </div>
          <div className="flex items-center bg-gray-200 dark:bg-gray-600 rounded-full p-1">
            <button onClick={() => setTheme('light')} className={`p-1.5 rounded-full transition-colors ${theme === 'light' ? 'bg-white dark:bg-gray-400' : ''}`}><Sun className="w-4 h-4 text-gray-600 dark:text-gray-800"/></button>
            <button onClick={() => setTheme('dark')} className={`p-1.5 rounded-full transition-colors ${theme === 'dark' ? 'bg-white dark:bg-gray-800' : ''}`}><Moon className="w-4 h-4 text-gray-400 dark:text-white"/></button>
          </div>
        </div>
        <Button onClick={signOut} variant="destructive" className="w-full mt-6 py-3 font-semibold">
          <LogOut className="w-5 h-5 mr-2" />
          Cerrar Sesión
        </Button>
      </div>
    </motion.div>
  );
};

export default SettingsPanel;
