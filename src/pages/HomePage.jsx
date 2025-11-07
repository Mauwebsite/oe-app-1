
import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { AtSign, Plus, Settings, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ContactList from '@/components/ContactList';
import AddContactForm from '@/components/AddContactForm';
import SettingsPanel from '@/components/SettingsPanel';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { registerPushNotifications } from '../hooks/useFirebaseMessaging';

function HomePage() {
  const [activeTab, setActiveTab] = useState('contacts');
  const [contacts, setContacts] = useState([]);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const [isPWAInstalled, setIsPWAInstalled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      setIsPWAInstalled(true);
    }
  }, []);

  const fetchUserProfile = useCallback(async (retryCount = 0) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116' && retryCount < 3) {
        setTimeout(() => fetchUserProfile(retryCount + 1), 500 * (retryCount + 1));
      } else if (error.code !== 'PGRST116') {
        console.error('Error fetching user profile:', error);
        toast({ title: 'Error al cargar tu perfil', variant: 'destructive' });
      }
    } else {
      setCurrentUserProfile(data);
    }
  }, [user, toast]);
  
  const fetchContacts = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('contacts')
      .select(`
        *,
        contact_profile:user_profiles(user_id, display_name, handle)
      `)
      .eq('owner_id', user.id);
    if (error) {
      console.error('Error fetching contacts:', error);
      toast({ title: 'Error al cargar tus contactos', description: error.message, variant: 'destructive' });
    } else {
       const formattedContacts = data.map(c => ({
        ...c,
        name: c.alias || c.contact_profile.display_name,
        handle: c.contact_profile.handle,
        contact_user_id: c.contact_profile.user_id // Ensure this is available
      }));
      setContacts(formattedContacts);
    }
  }, [user, toast]);

  useEffect(() => {
    if(user) {
      setIsLoading(true);
      registerPushNotifications(user);
      Promise.all([fetchContacts(), fetchUserProfile()]).finally(() => setIsLoading(false));
    }
  }, [user, fetchContacts, fetchUserProfile]);

  const addContact = async ({ alias, handle }) => {
    if (!user) return;

    const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('user_id, display_name')
        .eq('handle', handle)
        .single();

    if (profileError || !profile) {
        toast({ title: 'Usuario no encontrado', description: `No existe un usuario con el handle "${handle}"`, variant: 'destructive' });
        return;
    }

    if (profile.user_id === user.id) {
        toast({ title: 'Error', description: 'No puedes agregarte a ti mismo como contacto.', variant: 'destructive' });
        return;
    }

    const newContact = {
      owner_id: user.id,
      contact_user_id: profile.user_id,
      alias: alias || null,
      color: getRandomColor()
    };
    const { error } = await supabase.from('contacts').insert(newContact);
    if (error) {
      if (error.code === '23505') {
          toast({ title: 'Error', description: 'Este contacto ya está en tu lista.', variant: 'destructive' });
      } else {
          toast({ title: 'Error al agregar contacto', description: error.message, variant: 'destructive' });
      }
    } else {
      await fetchContacts(); 
      toast({ title: "✅ Contacto agregado con éxito" });
      setActiveTab('contacts');
    }
  };

  const deleteContact = async (id) => {
    const { error } = await supabase.from('contacts').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error al eliminar contacto', description: error.message, variant: 'destructive' });
    } else {
      setContacts(contacts.filter(c => c.id !== id));
      toast({ title: "🗑️ Contacto eliminado" });
    }
  };

  const saveUserProfile = async ({ display_name }) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('user_profiles')
      .update({ display_name })
      .eq('user_id', user.id)
      .select()
      .single();
    if (error) {
      toast({ title: 'Error al actualizar perfil', description: error.message, variant: 'destructive' });
    } else {
      setCurrentUserProfile(data);
      toast({ title: "✅ Perfil actualizado" });
    }
  };
  
  const sendNotification = async (contact) => {
    if (!user || !contact) return;
    
    try {
        console.log("Enviando notificación a:", contact);
        const { data, error } = await supabase.functions.invoke('send-oe', {
            body: { recipient_id: contact.contact_user_id },
        });
        console.log('Respuesta de Supabase:', { data, error });
        if (error) {
            throw new Error(error.message);
        }

        if (data.error) {
            throw new Error(data.error);
        }

        toast({
            title: "¡OE! enviado",
            description: `Tu saludo para ${contact.name} está en camino. 👋`,
        });

    } catch (e) {
        toast({
            title: "Error al enviar el ¡OE!",
            description: e.message || 'No se pudo procesar el envío.',
            variant: "destructive",
        });
    }
  };

  const getRandomColor = () => {
    const colors = ['bg-green-500', 'bg-blue-500', 'bg-yellow-500', 'bg-purple-500', 'bg-red-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const renderContent = () => {
    if (isLoading && !currentUserProfile) {
      return (
        <div className="flex items-center justify-center pt-10">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
    }
    
    if (!currentUserProfile && !isLoading) {
      return (
        <div className="bg-yellow-100 dark:bg-yellow-900/30 border-l-4 border-yellow-500 text-yellow-800 dark:text-yellow-200 p-4 rounded-r-lg" role="alert">
          <div className="flex">
            <div className="py-1"><AlertTriangle className="h-6 w-6 text-yellow-500 mr-4"/></div>
            <div>
              <p className="font-bold">Error de Perfil</p>
              <p className="text-sm">No pudimos cargar tu perfil. Intenta recargar la página o volver a iniciar sesión.</p>
            </div>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'contacts':
        return <ContactList contacts={contacts} onSendNotification={sendNotification} onDeleteContact={deleteContact} />;
      case 'add':
        return <AddContactForm onAddContact={addContact} />;
      case 'settings':
        return <SettingsPanel currentUserProfile={currentUserProfile} onSaveProfile={saveUserProfile} isPWAInstalled={isPWAInstalled} />;
      default:
        return null;
    }
  };

  return (
    <>
      <Helmet>
        <title>Oe App - Manda un 'Oe!' a tus patas</title>
        <meta name="description" content="Envía notificaciones push instantáneas a tus contactos con un solo toque" />
      </Helmet>
      
      <div className="min-h-screen pb-20 bg-gray-50 dark:bg-gray-900">
        <header className={`bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10 transition-colors ${isPWAInstalled ? 'pt-safe-top' : ''}`}>
          <div className="max-w-2xl mx-auto px-4 py-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Oe App</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Manda un 'Oe!' a tus patas con un solo toque</p>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab} 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }} 
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>

        <nav className={`fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg transition-colors pb-safe-bottom`}>
          <div className="max-w-2xl mx-auto px-4"><div className="flex justify-around items-center h-16">
              <button onClick={() => setActiveTab('contacts')} className={`flex flex-col items-center justify-center w-full h-full transition-colors ${activeTab === 'contacts' ? 'text-blue-500' : 'text-gray-500 dark:text-gray-400'}`}>
                <AtSign className="w-6 h-6 mb-1" />
                <span className="text-xs font-medium">Contactos</span>
              </button>
              <button onClick={() => setActiveTab('add')} className={`flex flex-col items-center justify-center w-full h-full transition-colors ${activeTab === 'add' ? 'text-blue-500' : 'text-gray-500 dark:text-gray-400'}`}>
                <Plus className="w-6 h-6 mb-1" />
                <span className="text-xs font-medium">Agregar</span>
              </button>
              <button onClick={() => setActiveTab('settings')} className={`flex flex-col items-center justify-center w-full h-full transition-colors ${activeTab === 'settings' ? 'text-blue-500' : 'text-gray-500 dark:text-gray-400'}`}>
                <Settings className="w-6 h-6 mb-1" />
                <span className="text-xs font-medium">Ajustes</span>
              </button>
          </div></div>
        </nav>
      </div>
    </>
  );
}

export default HomePage;
