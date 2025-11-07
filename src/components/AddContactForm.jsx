
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';

const AddContactForm = ({ onAddContact }) => {
  const [handle, setHandle] = useState('');
  const [alias, setAlias] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!handle.trim()) {
      toast({
        title: "⚠️ Error",
        description: "Por favor ingresa el handle del usuario (ej: oe-xxxxxx)",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    onAddContact({ handle: handle.trim(), alias: alias.trim() });

    setHandle('');
    setAlias('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Agregar Contacto</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="handle" className="text-gray-700 dark:text-gray-300 font-semibold">
            Handle del usuario *
          </Label>
          <Input
            id="handle"
            type="text"
            placeholder="oe-xxxxxx"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            className="w-full text-lg"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="alias" className="text-gray-700 dark:text-gray-300 font-semibold">
            Alias (Opcional)
          </Label>
          <Input
            id="alias"
            type="text"
            placeholder="Un apodo para tu contacto"
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            className="w-full"
          />
        </div>

        <Button 
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg rounded-xl"
        >
          Agregar Contacto
        </Button>
      </form>

      <div className="mt-8 p-4 bg-blue-50 dark:bg-gray-700 rounded-xl">
        <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">💡 Consejo</h3>
        <p className="text-sm text-blue-800 dark:text-blue-200">
          Pide a tus contactos su "handle" desde su app (en la pestaña de Ajustes) y pégalo aquí para agregarlos.
        </p>
      </div>
    </motion.div>
  );
};

export default AddContactForm;
