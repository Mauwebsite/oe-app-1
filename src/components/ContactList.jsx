import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';

/**
 * Hook: notificación + sonido
 * - Pide permiso de notificaciones si hace falta
 * - Muestra la notificación
 * - Reproduce el mp3 (si el navegador lo permite)
 */
function useNotifier(soundUrl) {
  const audioRef = useRef(null);

  // Pre-cargar el audio para reducir el delay
  useEffect(() => {
    if (!soundUrl) return;
    const audio = new Audio(soundUrl);
    audio.preload = 'auto';
    audioRef.current = audio;
  }, [soundUrl]);

  // iOS/Autoplay: "desbloquear" el audio en el primer gesto del usuario
  useEffect(() => {
    const unlock = () => {
      if (audioRef.current) {
        audioRef.current.muted = true;
        audioRef.current.play().catch(() => {});
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current.muted = false;
      }
      window.removeEventListener('click', unlock);
      window.removeEventListener('touchstart', unlock);
    };
    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, []);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    const perm = await Notification.requestPermission();
    return perm === 'granted';
  }, []);

  const playSound = useCallback(async () => {
    try {
      if (audioRef.current) {
        // Reinicia por si el audio ya sonó antes
        audioRef.current.currentTime = 0;
        await audioRef.current.play();
      }
    } catch (e) {
      // Algunos navegadores bloquean hasta que haya gesto del usuario
      // No hacemos throw para no romper el flujo
      console.warn('No se pudo reproducir el sonido:', e);
    }
  }, []);

  const notify = useCallback(
    async ({ title, body, icon, silent = false, tag = undefined } = {}) => {
      const hasPerm = await requestPermission();
      if (hasPerm && 'Notification' in window) {
        try {
          new Notification(title || 'Oe!', {
            body: body || '¡Tienes una nueva notificación!',
            icon: icon,    // opcional, puedes poner un ícono de tu app
            silent,        // si pones false, algunos SO igual silencian
            tag,           // opcional: agrupa/actualiza notificaciones
          });
        } catch (e) {
          console.warn('No se pudo mostrar la notificación:', e);
        }
      }
      // Independientemente de la noti, intentamos sonar el mp3
      await playSound();
    },
    [playSound, requestPermission]
  );

  return useMemo(() => ({ notify }), [notify]);
}

//const SOUND_URL = '/assets/sounds/click.mp3'; // <-- cambia la ruta si tu mp3 está en otro lugar
const SOUND_URL = 'https://soundbible.com/mp3/glass_ping-Go445-1207030150.mp3'
const ContactList = ({ contacts, onSendNotification, onDeleteContact }) => {
  const { notify } = useNotifier(SOUND_URL);

  if (!contacts || contacts.length === 0) {
    return (
      <div className="text-center py-16">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-6xl mb-4">👋</div>
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
            No hay contactos aún
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Agrega tu primer contacto para empezar a enviar 'Oe!'
          </p>
        </motion.div>
      </div>
    );
  }

  const handleSend = async (contact) => {
        // console.log("Enviando notificación a:", contact); // Para verificar el contacto
        // await onSendNotification(contact);
    //1) Tu flujo original (por ejemplo, push via FCM/backend)
    
    if (typeof onSendNotification === 'function') {
      await onSendNotification(contact);
    }

    //2) Notificación local + sonido en el cliente actual
    
    await notify({
      title: `Oe! enviado a ${contact.name}`,
      body: contact.token
        ? `Token: ${contact.token.substring(0, 20)}…`
        : 'Notificación enviada.',
      // icon: '/icon-192.png', // opcional: pon el icono de tu PWA
      silent: false,
      tag: `oe-${contact.id}`,
    });
  };

  return (
    <div className="space-y-4">
      {contacts.map((contact, index) => (
        <motion.div
          key={contact.id}
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
          className={`${contact.color} rounded-2xl p-6 shadow-lg relative overflow-hidden group`}
        >
          {/* Click en la tarjeta: envía noti + sonido */}
          <div
            className="cursor-pointer"
            onClick={() => handleSend(contact)}
            title={`Enviar Oe! a ${contact.name}`}
          >
            <h3 className="text-2xl font-bold text-white text-center mb-2 drop-shadow-md">
              {contact.alias || contact.name}
            </h3>
            {contact.handle && (
              <p className="text-white/80 text-xs text-center truncate">
                {contact.handle}
              </p>
            )}
          </div>

          {/* Botón eliminar */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDeleteContact && onDeleteContact(contact.id)}
            className="absolute top-3 right-3 bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors opacity-0 group-hover:opacity-100"
            title="Eliminar contacto"
          >
            <Trash2 className="w-4 h-4 text-white" />
          </motion.button>

          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
        </motion.div>
      ))}
    </div>
  );
};

export default ContactList;