import api from './api';
import { ReminderLog, ReminderSettings } from '../types';

export const DEFAULT_REMINDER_TEMPLATE =
  'Hola *{paciente}* 👋, te recordamos tu turno de *{servicio}* en *{clinica}* con *{profesional}* el *{fecha}* a las *{hora} hs*. Por favor avísanos si necesitas reprogramar. ¡Te esperamos! 😊';

const SETTINGS_KEY = 'agenda_reminder_settings';
const LOGS_KEY = 'agenda_reminder_logs';

export function loadReminderSettings(): ReminderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        autoSendOnCreate: parsed.autoSendOnCreate ?? true,
        hoursBefore: parsed.hoursBefore ?? 24,
        defaultChannel: parsed.defaultChannel === 'email' ? 'email' : 'whatsapp',
        template: parsed.template || DEFAULT_REMINDER_TEMPLATE,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    autoSendOnCreate: true,
    hoursBefore: 24,
    defaultChannel: 'whatsapp',
    template: DEFAULT_REMINDER_TEMPLATE,
  };
}

export function saveReminderSettings(settings: ReminderSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function loadReminderLogs(): ReminderLog[] {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function saveReminderLogs(logs: ReminderLog[]): void {
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(0, 100)));
  } catch {
    // ignore storage errors
  }
}

export function buildReminderMessage(params: {
  patientName: string;
  serviceName: string;
  professionalName: string;
  startTime: string;
  clinicName: string;
  template?: string;
}): string {
  const date = new Date(params.startTime);
  const formattedDate = date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const formattedTime = date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const tpl = params.template || DEFAULT_REMINDER_TEMPLATE;

  return tpl
    .replace(/\{paciente\}/gi, params.patientName)
    .replace(/\{servicio\}/gi, params.serviceName)
    .replace(/\{profesional\}/gi, params.professionalName)
    .replace(/\{fecha\}/gi, formattedDate)
    .replace(/\{hora\}/gi, formattedTime)
    .replace(/\{clinica\}/gi, params.clinicName);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(email: string, subject: string, body: string): string {
  const plainBody = body.replace(/\*/g, '');
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainBody)}`;
}

export async function triggerBackendReminder(
  appointmentId: number,
  channel: 'whatsapp' | 'email',
  message: string
): Promise<boolean> {
  if (!localStorage.getItem('auth_token')) {
    return false;
  }
  try {
    await api.post(`/appointments/${appointmentId}/reminder`, { channel, message });
    return true;
  } catch {
    return false;
  }
}
