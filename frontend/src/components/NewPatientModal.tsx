import React, { useState, useEffect, useRef } from 'react';
import { Patient } from '../types';

interface NewPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientToEdit?: Patient | null; // Prop opcional para edición
  onSubmit: (data: {
    id?: number;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
  }) => void;
}

const resizeImageToDataUrl = (file: File, maxSize = 320): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
};

export const NewPatientModal: React.FC<NewPatientModalProps> = ({
  isOpen,
  onClose,
  patientToEdit,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState<string>('');
  const [photoError, setPhotoError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cargar datos en modo edición o limpiar en modo creación
  useEffect(() => {
    if (isOpen) {
      setPhotoError('');
      if (patientToEdit) {
        setName(patientToEdit.name);
        setEmail(patientToEdit.email);
        setPhone(patientToEdit.phone);
        setAvatar(patientToEdit.avatar || '');
      } else {
        setName('');
        setEmail('');
        setPhone('');
        setAvatar('');
      }
    }
  }, [isOpen, patientToEdit]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Selecciona un archivo de imagen válido (JPG, PNG, WEBP).');
      return;
    }

    setPhotoError('');
    try {
      const resized = await resizeImageToDataUrl(file);
      setAvatar(resized);
    } catch {
      setPhotoError('No se pudo procesar la foto seleccionada.');
    }
  };

  const handleRemovePhoto = () => {
    setAvatar('');
    setPhotoError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) return;

    onSubmit({
      id: patientToEdit ? patientToEdit.id : undefined,
      name,
      email,
      phone,
      avatar: avatar || undefined,
    });

    setName('');
    setEmail('');
    setPhone('');
    setAvatar('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in font-sans">
      <div className="bg-white w-full max-w-md max-h-[92dvh] rounded-2xl border border-slate-100 shadow-2xl overflow-hidden flex flex-col transform transition-all duration-300 scale-100">
        
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800">
              {patientToEdit ? 'Editar Paciente' : 'Registrar Paciente'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {patientToEdit ? 'Actualiza los datos y la foto del paciente seleccionado' : 'Crea la ficha de un nuevo paciente'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200/50 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 flex flex-col gap-4 sm:gap-5 overflow-y-auto">
          {/* Selector de Foto del Paciente */}
          <div className="flex flex-col items-center gap-2 select-none pt-1">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full border-2 border-slate-200 shadow-md overflow-hidden bg-slate-50 flex items-center justify-center transition-all duration-200">
                {avatar ? (
                  <img src={avatar} alt="Foto del paciente" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-300">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>

              <label
                htmlFor="patient-avatar-upload"
                className="absolute bottom-0 right-0 p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-md cursor-pointer transition-all border-2 border-white hover:scale-110 flex items-center justify-center"
                title="Cargar foto del paciente"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </label>

              <input
                ref={fileInputRef}
                id="patient-avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="patient-avatar-upload"
                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer uppercase tracking-wider"
              >
                {avatar ? 'Cambiar foto' : 'Subir foto'}
              </label>
              {avatar && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="text-[11px] font-bold text-rose-500 hover:text-rose-600 uppercase tracking-wider"
                >
                  Quitar
                </button>
              )}
            </div>

            {photoError && (
              <span className="text-[11px] text-rose-500 font-medium text-center">{photoError}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Nombre Completo</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ej. Juan Pérez"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder-slate-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Correo Electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ej. juan@gmail.com"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder-slate-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Teléfono de Contacto</label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="ej. +54 9 11 2233-4455"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder-slate-400"
            />
          </div>

          <div className="flex gap-3 justify-end mt-2 sm:mt-4 border-t border-slate-100 pt-4 sm:pt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 shadow-md hover:shadow-indigo-500/10 transition-all"
            >
              {patientToEdit ? 'Actualizar Ficha' : 'Guardar Paciente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
