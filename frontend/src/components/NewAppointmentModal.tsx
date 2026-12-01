import React, { useState, useEffect } from 'react';
import { Professional, Service, Patient } from '../types';

interface NewAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  professionals: Professional[];
  services: Service[];
  patients: Patient[];
  defaultProfessionalId?: number;
  defaultHour?: number;
  defaultDate?: Date;
  defaultSendReminder?: boolean;
  defaultReminderChannel?: 'whatsapp' | 'email';
  onSubmit: (data: {
    professionalId: number;
    patientId: number;
    serviceId: number;
    startTime: string;
    sendReminder: boolean;
    reminderChannel: 'whatsapp' | 'email';
  }) => void;
}

const formatLocalDateInput = (d: Date) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const NewAppointmentModal: React.FC<NewAppointmentModalProps> = ({
  isOpen,
  onClose,
  professionals,
  services,
  patients,
  defaultProfessionalId,
  defaultHour,
  defaultDate,
  defaultSendReminder = true,
  defaultReminderChannel = 'whatsapp',
  onSubmit,
}) => {
  const [professionalId, setProfessionalId] = useState<number>(0);
  const [patientId, setPatientId] = useState<number>(0);
  const [serviceId, setServiceId] = useState<number>(0);
  const [date, setDate] = useState<string>(formatLocalDateInput(defaultDate || new Date()));
  const [time, setTime] = useState<string>('08:00');
  const [sendReminder, setSendReminder] = useState<boolean>(defaultSendReminder);
  const [reminderChannel, setReminderChannel] = useState<'whatsapp' | 'email'>(defaultReminderChannel);

  useEffect(() => {
    if (isOpen) {
      if (defaultProfessionalId) setProfessionalId(defaultProfessionalId);
      else if (professionals.length > 0) setProfessionalId(professionals[0].id);

      setDate(formatLocalDateInput(defaultDate || new Date()));

      if (defaultHour) {
        setTime(`${defaultHour.toString().padStart(2, '0')}:00`);
      } else {
        setTime('08:00');
      }

      if (services.length > 0) setServiceId(services[0].id);
      if (patients.length > 0) setPatientId(patients[0].id);
      setSendReminder(defaultSendReminder);
      setReminderChannel(defaultReminderChannel);
    }
  }, [
    isOpen,
    defaultProfessionalId,
    defaultHour,
    defaultDate,
    defaultSendReminder,
    defaultReminderChannel,
    professionals,
    services,
    patients,
  ]);

  if (!isOpen) return null;

  const selectedService = services.find((s) => s.id === serviceId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!professionalId || !patientId || !serviceId || !date || !time) return;

    const startTimeISO = `${date}T${time}:00`;
    onSubmit({
      professionalId,
      patientId,
      serviceId,
      startTime: startTimeISO,
      sendReminder,
      reminderChannel,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-lg max-h-[92dvh] rounded-2xl border border-slate-100 shadow-2xl overflow-hidden flex flex-col transform transition-all duration-300 scale-100">
        
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800">Registrar Nuevo Turno</h3>
            <p className="text-xs text-slate-500 mt-0.5">Completa los datos de la cita</p>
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
          {/* Campo Paciente */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Paciente / Cliente</label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700"
            >
              {patients.map((pat) => (
                <option key={pat.id} value={pat.id}>
                  {pat.name} ({pat.phone})
                </option>
              ))}
            </select>
          </div>

          {/* Campo Profesional */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Profesional</label>
            <select
              value={professionalId}
              onChange={(e) => setProfessionalId(Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700"
            >
              {professionals.map((prof) => (
                <option key={prof.id} value={prof.id}>
                  {prof.name} - {prof.specialty}
                </option>
              ))}
            </select>
          </div>

          {/* Campo Servicio */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Servicio Solicitado</label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700"
            >
              {services.map((ser) => (
                <option key={ser.id} value={ser.id}>
                  {ser.name} - {ser.durationMinutes} min (${ser.price})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Fecha</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Hora de Inicio</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700 font-medium"
              />
            </div>
          </div>

          {/* Opción de Recordatorio Automático */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col gap-2.5">
            <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={sendReminder}
                  onChange={(e) => setSendReminder(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-600 cursor-pointer"
                />
                <div>
                  <span className="block text-xs font-bold text-slate-700">
                    Enviar recordatorio al paciente
                  </span>
                  <span className="block text-[10px] text-slate-500">
                    Notifica automáticamente los datos del turno al confirmar
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                {sendReminder ? 'SÍ' : 'NO'}
              </span>
            </label>

            {sendReminder && (
              <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Canal:</span>
                <button
                  type="button"
                  onClick={() => setReminderChannel('whatsapp')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    reminderChannel === 'whatsapp'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setReminderChannel('email')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    reminderChannel === 'email'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  Correo
                </button>
              </div>
            )}
          </div>

          {selectedService && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between mt-0.5">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Duración Estimada</span>
                <span className="text-sm font-semibold text-slate-700">{selectedService.durationMinutes} minutos</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Total a Cobrar</span>
                <span className="text-base font-bold text-emerald-600">${selectedService.price}</span>
              </div>
            </div>
          )}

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
              Agendar Turno
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
