import React, { useState } from 'react';
import {
  Appointment,
  Patient,
  Professional,
  ReminderLog,
  ReminderSettings,
} from '../types';
import {
  DEFAULT_REMINDER_TEMPLATE,
  buildReminderMessage,
} from '../services/reminderService';

interface RemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: Appointment[];
  patients: Patient[];
  professionals: Professional[];
  tenantName: string;
  settings: ReminderSettings;
  onUpdateSettings: (settings: ReminderSettings) => void;
  logs: ReminderLog[];
  onSendReminder: (
    appointment: Appointment,
    options?: {
      channel?: 'whatsapp' | 'email';
      openExternal?: boolean;
      customMessage?: string;
    }
  ) => void;
  onSendBulkReminders: (appointmentsToNotify: Appointment[]) => void;
}

export const RemindersModal: React.FC<RemindersModalProps> = ({
  isOpen,
  onClose,
  appointments,
  patients,
  professionals,
  tenantName,
  settings,
  onUpdateSettings,
  logs,
  onSendReminder,
  onSendBulkReminders,
}) => {
  const [activeTab, setActiveTab] = useState<'queue' | 'config' | 'history'>('queue');
  const [draftSettings, setDraftSettings] = useState<ReminderSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setDraftSettings(settings);
      setSavedNotice(false);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const activeAppointments = [...appointments]
    .filter((app) => app.status !== 'cancelled')
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const pendingAppointments = activeAppointments.filter((app) => !app.reminderSent);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(draftSettings);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const previewMessage = buildReminderMessage({
    patientName: patients[0]?.name || 'Juan Pérez',
    serviceName: 'Consulta de Diagnóstico',
    professionalName: professionals[0]?.name || 'Dra. Clara Ortega',
    startTime: new Date().toISOString(),
    clinicName: tenantName,
    template: draftSettings.template,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in font-sans">
      <div className="bg-white w-full max-w-2xl max-h-[90dvh] rounded-2xl border border-slate-100 shadow-2xl overflow-hidden flex flex-col">
        {/* Cabecera */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-slate-800 truncate">
                Recordatorios de Turnos
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                Envía avisos por WhatsApp o correo a los pacientes sobre sus próximas citas
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200/50 text-slate-400 hover:text-slate-600 transition-colors shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Pestañas internas */}
        <div className="px-4 sm:px-6 pt-3 border-b border-slate-100 flex gap-2 bg-slate-50/30 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'queue'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Turnos Activos
            {pendingAppointments.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-extrabold">
                {pendingAppointments.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('config')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'config'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Plantilla y Reglas
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Historial Enviados
            <span className="px-1.5 py-0.5 rounded-full bg-slate-200/80 text-slate-600 text-[10px] font-bold">
              {logs.length}
            </span>
          </button>
        </div>

        {/* Cuerpo */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-4">
          {/* PESTAÑA 1: COLA DE TURNOS */}
          {activeTab === 'queue' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="text-xs font-bold text-slate-700">
                    {pendingAppointments.length > 0
                      ? `Hay ${pendingAppointments.length} ${pendingAppointments.length === 1 ? 'turno pendiente' : 'turnos pendientes'} de recordatorio`
                      : 'Todos los turnos activos ya tienen recordatorio enviado'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Canal predeterminado: <strong className="uppercase">{settings.defaultChannel}</strong> · Anticipación configurada: {settings.hoursBefore} hs
                  </p>
                </div>

                <button
                  type="button"
                  disabled={pendingAppointments.length === 0}
                  onClick={() => onSendBulkReminders(pendingAppointments)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 shrink-0"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  Enviar a todos ({pendingAppointments.length})
                </button>
              </div>

              {activeAppointments.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  No hay turnos activos registrados para enviar recordatorios.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {activeAppointments.map((app) => {
                    const patient = patients.find((p) => p.id === app.patientId);
                    const prof = professionals.find((p) => p.id === app.professionalId);
                    const start = new Date(app.startTime);
                    const dateLabel = start.toLocaleDateString('es-ES', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    });
                    const timeLabel = start.toLocaleTimeString('es-ES', {
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <div
                        key={app.id}
                        className="p-3.5 rounded-xl border border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-slate-800 text-sm truncate">
                              {app.patientName}
                            </h4>
                            {app.reminderSent ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                ✓ Recordado
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                                Pendiente
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 truncate">
                            {app.serviceName} · {prof?.name || 'Especialista'}
                          </p>
                          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500 mt-1">
                            <span className="capitalize">📅 {dateLabel} · {timeLabel} hs</span>
                            {patient?.phone && <span>📞 {patient.phone}</span>}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onSendReminder(app, {
                                channel: settings.defaultChannel,
                                openExternal: false,
                              })
                            }
                            className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
                            title="Enviar recordatorio automático"
                          >
                            {app.reminderSent ? 'Reenviar' : 'Enviar'}
                          </button>

                          {patient?.phone && (
                            <button
                              type="button"
                              onClick={() =>
                                onSendReminder(app, {
                                  channel: 'whatsapp',
                                  openExternal: true,
                                })
                              }
                              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center gap-1"
                              title="Abrir WhatsApp con el mensaje listo para enviar"
                            >
                              <span>WhatsApp</span>
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* PESTAÑA 2: CONFIGURACIÓN Y PLANTILLA */}
          {activeTab === 'config' && (
            <form onSubmit={handleSaveSettings} className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <h4 className="text-xs font-bold text-slate-700">
                    Enviar recordatorio automáticamente al agendar turno
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Cuando crees una cita nueva, se disparará el aviso al paciente de inmediato.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraftSettings({
                      ...draftSettings,
                      autoSendOnCreate: !draftSettings.autoSendOnCreate,
                    })
                  }
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ${
                    draftSettings.autoSendOnCreate
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {draftSettings.autoSendOnCreate ? 'ACTIVO' : 'INACTIVO'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Anticipación del Recordatorio
                  </label>
                  <select
                    value={draftSettings.hoursBefore}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, hoursBefore: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value={24}>24 horas antes del turno</option>
                    <option value={12}>12 horas antes del turno</option>
                    <option value={6}>6 horas antes del turno</option>
                    <option value={2}>2 horas antes del turno</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Canal Predeterminado
                  </label>
                  <select
                    value={draftSettings.defaultChannel}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        defaultChannel: e.target.value as 'whatsapp' | 'email',
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Correo Electrónico</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    Plantilla del Mensaje
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSettings({ ...draftSettings, template: DEFAULT_REMINDER_TEMPLATE })
                    }
                    className="text-[11px] font-semibold text-indigo-600 hover:underline"
                  >
                    Restaurar plantilla original
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={draftSettings.template}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, template: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 leading-relaxed"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Variables disponibles: <code>{'{paciente}'}</code>, <code>{'{servicio}'}</code>,{' '}
                  <code>{'{profesional}'}</code>, <code>{'{fecha}'}</code>, <code>{'{hora}'}</code>,{' '}
                  <code>{'{clinica}'}</code>
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                  Vista previa del mensaje
                </span>
                <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {previewMessage}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                {savedNotice ? (
                  <span className="text-xs font-bold text-emerald-600">
                    ✓ Configuración guardada correctamente
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                >
                  Guardar Configuración
                </button>
              </div>
            </form>
          )}

          {/* PESTAÑA 3: HISTORIAL */}
          {activeTab === 'history' && (
            <>
              {logs.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Todavía no se han enviado recordatorios en esta sesión.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {logs.map((logItem) => (
                    <div
                      key={logItem.id}
                      className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            {logItem.patientName}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase">
                            {logItem.channel}
                          </span>
                          {logItem.automatic && (
                            <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-[10px] font-bold">
                              Automático
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {new Date(logItem.sentAt).toLocaleString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">Destinatario: {logItem.patientPhone}</p>
                      <p className="text-xs text-slate-700 bg-white border border-slate-100 rounded-lg p-2.5 whitespace-pre-wrap leading-relaxed">
                        {logItem.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Pie */}
        <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
