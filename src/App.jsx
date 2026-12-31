import React, { useEffect, useMemo, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import {
  Trophy,
  Calendar,
  Flag,
  Users,
  Settings,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE ADMINISTRADORES (F1UM CABA)
// ============================================================================
const ADMIN_EMAILS = ['daniloydante11@gmail.com'];

// ============================================================================
// INICIALIZACIÓN DE FIREBASE (CON FALLBACK SEGURO)
// ============================================================================
function resolveFirebaseConfig() {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    try {
      return typeof __firebase_config === 'string'
        ? JSON.parse(__firebase_config)
        : __firebase_config;
    } catch (e) {
      console.error('Error parseando __firebase_config:', e);
    }
  }

  const envConfig = {
    apiKey: import.meta.env?.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env?.VITE_FIREBASE_APP_ID,
  };

  if (envConfig.apiKey && envConfig.projectId) {
    return envConfig;
  }

  return {
    apiKey: 'demo-key',
    authDomain: 'demo.firebaseapp.com',
    projectId: 'demo-project',
    storageBucket: 'demo.appspot.com',
    messagingSenderId: '000000000000',
    appId: '1:000000000000:web:demo',
  };
}

const firebaseConfig = resolveFirebaseConfig();
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId =
  typeof __app_id !== 'undefined' && __app_id
    ? __app_id
    : import.meta.env?.VITE_APP_ID || 'f1um-caba-2027';

// ============================================================================
// DATOS BASE 2027
// ============================================================================
const TEAMS_2027 = [
  'Mercedes',
  'Ferrari',
  'Red Bull',
  'McLaren',
  'Racing Bulls',
  'Alpine',
  'Haas',
  'Audi',
  'Williams',
  'Aston Martin',
  'Cadillac',
];

const COUNTRY_FLAG_OPTIONS = [
  { code: 'BH', label: 'Baréin (Sakhir)' },
  { code: 'SA', label: 'Arabia Saudita (Yeda)' },
  { code: 'AU', label: 'Australia (Melbourne)' },
  { code: 'JP', label: 'Japón (Suzuka)' },
  { code: 'CN', label: 'China (Shanghái)' },
  { code: 'US', label: 'Estados Unidos (Miami, Austin y Las Vegas)' },
  { code: 'CA', label: 'Canadá (Montreal)' },
  { code: 'MC', label: 'Mónaco (Montecarlo)' },
  { code: 'PT', label: 'Portugal (Portimão)' },
  { code: 'GB', label: 'Reino Unido / Gran Bretaña (Silverstone)' },
  { code: 'AT', label: 'Austria (Spielberg)' },
  { code: 'BE', label: 'Bélgica (Spa-Francorchamps)' },
  { code: 'HU', label: 'Hungría (Budapest)' },
  { code: 'IT', label: 'Italia (Monza)' },
  { code: 'ES', label: 'España (Madrid)' },
  { code: 'AZ', label: 'Azerbaiyán (Bakú)' },
  { code: 'TR', label: 'Turquía (Estambul)' },
  { code: 'SG', label: 'Singapur (Singapur)' },
  { code: 'MX', label: 'México (Ciudad de México)' },
  { code: 'BR', label: 'Brasil (São Paulo)' },
  { code: 'QA', label: 'Qatar (Lusail)' },
  { code: 'AE', label: 'Emiratos Árabes Unidos / Abu Dabi (Yas Marina)' },
];

const normalizeCountryCode = (value) => {
  const raw = String(value || '').trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(raw)) return raw;
  const letters = Array.from(raw)
    .map((ch) => ch.codePointAt(0))
    .filter((cp) => cp >= 0x1f1e6 && cp <= 0x1f1ff)
    .map((cp) => String.fromCharCode(65 + (cp - 0x1f1e6)))
    .join('');
  return letters.length === 2 ? letters : '';
};

function CountryFlag({ codeOrEmoji, className = 'w-7 h-5' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const code = normalizeCountryCode(codeOrEmoji);

  if (!code || imgFailed) {
    return (
      <span className="text-xl leading-none select-none" aria-hidden="true">
        🏁
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w80/${code.toLowerCase()}.png`}
      alt={`Bandera ${code}`}
      onError={() => setImgFailed(true)}
      className={`${className} rounded-[3px] object-cover border border-zinc-700/80 shrink-0 bg-zinc-900`}
    />
  );
}

const DRIVERS_2027 = [
  'Kimi Antonelli',
  'George Russell',
  'Lewis Hamilton',
  'Charles Leclerc',
  'Max Verstappen',
  'Isack Hadjar',
  'Lando Norris',
  'Oscar Piastri',
  'Liam Lawson',
  'Arvid Lindblad',
  'Pierre Gasly',
  'Franco Colapinto',
  'Oliver Bearman',
  'Rafael Camara',
  'Gabriel Bortoleto',
  'Nico Hülkenberg',
  'Carlos Sainz',
  'Alexander Albon',
  'Fernando Alonso',
  'Lance Stroll',
  'Valtteri Bottas',
  'Sergio Pérez',
];

const TEAM_LINEUPS_2027 = [
  { team: 'Mercedes', drivers: ['Kimi Antonelli', 'George Russell'] },
  { team: 'Ferrari', drivers: ['Lewis Hamilton', 'Charles Leclerc'] },
  { team: 'Red Bull', drivers: ['Max Verstappen', 'Isack Hadjar'] },
  { team: 'McLaren', drivers: ['Lando Norris', 'Oscar Piastri'] },
  { team: 'Racing Bulls', drivers: ['Liam Lawson', 'Arvid Lindblad'] },
  { team: 'Alpine', drivers: ['Pierre Gasly', 'Franco Colapinto'] },
  { team: 'Haas', drivers: ['Oliver Bearman', 'Rafael Camara'] },
  { team: 'Audi', drivers: ['Gabriel Bortoleto', 'Nico Hülkenberg'] },
  { team: 'Williams', drivers: ['Carlos Sainz', 'Alexander Albon'] },
  { team: 'Aston Martin', drivers: ['Fernando Alonso', 'Lance Stroll'] },
  { team: 'Cadillac', drivers: ['Valtteri Bottas', 'Sergio Pérez'] },
];

const CARRERA_TEMPLATE_GPS = [
  'GP de Arabia Saudita (Yeda)',
  'GP de China (Shanghái)',
  'GP de Miami (Miami)',
  'GP de Portugal (Portimão)',
  'GP de Austria (Spielberg)',
  'GP de Bélgica (Spa-Francorchamps)',
  'GP de Hungría (Budapest)',
  'GP de España (Madrid)',
  'GP de Azerbaiyán (Bakú)',
  'GP de Turquía (Estambul)',
  'GP de Singapur (Singapur)',
  'GP de Estados Unidos (Austin)',
  'GP de México (Ciudad de México)',
  'GP de Las Vegas (Las Vegas)',
];

const SPRINT_TEMPLATE_GPS = [
  'Baréin',
  'Australia',
  'Japón',
  'Canadá',
  'Mónaco',
  'Gran Bretaña',
  'Italia',
  'Brasil',
  'Catar',
  'Abu Dabi',
];

const NUMBERS_1_TO_22 = Array.from({ length: 22 }, (_, i) => String(i + 1));

const isSafetyCarQuestion = (q) => {
  const label = String(q?.label || q?.text || '').trim().toLowerCase();
  const id = String(q?.id || '').trim().toLowerCase();
  return label === '¿habrá safety car?' || id === 'safety_car' || id === 'fixed-safety-car';
};

const mergeQuestions = (existingQuestions = [], defaults = []) => {
  const safeExisting = (Array.isArray(existingQuestions) ? existingQuestions : []).filter(
    (q) => !isSafetyCarQuestion(q)
  );
  const defaultIds = new Set(defaults.map((q) => q.id));
  const mergedDefaults = defaults.map((dq) => {
    const prev = safeExisting.find((eq) => eq.id === dq.id);
    return prev ? { ...dq, points: prev.points ?? dq.points } : dq;
  });
  const extras = safeExisting.filter((eq) => eq.isBonus || !defaultIds.has(eq.id));
  return [...mergedDefaults, ...extras];
};

const mergeWithDefaultQuestions = (...args) => withApproxPoints(mergeQuestions(...args));

// Plantilla Carrera (sin pregunta de Safety Car)
const DEFAULT_QUESTIONS = [
  { id: 'pole', label: '¿Quién obtendrá la pole position?', type: 'driver', points: 3, options: DRIVERS_2027, isFixed: true },
  { id: 'q11', label: '¿Quién quedara 11° en la qualy?', type: 'driver', points: 2, options: DRIVERS_2027, isFixed: true },
  { id: 'q17', label: '¿Quién quedara 17° en la qualy?', type: 'driver', points: 2, options: DRIVERS_2027, isFixed: true },
  { id: 'p1', label: '¿Quién quedara 1° en la carrera?', type: 'driver', points: 4, options: DRIVERS_2027, isFixed: true },
  { id: 'p2', label: '¿Quién quedara 2° en la carrera?', type: 'driver', points: 3, options: DRIVERS_2027, isFixed: true },
  { id: 'p3', label: '¿Quién quedara 3° en la carrera?', type: 'driver', points: 2, options: DRIVERS_2027, isFixed: true },
  { id: 'fastest_lap', label: '¿Quién tendrá la vuelta rápida?', type: 'driver', points: 1, options: DRIVERS_2027, isFixed: true },
  { id: 'gain_lap2', label: '¿Qué piloto subirá mas posiciones desde la largada hasta la vuelta 2?', type: 'driver', points: 1, options: DRIVERS_2027, isFixed: true },
  { id: 'lose_lap2', label: '¿Qué piloto bajará mas posiciones desde la largada hasta la vuelta 2?', type: 'driver', points: 1, options: DRIVERS_2027, isFixed: true },
  { id: 'dotd', label: '¿Qué piloto obtendrá el Driver Of The Day?', type: 'driver', points: 1, options: DRIVERS_2027, isFixed: true },
  { id: 'fastest_pitstop', label: '¿Qué equipo hará el pitstop mas rápido?', type: 'team', points: 1, options: TEAMS_2027, isFixed: true },
  { id: 'most_team_points', label: '¿Qué equipo hará mas puntos entre sus dos pilotos?', type: 'team', points: 1, options: TEAMS_2027, isFixed: true },
  ...TEAM_LINEUPS_2027.map(({ team, drivers }) => ({
    id: `h2h_${team.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    label: `¿Qué piloto del equipo ${team} quedará por delante en la carrera?`,
    type: 'h2h',
    points: 1,
    options: [
      drivers[0],
      drivers[1],
      'Ambos abandonan (cuenta DNF, DNS y/o DSQ)',
    ],
    isFixed: true,
  })),
  { id: 'dnf_count', label: '¿Cuántos abandonos habrán en la carrera?', type: 'approx', points: 1, options: NUMBERS_1_TO_22, isFixed: true },
  { id: 'lapped_count', label: '¿Cuántos pilotos quedaran doblados en la carrera?', type: 'approx', points: 1, options: NUMBERS_1_TO_22, isFixed: true },
  { id: 'poleman_wins', label: '¿El poleman ganara la carrera?', type: 'choice', points: 1, options: ['Sí', 'No'], isFixed: true },
];

// Preguntas extra de Sprint (exclusivas de la Sprint)
const DEFAULT_SPRINT_EXTRA_QUESTIONS = [
  {
    id: 'sprint_pole',
    label: '¿Quién obtendrá la pole position de la Carrera Sprint?',
    type: 'driver',
    points: 1,
    options: DRIVERS_2027,
    isFixed: true,
  },
  {
    id: 'sprint_winner',
    label: '¿Quién ganara la Carrera Sprint?',
    type: 'driver',
    points: 1,
    options: DRIVERS_2027,
    isFixed: true,
  },
  {
    id: 'sprint_p8',
    label: '¿Quién será el ultimo en puntuar en la Carrera Sprint? (8° puesto)',
    type: 'driver',
    points: 1,
    options: DRIVERS_2027,
    isFixed: true,
  },
  {
    id: 'sprint_pitstops',
    label: '¿Cuántas paradas habrá en boxes? (No Stop and Go ni Abandonos) — Respondan con números',
    type: 'approx_text',
    points: 1,
    options: [],
    isFixed: true,
  },
  {
    id: 'sprint_sc_vsc',
    label: '¿Habrá SC/VSC en la Carrera Sprint?',
    type: 'choice',
    points: 1,
    options: ['Sí', 'No'],
    isFixed: true,
  },
];

// Limpia preguntas Sprint guardadas para que un dato mal formado no rompa la pantalla
const sanitizeSprintQuestions = (list) =>
  (Array.isArray(list) ? list : [])
    .filter((q) => q && typeof q === 'object' && q.id)
    .map((q) => ({
      ...q,
      label: String(q.label ?? q.text ?? ''),
      points: Number(q.points) || 1,
      options: (Array.isArray(q.options)
        ? q.options
        : typeof q.options === 'string'
        ? q.options.split(',')
        : []
      )
        .map((o) => String(o).trim())
        .filter(Boolean),
    }));

// Preguntas de plantilla + bonus propios de ese GP
const buildSprintQuestions = (templateQuestions, race) =>
  withApproxPoints([...templateQuestions, ...sanitizeSprintQuestions(race?.sprintQuestions)]);

const getPreseasonQuestionOptions = (q) => {
  if (!q) return [];
  if (q.type === 'driver') return DRIVERS_2027;
  if (q.type === 'team') return TEAMS_2027;
  return Array.isArray(q.options) ? q.options : [];
};

// Plantilla exclusiva para Pretemporada (separada de carreras y posiciones)
const DEFAULT_PRESEASON_TEMPLATE = [
  { id: 'championDriver', label: 'Campeón de Pilotos 2027', type: 'driver', options: DRIVERS_2027 },
  { id: 'championTeam', label: 'Campeón de Constructores 2027', type: 'team', options: TEAMS_2027 },
  { id: 'biggestSurprise', label: 'Mayor Sorpresa de la Temporada', type: 'team', options: TEAMS_2027 },
];

const NORMAL_SESSION_NAMES = [
  'Práctica Libre 1',
  'Práctica Libre 2',
  'Práctica Libre 3',
  'Clasificación',
  'Carrera',
];

const SPRINT_SESSION_NAMES = [
  'Práctica Libre 1',
  'Clasificacion Sprint',
  'Carrera Sprint',
  'Clasificación',
  'Carrera',
];

const applySessionTemplate = (hasSprint, existingSessions = []) => {
  const names = hasSprint ? SPRINT_SESSION_NAMES : NORMAL_SESSION_NAMES;
  return names.map((name, idx) => ({
    name,
    day: existingSessions[idx]?.day || '',
    time: existingSessions[idx]?.time || '',
  }));
};

const SPANISH_MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

const parseLocalDate = (iso) => {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

const formatDaySpanish = (date) => `${date.getDate()} de ${SPANISH_MONTHS[date.getMonth()]}`;

const formatDateDDMMAA = (iso) => {
  if (!iso || typeof iso !== 'string') return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [year, month, day] = parts;
  return `${day}/${month}/${year.slice(-2)}`;
};

const formatTimestamp = (ms) => {
  if (!ms) return 'Sin hora';
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return 'Sin hora';
  return d.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const buildWeekendLabel = (startIso, endIso) => {
  const start = parseLocalDate(startIso);
  const end = parseLocalDate(endIso || startIso);
  if (!start) return '';
  if (!end || start.getTime() === end.getTime()) return formatDaySpanish(start);
  const from = start <= end ? start : end;
  const to = start <= end ? end : start;
  if (from.getMonth() === to.getMonth()) {
    return `${from.getDate()} al ${to.getDate()} de ${SPANISH_MONTHS[from.getMonth()]}`;
  }
  return `${formatDaySpanish(from)} al ${formatDaySpanish(to)}`;
};

const getDatesInRange = (startIso, endIso) => {
  const start = parseLocalDate(startIso);
  const end = parseLocalDate(endIso || startIso);
  if (!start) return [];
  const from = start <= (end || start) ? start : end;
  const to = start <= (end || start) ? end || start : start;
  const days = [];
  const cursor = new Date(from);
  while (cursor <= to && days.length < 14) {
    days.push(formatDaySpanish(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
};

function F1BrandLogo() {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div className="w-10 h-10 rounded-lg bg-[#E10600] flex items-center justify-center font-black italic text-white text-sm tracking-tighter shrink-0">
        F1
      </div>
    );
  }

  return (
    <img
      src="/f1-logo.jpg"
      alt="F1UM CABA"
      onError={() => setImgError(true)}
      className="w-10 h-10 rounded-lg object-cover border border-zinc-700 shrink-0 bg-zinc-900"
    />
  );
}

// Sin opciones = se responde escribiendo
const isFreeText = (q) => q.type === 'approx_text' || !(q.options && q.options.length);

const isApproxQuestion = (q) =>
  q.type === 'approx' || Boolean(q.isApprox) || (q.type === 'approx_text' && !q.isBonus);

// Ignora mayúsculas, tildes y espacios de más al comparar respuestas
const normalizeAnswer = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

function AnswersTable({ questions, picks, usersMeta }) {
  const [questionId, setQuestionId] = useState('');
  const question =
    questions.find((q) => q.key === questionId) ||
    questions.find((q) => isApproxQuestion(q) || isFreeText(q)) ||
    questions[0];
  if (!question) return null;

  const rows = picks
    .map((p) => {
      const source = question.isSprint ? p.sprintAnswers : p.answers;
      const meta = usersMeta.find((u) => u.id === p.userId);
      return {
        id: p.id,
        nickname: meta?.nickname || p.email?.split('@')[0] || 'Jugador',
        answer: String(source?.[question.id] ?? '').trim(),
        sentAt: Number(p.sentAt || p.updatedAt || 0),
      };
    })
    .sort((a, b) => {
      if (!a.answer !== !b.answer) return a.answer ? -1 : 1;
      const byAnswer = normalizeAnswer(a.answer).localeCompare(normalizeAnswer(b.answer), 'es', {
        numeric: true,
      });
      return byAnswer || a.sentAt - b.sentAt;
    });

  return (
    <div className="space-y-3">
      <select
        value={question.key}
        onChange={(e) => setQuestionId(e.target.value)}
        className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
      >
        {questions.map((q) => (
          <option key={q.key} value={q.key}>
            {q.isSprint ? '[Sprint] ' : ''}
            {q.label}
          </option>
        ))}
      </select>

      {rows.length === 0 ? (
        <p className="text-xs text-zinc-500">Todavía no hay prodes cargados.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-700 text-zinc-400 uppercase">
                <th className="py-2 pr-3">Jugador</th>
                <th className="py-2 px-3">Respuesta</th>
                <th className="py-2 px-3">Día</th>
                <th className="py-2 pl-3">Hora</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const newGroup =
                  i === 0 || normalizeAnswer(rows[i - 1].answer) !== normalizeAnswer(row.answer);
                const date = row.sentAt ? new Date(row.sentAt) : null;
                return (
                  <tr
                    key={row.id}
                    className={newGroup ? 'border-t-2 border-zinc-600' : 'border-t border-zinc-800'}
                  >
                    <td className="py-2 pr-3 text-white">{row.nickname}</td>
                    <td className="py-2 px-3 font-black text-amber-400">
                      {row.answer || 'Sin respuesta'}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      {date
                        ? date.toLocaleDateString('es-AR', {
                            weekday: 'short',
                            day: '2-digit',
                            month: '2-digit',
                            year: '2-digit',
                          })
                        : '-'}
                    </td>
                    <td className="py-2 pl-3 whitespace-nowrap">
                      {date ? date.toLocaleTimeString('es-AR', { hour12: false }) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const sameAnswers = (a = {}, b = {}) =>
  Array.from(new Set([...Object.keys(a), ...Object.keys(b)])).every(
    (key) => String(a[key] ?? '') === String(b[key] ?? '')
  );

// ============================================================================
// FONDOS (las imágenes van en la carpeta public del proyecto)
// ============================================================================
// Una sola rotación para el inicio de sesión y el resto de la página.
// Cambia cada vez que se cierra sesión. Si el archivo no existe, se ve el rojo F1.
const FONDOS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n) => `/fondo-${n}.jpg`);

// Cualquier foto al azar, menos la actual
const randomIndexExcept = (current) => {
  const step = 1 + Math.floor(Math.random() * (FONDOS.length - 1));
  return (current + step) % FONDOS.length;
};

const saveBackgroundIndex = (index) => {
  try {
    localStorage.setItem('f1um-fondo', String(index));
  } catch {
    // sin almacenamiento, no se recuerda el fondo
  }
};

const readBackgroundIndex = () => {
  try {
    const saved = localStorage.getItem('f1um-fondo');
    if (saved !== null) return Number(saved) || 0;
  } catch {
    return 0;
  }
  const first = Math.floor(Math.random() * FONDOS.length);
  saveBackgroundIndex(first);
  return first;
};

const nextBackground = () => {
  saveBackgroundIndex(randomIndexExcept(readBackgroundIndex() % FONDOS.length));
};

const buildBackground = (image, darkness, position = 'center top') => ({
  backgroundColor: '#E10600',
  backgroundImage: `linear-gradient(rgba(0,0,0,${darkness}), rgba(0,0,0,${darkness})), url("${image}")`,
  backgroundSize: 'cover',
  backgroundPosition: position,
  backgroundAttachment: 'fixed',
});

// Devuelve la foto que toca; si no carga, prueba con las siguientes
function useBackground() {
  const start = readBackgroundIndex() % FONDOS.length;
  const [image, setImage] = useState(FONDOS[start]);

  useEffect(() => {
    let active = true;
    const tryImage = (step) => {
      if (step >= FONDOS.length) return;
      const src = FONDOS[(start + step) % FONDOS.length];
      const img = new Image();
      img.onload = () => active && setImage(src);
      img.onerror = () => {
        console.warn('No se pudo cargar el fondo:', src);
        if (active) tryImage(step + 1);
      };
      img.src = src;
    };
    tryImage(0);
    return () => {
      active = false;
    };
  }, [start]);

  // El podio se ancla arriba para no cortar las caras; el resto va centrado
  return (darkness) =>
    buildBackground(image, darkness, image === '/fondo-7.jpg' ? 'center top' : 'center');
}

// ============================================================================
// PREGUNTAS DE APROXIMACIÓN: puntúan los 5 más cercanos.
// A igual distancia del resultado, entra quien mandó antes el prode.
// ============================================================================
const APPROX_WINNERS = 5;
const APPROX_POINTS = 2;

// Todas las preguntas de aproximación valen lo mismo
const withApproxPoints = (questions) =>
  questions.map((q) => (isApproxQuestion(q) ? { ...q, points: APPROX_POINTS } : q));

// Acepta "4", "4°", "P4", "2,5" o tiempos como "1:23.456". Si no es un número, devuelve null
const toNumber = (value) => {
  const text = String(value ?? '').trim().replace(',', '.');
  const time = text.match(/^(\d+):(\d+(?:\.\d+)?)$/);
  if (time) return Number(time[1]) * 60 + Number(time[2]);
  const match = text.match(/^p?\s*(\d+(?:\.\d+)?)\s*(?:°|º|s|seg)?$/i);
  return match ? Number(match[1]) : null;
};

const isRankedApprox = (q, official) => isApproxQuestion(q) && toNumber(official) !== null;

// Devuelve { idDelProde: puntosGanadosPorAproximación }
const calculateApproxPoints = (race, racePicks, sprintTemplate = []) => {
  const points = {};
  if (!race) return points;

  const rank = (questions, results, field) => {
    questions.forEach((q) => {
      const official = results?.[q.id];
      if (!isRankedApprox(q, official)) return;
      const target = toNumber(official);

      racePicks
        .map((p) => ({
          id: p.id,
          value: toNumber(p[field]?.[q.id]),
          sentAt: Number(p.sentAt || p.updatedAt || 0),
        }))
        .filter((entry) => entry.value !== null)
        .map((entry) => ({ ...entry, distance: Math.abs(entry.value - target) }))
        .sort((a, b) => a.distance - b.distance || a.sentAt - b.sentAt)
        .slice(0, APPROX_WINNERS)
        .forEach((entry) => {
          points[entry.id] = (points[entry.id] || 0) + APPROX_POINTS;
        });
    });
  };

  rank(mergeWithDefaultQuestions(race.questions, DEFAULT_QUESTIONS), race.results, 'answers');
  if (race.hasSprint) {
    rank(buildSprintQuestions(sprintTemplate, race), race.sprintResults, 'sprintAnswers');
  }
  return points;
};

const calculateRaceScore = (race, answers = {}, sprintAnswers = {}, sprintTemplate = []) => {
  if (!race) return 0;
  let total = 0;
  const questions = mergeWithDefaultQuestions(race.questions, DEFAULT_QUESTIONS);
  const results = race.results || {};
  questions.forEach((q) => {
    const official = results[q.id];
    const picked = answers?.[q.id];
    if (!isRankedApprox(q, official) && official !== undefined && official !== '' && normalizeAnswer(picked) === normalizeAnswer(official)) {
      total += Number(q.points) || 0;
    }
  });
  if (race.hasSprint && race.sprintResults) {
    buildSprintQuestions(sprintTemplate, race).forEach((sq) => {
      const official = race.sprintResults[sq.id];
      if (!isRankedApprox(sq, official) && official !== undefined && official !== '' && normalizeAnswer(sprintAnswers?.[sq.id]) === normalizeAnswer(official)) {
        total += Number(sq.points) || 1;
      }
    });
  }
  return total;
};

// ============================================================================
// CAMPEONATO REAL (datos de la API gratuita Jolpica-F1)
// ============================================================================
const F1_API = 'https://api.jolpi.ca/ergast/f1';
const CHAMPIONSHIP_SEASON = 2027;
const championshipCache = {};

const fetchStandings = async (season) => {
  const cached = championshipCache[season];
  if (cached && Date.now() - cached.time < 10 * 60 * 1000) return cached.data;

  const get = async (kind) => {
    const res = await fetch(`${F1_API}/${season}/${kind}.json?limit=100`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.MRData.StandingsTable.StandingsLists[0];
  };

  const [drivers, teams] = await Promise.all([
    get('driverstandings'),
    get('constructorstandings'),
  ]);
  const data = {
    season,
    round: drivers?.round,
    drivers: drivers?.DriverStandings || [],
    teams: teams?.ConstructorStandings || [],
  };
  championshipCache[season] = { time: Date.now(), data };
  return data;
};

// Colores de cada escudería
const TEAM_COLORS = {
  Mercedes: '#27F4D2',
  Ferrari: '#E8002D',
  'Red Bull': '#3671C6',
  McLaren: '#FF8000',
  'Racing Bulls': '#6692FF',
  Alpine: '#00A1E8',
  Haas: '#DEE1E2',
  Audi: '#FF2D00',
  Williams: '#1868DB',
  'Aston Martin': '#229971',
  Cadillac: '#AAAAAD',
};

const API_TEAMS = {
  mercedes: 'Mercedes',
  ferrari: 'Ferrari',
  red_bull: 'Red Bull',
  mclaren: 'McLaren',
  rb: 'Racing Bulls',
  alpine: 'Alpine',
  haas: 'Haas',
  audi: 'Audi',
  sauber: 'Audi',
  williams: 'Williams',
  aston_martin: 'Aston Martin',
  cadillac: 'Cadillac',
};

const NATIONALITY_CODES = {
  American: 'USA', Argentine: 'ARG', Australian: 'AUS', Austrian: 'AUT', Belgian: 'BEL',
  Brazilian: 'BRA', British: 'GBR', Bulgarian: 'BUL', Canadian: 'CAN', Chinese: 'CHN',
  Danish: 'DEN', Dutch: 'NED', Finnish: 'FIN', French: 'FRA', German: 'GER',
  Indian: 'IND', Irish: 'IRL', Italian: 'ITA', Japanese: 'JPN', Mexican: 'MEX',
  Monegasque: 'MON', 'New Zealander': 'NZL', Norwegian: 'NOR', Paraguayan: 'PAR',
  Polish: 'POL', Spanish: 'ESP', Swedish: 'SWE', Swiss: 'SUI', Thai: 'THA',
};

const TABLE_FONT = { fontFamily: "'Titillium Web', system-ui, sans-serif" };

function TeamDot({ team }) {
  return (
    <span
      className="inline-block w-3.5 h-3.5 rounded-full shrink-0"
      style={{ backgroundColor: TEAM_COLORS[team] || '#52525b' }}
    />
  );
}

function TeamCell({ team }) {
  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <TeamDot team={team} />
      {team}
    </span>
  );
}

// Nombre del jugador dentro de un cuadro con el color de su equipo
function PlayerBadge({ name, team }) {
  const color = TEAM_COLORS[team] || '#52525b';
  // Texto negro sobre los colores claros, blanco sobre los oscuros
  const light = ['Mercedes', 'McLaren', 'Haas', 'Cadillac', 'Racing Bulls'].includes(team);
  return (
    <span
      className="inline-block px-2.5 py-1 rounded font-bold whitespace-nowrap"
      style={{ backgroundColor: color, color: light ? '#000' : '#fff' }}
    >
      {name}
    </span>
  );
}

// Formato de tabla al estilo de la web de F1
function F1Table({ columns, rows, emptyText }) {
  const align = (i) => (i === columns.length - 1 ? 'text-right' : 'text-left');
  return (
    <div className="overflow-x-auto bg-black rounded-xl px-3" style={TABLE_FONT}>
      <table className="w-full text-xs sm:text-sm border-collapse">
        <thead>
          <tr className="border-b border-zinc-600 text-[11px] text-zinc-400 uppercase">
            {columns.map((col, i) => (
              <th key={col} className={`py-3 px-2 font-semibold ${align(i)}`}>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-zinc-800 hover:bg-zinc-900">
              {row.cells.map((cell, i) => (
                <td key={columns[i]} className={`py-3 px-2 font-bold text-white ${align(i)}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="py-6 text-center text-zinc-500">
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const playerRows = (list) =>
  list.map((row, idx) => ({
    key: row.userId,
    cells: [
      idx + 1,
      <PlayerBadge name={row.nickname} team={row.favoriteTeam} />,
      <span className="whitespace-nowrap">{row.favoriteDriver}</span>,
      <TeamCell team={row.favoriteTeam} />,
      row.points,
    ],
  }));

const PLAYER_COLUMNS = ['Pos.', 'Jugador', 'Piloto', 'Equipo', 'Pts.'];

// Imagen de la clasificación (PNG): con podio para una carrera, en franjas para la general
const downloadStandingsImage = async (title, subtitle, list, podium = false, canvas = document.createElement('canvas'), photos = {}) => {
  const images = {};
  if (podium) {
    await Promise.all(
      list.slice(0, 3).map(async (row) => {
        if (photos[row.userId]) images[row.userId] = await loadImage(photos[row.userId]);
      })
    );
  }
  try {
    await Promise.all(
      [600, 900].map((weight) => document.fonts.load(`${weight} 30px "Titillium Web"`))
    );
  } catch {
    // si la fuente no carga, se usa la del sistema
  }

  const WIDTH = 1080;
  const ROW = 82;
  const HEADER = 250;
  const top3 = podium ? list.slice(0, 3) : [];
  const rest = list.slice(top3.length);
  const podiumHeight = podium ? 520 : 0;
  canvas.width = WIDTH;
  canvas.height = HEADER + podiumHeight + rest.length * ROW + 90;
  const ctx = canvas.getContext('2d');

  const colorOf = (row) => TEAM_COLORS[row.favoriteTeam] || '#52525b';
  const inkOf = (row) =>
    ['Mercedes', 'McLaren', 'Haas', 'Cadillac', 'Racing Bulls'].includes(row.favoriteTeam)
      ? '#0b0b0d'
      : '#ffffff';

  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  // achica la letra hasta que el texto entre en el ancho disponible
  const write = (text, x, y, { size = 26, weight = 900, color = '#fff', align = 'left', max = 1000 } = {}) => {
    const value = String(text).toUpperCase();
    let current = size;
    do {
      ctx.font = `${weight} ${current}px "Titillium Web", sans-serif`;
      current -= 2;
    } while (ctx.measureText(value).width > max && current > 12);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  };

  ctx.textBaseline = 'middle';
  rect(0, 0, WIDTH, canvas.height, '#101014');

  // banda a cuadros
  for (let col = 0; col < 60; col += 1) {
    for (let line = 0; line < 2; line += 1) {
      rect(col * 18, line * 18, 18, 18, (col + line) % 2 ? '#101014' : '#ffffff');
    }
  }
  rect(0, 36, WIDTH, 8, '#E10600');

  write('F1UM CABA', 50, 90, { size: 32, color: '#E10600' });
  write(title, 50, 147, { size: 68, max: 980 });
  write(subtitle, 50, 207, { size: 30, weight: 600, color: '#a1a1aa', max: 980 });

  // podio: 2º, 1º y 3º
  [
    { index: 1, x: 50, offset: 55 },
    { index: 0, x: 385, offset: 0 },
    { index: 2, x: 720, offset: 85 },
  ].forEach(({ index, x, offset }) => {
    const row = top3[index];
    if (!row) return;
    const y = HEADER + offset;
    const height = 480 - offset;
    const center = x + 155;
    const ink = inkOf(row);
    rect(x, y, 310, height, colorOf(row));

    const photo = images[row.userId];
    if (photo) {
      // llena el espacio sin deformar, priorizando la parte de arriba (la cara)
      const areaHeight = height - 140;
      const scale = Math.max(310 / photo.width, areaHeight / photo.height);
      const sw = 310 / scale;
      const sh = areaHeight / scale;
      ctx.drawImage(photo, (photo.width - sw) / 2, 0, sw, sh, x, y, 310, areaHeight);
      rect(x, y, 90, 110, colorOf(row));
      write(index + 1, x + 45, y + 58, { size: 90, color: ink, align: 'center' });
    } else {
      write(index + 1, x + 22, y + 62, { size: 100, color: ink });
      ctx.fillStyle = '#101014';
      ctx.beginPath();
      ctx.arc(center, y + 180, 68, 0, Math.PI * 2);
      ctx.fill();
      write(String(row.nickname).slice(0, 2), center, y + 180, { size: 58, align: 'center' });
    }

    rect(x, y + height - 140, 310, 140, '#000000');
    write(row.nickname, center, y + height - 108, { size: 38, align: 'center', max: 280 });
    write(row.favoriteDriver || '-', center, y + height - 68, {
      size: 22, weight: 600, color: '#a1a1aa', align: 'center', max: 280,
    });
    write(`${row.points} pts`, center, y + height - 28, {
      size: 36, color: '#D9F950', align: 'center', max: 280,
    });
  });

  rest.forEach((row, i) => {
    const y = HEADER + podiumHeight + i * ROW;
    const middle = y + 37;
    const ink = inkOf(row);
    rect(50, y, 100, 74, '#1c1c22');
    write(i + 1 + top3.length, 100, middle, { size: 38, color: '#E10600', align: 'center' });
    rect(156, y, 694, 74, colorOf(row));
    write(row.nickname, 180, middle, { size: 36, color: ink, max: 340 });
    write(row.favoriteDriver || '-', 830, middle - 13, {
      size: 22, weight: 600, color: ink, align: 'right', max: 290,
    });
    write(row.favoriteTeam || '-', 830, middle + 16, { size: 20, color: ink, align: 'right', max: 290 });
    rect(856, y, 174, 74, '#E10600');
    write(row.points, 943, middle, { size: 44, align: 'center', max: 150 });
  });

  write(`${list.length} jugadores`, WIDTH / 2, canvas.height - 42, {
    size: 24, weight: 600, color: '#a1a1aa', align: 'center',
  });

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title} ${subtitle}`.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase() + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
};

function DownloadButton({ title, subtitle, list, podium, photos }) {
  if (!list.length) return null;
  return (
    <button
      type="button"
      onClick={() =>
        downloadStandingsImage(title, subtitle, list, podium, undefined, photos)
      }
      className="px-4 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold"
    >
      Descargar imagen
    </button>
  );
}

// ============================================================================
// DESEMPATES
// ============================================================================
// Ranking de una carrera: más puntos; si empatan, quien mandó antes el prode
const byPointsThenTime = (a, b) => b.points - a.points || a.sentAt - b.sentAt;

const hasResults = (race) =>
  [race.results, race.sprintResults].some((r) => Object.values(r || {}).some((v) => v !== ''));

// General: a igual puntaje, más primeros puestos en las carreras; después más segundos, etc.
const compareFinishes = (a = [], b = []) => {
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i += 1) {
    const diff = (b[i] || 0) - (a[i] || 0);
    if (diff) return diff;
  }
  return 0;
};

// ============================================================================
// FOTOS DE PODIO (solo se usan en la imagen descargable)
// ============================================================================
const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

// Achica la foto para que entre en la base de datos (límite de 1 MB por documento)
const shrinkPhoto = async (file) => {
  const url = URL.createObjectURL(file);
  const img = await loadImage(url);
  URL.revokeObjectURL(url);
  if (!img) throw new Error('No se pudo leer la imagen');
  const scale = Math.min(1, 620 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', 0.85);
};

function Championship() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        let result = await fetchStandings(CHAMPIONSHIP_SEASON);
        // Antes de la primera carrera se muestra la temporada anterior
        if (!result.drivers.length) result = await fetchStandings(CHAMPIONSHIP_SEASON - 1);
        if (active) {
          setData(result);
          setError(false);
        }
      } catch (err) {
        console.warn('No se pudo cargar el campeonato:', err);
        if (active) setError(true);
      }
    };
    load();
    const timer = setInterval(load, 10 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  if (!data) {
    return (
      <p className="bg-[#141418] border border-zinc-800 rounded-xl p-4 text-sm text-zinc-300">
        {error ? 'No se pudo cargar el campeonato. Probá más tarde.' : 'Cargando campeonato...'}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-[#141418] border border-zinc-800 rounded-xl p-4">
        <h2 className="text-lg font-black text-white uppercase">Campeonato {data.season}</h2>
        <p className="text-xs text-zinc-400">
          Después de la fecha {data.round}
          {data.season !== CHAMPIONSHIP_SEASON &&
            ` • La temporada ${CHAMPIONSHIP_SEASON} todavía no tiene resultados`}
        </p>
      </div>
      <h3 className="text-sm font-black uppercase text-white">Mundial de Pilotos</h3>
      <F1Table
        columns={['Pos.', 'Piloto', 'Nacionalidad', 'Equipo', 'Pts.']}
        emptyText="Sin datos todavía."
        rows={data.drivers.map((d) => {
          const team = d.Constructors?.[d.Constructors.length - 1];
          const teamName = API_TEAMS[team?.constructorId] || team?.name || '-';
          return {
            key: d.Driver.driverId,
            cells: [
              d.positionText || d.position,
              <span className="flex items-center gap-2 whitespace-nowrap">
                <TeamDot team={teamName} />
                {d.Driver.givenName} {d.Driver.familyName}
              </span>,
              NATIONALITY_CODES[d.Driver.nationality] || d.Driver.nationality,
              <TeamCell team={teamName} />,
              d.points,
            ],
          };
        })}
      />

      <h3 className="text-sm font-black uppercase text-white">Mundial de Constructores</h3>
      <F1Table
        columns={['Pos.', 'Equipo', 'Pts.']}
        emptyText="Sin datos todavía."
        rows={data.teams.map((t) => ({
          key: t.Constructor.constructorId,
          cells: [
            t.positionText || t.position,
            <TeamCell team={API_TEAMS[t.Constructor.constructorId] || t.Constructor.name} />,
            t.points,
          ],
        }))}
      />
      <p className="text-[11px] text-zinc-300">Datos: Jolpica-F1</p>
    </div>
  );
}

function App() {
  const background = useBackground();
  const [podiumPhotos, setPodiumPhotos] = useState({});
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('standings');
  const [adminSubTab, setAdminSubTab] = useState('races');

  // Auth
  const [authMode, setAuthMode] = useState('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [registerProfile, setRegisterProfile] = useState({
    nickname: '',
    favoriteTeam: TEAMS_2027[0],
    favoriteDriver: DRIVERS_2027[0],
  });
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Firestore collections
  const [races, setRaces] = useState([]);
  const [picks, setPicks] = useState([]);
  const [usersMeta, setUsersMeta] = useState([]);
  const [preseasonPicks, setPreseasonPicks] = useState([]);
  const [preseasonTemplate, setPreseasonTemplate] = useState(DEFAULT_PRESEASON_TEMPLATE);
  const [preseasonConfig, setPreseasonConfig] = useState({ locked: false, finished: false });
  const [newPreseasonQuestion, setNewPreseasonQuestion] = useState({
    label: '',
    type: 'text',
    optionsText: '',
  });
  const [sprintExtraTemplate, setSprintExtraTemplate] = useState(DEFAULT_SPRINT_EXTRA_QUESTIONS);

  // Selección activa de carrera
  const [selectedRaceId, setSelectedRaceId] = useState('');
  const [selectedRankingRaceId, setSelectedRankingRaceId] = useState('');
  const [pickDraft, setPickDraft] = useState({});
  const [sprintDraft, setSprintDraft] = useState({});
  const [saveBanner, setSaveBanner] = useState('');

  // Pretemporada draft
  const [preseasonDraft, setPreseasonDraft] = useState({});
  const [preseasonSavedMsg, setPreseasonSavedMsg] = useState('');
  const [missingRaceIds, setMissingRaceIds] = useState({});
  const [missingSprintIds, setMissingSprintIds] = useState({});
  const [missingPreseasonIds, setMissingPreseasonIds] = useState({});
  const [submissionsRaceId, setSubmissionsRaceId] = useState('');
  const [selectedSubmissionKey, setSelectedSubmissionKey] = useState('');
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState(null);
  // Perfil draft
  const [profileForm, setProfileForm] = useState({
    nickname: '',
    favoriteTeam: TEAMS_2027[0],
    favoriteDriver: DRIVERS_2027[0],
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  // Admin: edición de preguntas, puntos y sesiones
  const [editingRaceId, setEditingRaceId] = useState('');
  const [editingSprintRaceId, setEditingSprintRaceId] = useState('');
  const [resultsDraft, setResultsDraft] = useState({});
  const [sprintResultsDraft, setSprintResultsDraft] = useState({});
  const [sprintRaceBonusDrafts, setSprintRaceBonusDrafts] = useState({});
  const [questionsDraft, setQuestionsDraft] = useState(DEFAULT_QUESTIONS);
  const [bonusDraft, setBonusDraft] = useState({
    label: '',
    points: 1,
    answerType: 'text',
    optionsText: '',
    isApprox: false,
  });
  const [sprintBonusDraft, setSprintBonusDraft] = useState({
    label: '',
    points: 1,
    answerType: 'text',
    optionsText: '',
    isApprox: false,
  });
  const [adminToast, setAdminToast] = useState('');
  const [expandedCalendarRaceId, setExpandedCalendarRaceId] = useState('');
  const [scheduleEditorRaceId, setScheduleEditorRaceId] = useState('');
  const [scheduleDraft, setScheduleDraft] = useState({
    name: '',
    circuit: '',
    date: '2027-03-14',
    weekendStart: '2027-03-12',
    weekendEnd: '2027-03-14',
    flag: '🏁',
    weekendLabel: '12 al 14 de marzo',
    hasSprint: false,
    sessions: applySessionTemplate(false),
  });

  const isAdmin = useMemo(
    () => Boolean(user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase())),
    [user]
  );

  useEffect(() => {
    if (!isAdmin) {
      setPodiumPhotos({});
      return undefined;
    }
    return onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'config'),
      (snap) => {
        const photos = {};
        snap.docs.forEach((d) => {
          if (d.id.startsWith('photo_')) photos[d.id.slice(6)] = d.data().photo;
        });
        setPodiumPhotos(photos);
      },
      (err) => console.warn('No se pudieron cargar las fotos:', err)
    );
  }, [isAdmin]);

  // Solo preguntas propias de Sprint (sin mezclar las de Plantilla Carrera)
  const sprintOnlyQuestions = useMemo(() => {
    const saved = sanitizeSprintQuestions(sprintExtraTemplate);
    return mergeWithDefaultQuestions(saved, DEFAULT_SPRINT_EXTRA_QUESTIONS).map((q) => {
      const prev = saved.find((item) => item.id === q.id);
      return prev ? { ...q, label: prev.label } : q;
    });
  }, [sprintExtraTemplate]);

  useEffect(() => {
    document.title = 'F1UM CABA';

    if (!document.getElementById('f1um-font')) {
      const font = document.createElement('link');
      font.id = 'f1um-font';
      font.rel = 'stylesheet';
      font.href = 'https://fonts.googleapis.com/css2?family=Titillium+Web:wght@400;600;700;900&display=swap';
      document.head.appendChild(font);
    }

    // La misma letra en toda la página, incluidos botones y campos
    if (!document.getElementById('f1um-font-style')) {
      const style = document.createElement('style');
      style.id = 'f1um-font-style';
      style.textContent =
        "html, body, body *:not(pre) { font-family: 'Titillium Web', system-ui, sans-serif !important; }";
      document.head.appendChild(style);
    }

    // Ícono de la pestaña: el mismo logo del encabezado
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement('link');
      icon.rel = 'icon';
      document.head.appendChild(icon);
    }
    icon.type = 'image/jpeg';
    icon.href = '/f1-logo.jpg';
  }, []);

  useEffect(() => {
    let unsubscribeAuth = () => {};
    let active = true;

    (async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch (err) {
        console.error('Error configurando persistencia auth:', err);
      }

      if (!active) return;
      unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setLoading(false);
      });
    })();

    return () => {
      active = false;
      unsubscribeAuth();
    };
  }, []);

  useEffect(() => {
    if (!user || user.isAnonymous) return;

    const racesRef = collection(db, 'artifacts', appId, 'public', 'data', 'races');
    const picksRef = collection(db, 'artifacts', appId, 'public', 'data', 'picks');
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const preseasonRef = collection(db, 'artifacts', appId, 'public', 'data', 'preseason');
    const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprint');
    const preseasonConfigRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'preseason');

    const unsubRaces = onSnapshot(
      racesRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((r) => r.id !== 'gp-01');
        list.sort((a, b) => (Number(a.round) || 99) - (Number(b.round) || 99));
        setRaces(list);
        if (list.length === 0) {
          setSelectedRaceId('');
          setSelectedRankingRaceId('');
          setEditingRaceId('');
        } else {
          setSelectedRaceId((prev) => (list.some((r) => r.id === prev) ? prev : list[0].id));
          setSelectedRankingRaceId((prev) =>
            list.some((r) => r.id === prev) ? prev : list[0].id
          );
          setEditingRaceId((prev) => (list.some((r) => r.id === prev) ? prev : list[0].id));
        }
      },
      (err) => {
        console.error('Error leyendo races:', err);
        setRaces([]);
      }
    );

    const unsubPicks = onSnapshot(
      picksRef,
      (snap) => setPicks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Error leyendo picks:', err)
    );

    const unsubUsers = onSnapshot(
      usersRef,
      (snap) => setUsersMeta(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Error leyendo users:', err)
    );

    const unsubPreseason = onSnapshot(
      preseasonRef,
      (snap) => setPreseasonPicks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Error leyendo preseason:', err)
    );

    const unsubPreseasonConfig = onSnapshot(
      preseasonConfigRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.questions) && data.questions.length) {
            setPreseasonTemplate(data.questions);
          }
          setPreseasonConfig({
            locked: Boolean(data.locked),
            finished: Boolean(data.finished),
          });
        }
      },
      (err) => console.error('Error leyendo preseason config:', err)
    );

    const unsubSprint = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data().questions)) {
          const filtered = snap
            .data()
            .questions.filter((q) => !DEFAULT_QUESTIONS.some((dq) => dq.id === q.id));
          setSprintExtraTemplate(
            filtered.length ? filtered : DEFAULT_SPRINT_EXTRA_QUESTIONS
          );
        }
      },
      (err) => console.error('Error leyendo sprint config:', err)
    );

    return () => {
      unsubRaces();
      unsubPicks();
      unsubUsers();
      unsubPreseason();
      unsubPreseasonConfig();
      unsubSprint();
    };
  }, [user]);

  useEffect(() => {
    if (!user || user.isAnonymous) return;
    const ref = doc(db, 'artifacts', appId, 'public', 'data', 'users', user.uid);
    setDoc(
      ref,
      {
        uid: user.uid,
        email: (user.email || '').toLowerCase(),
        role: ADMIN_EMAILS.includes((user.email || '').toLowerCase()) ? 'admin' : 'user',
        lastSeen: Date.now(),
      },
      { merge: true }
    ).catch((err) => console.error('Error sincronizando usuario:', err));
  }, [user]);

  const currentUserMeta = useMemo(
    () => usersMeta.find((u) => u.id === user?.uid) || null,
    [usersMeta, user]
  );

  useEffect(() => {
    if (!user || user.isAnonymous) return;
    setProfileForm({
      nickname: currentUserMeta?.nickname || user.email?.split('@')[0] || '',
      favoriteTeam: currentUserMeta?.favoriteTeam || TEAMS_2027[0],
      favoriteDriver: currentUserMeta?.favoriteDriver || DRIVERS_2027[0],
    });
  }, [currentUserMeta, user]);

  const selectedRace = useMemo(
    () => races.find((r) => r.id === selectedRaceId) || races[0] || null,
    [races, selectedRaceId]
  );

  const selectableProdeRaces = useMemo(
    () => races.filter((r) => Boolean(r.finished) || !r.locked),
    [races]
  );

  useEffect(() => {
    if (selectableProdeRaces.length === 0) {
      setSelectedRaceId('');
      return;
    }
    if (!selectableProdeRaces.some((r) => r.id === selectedRaceId)) {
      const openRace = selectableProdeRaces.find((r) => !r.finished && !r.locked);
      setSelectedRaceId((openRace || selectableProdeRaces[0]).id);
    }
  }, [selectableProdeRaces, selectedRaceId]);

  useEffect(() => {
    if (!selectedRace || !user) return;
    const existing = picks.find(
      (p) => p.raceId === selectedRace.id && p.userId === user.uid
    );
    setPickDraft(existing?.answers || {});
    setSprintDraft(existing?.sprintAnswers || {});
    setMissingRaceIds({});
    setMissingSprintIds({});
  }, [selectedRace, picks, user]);

  useEffect(() => {
    if (!user) return;
    const mine = preseasonPicks.find((p) => p.userId === user.uid);
    const baseDraft = {};
    preseasonTemplate.forEach((q) => {
      if (mine?.answers && mine.answers[q.id] !== undefined) {
        baseDraft[q.id] = mine.answers[q.id];
      } else if (mine && mine[q.id] !== undefined) {
        baseDraft[q.id] = mine[q.id];
      } else {
        baseDraft[q.id] = '';
      }
    });
    setPreseasonDraft(baseDraft);
  }, [preseasonPicks, preseasonTemplate, user]);

  useEffect(() => {
    const r = races.find((item) => item.id === editingRaceId) || races[0];
    if (!r) return;
    setResultsDraft(r.results || {});
    setQuestionsDraft(mergeWithDefaultQuestions(r.questions, DEFAULT_QUESTIONS));
  }, [editingRaceId, races]);

  useEffect(() => {
    const sprintRaces = races.filter((r) => Boolean(r.hasSprint));
    if (!sprintRaces.length) {
      setEditingSprintRaceId('');
      setSprintResultsDraft({});
      return;
    }
    const target =
      sprintRaces.find((r) => r.id === editingSprintRaceId) || sprintRaces[0];
    setEditingSprintRaceId(target.id);
    setSprintResultsDraft(target.sprintResults || {});
  }, [races, editingSprintRaceId]);

  useEffect(() => {
    if (!races.length) {
      setSubmissionsRaceId('');
      return;
    }
    setSubmissionsRaceId((prev) =>
      prev === 'preseason' || races.some((r) => r.id === prev) ? prev : races[0].id
    );
  }, [races]);

  useEffect(() => {
    setSelectedSubmissionKey('');
  }, [submissionsRaceId]);

  const handleSelectScheduleRace = (raceId) => {
    setScheduleEditorRaceId(raceId);
    const r = races.find((item) => item.id === raceId);
    if (r) {
      const hasSprint = Boolean(r.hasSprint);
      const existingSessions = Array.isArray(r.sessions) ? r.sessions : [];
      const fallbackStart = r.weekendStart || r.date || '2027-03-12';
      const fallbackEnd = r.weekendEnd || r.date || fallbackStart;
      setScheduleDraft({
        name: r.name || '',
        circuit: r.circuit || '',
        date: r.date || fallbackEnd,
        weekendStart: fallbackStart,
        weekendEnd: fallbackEnd,
        flag: normalizeCountryCode(r.flag) || r.flag || '🏁',
        weekendLabel: r.weekendLabel || buildWeekendLabel(fallbackStart, fallbackEnd),
        hasSprint,
        sessions: applySessionTemplate(hasSprint, existingSessions),
      });
    }
    const el = document.getElementById('admin-race-editor');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const standings = useMemo(() => {
    const map = new Map();
    const ensureEntry = (uid, fallbackEmail = '') => {
      if (!map.has(uid)) {
        const meta = usersMeta.find((u) => u.id === uid);
        map.set(uid, {
          userId: uid,
          nickname: meta?.nickname || fallbackEmail?.split('@')[0] || `Jugador ${uid.slice(0, 5)}`,
          favoriteTeam: meta?.favoriteTeam || '-',
          favoriteDriver: meta?.favoriteDriver || '-',
          points: 0,
          picksCount: 0,
        });
      }
      return map.get(uid);
    };

    // Todos los registrados aparecen, aunque todavía no tengan puntos
    usersMeta.forEach((u) => ensureEntry(u.id, u.email));

    const approxByRace = {};
    for (const p of picks) {
      const race = races.find((r) => r.id === p.raceId);
      if (!race) continue;
      approxByRace[race.id] =
        approxByRace[race.id] ||
        calculateApproxPoints(race, picks.filter((x) => x.raceId === race.id), sprintOnlyQuestions);
      const entry = ensureEntry(p.userId, p.email);
      entry.points +=
        calculateRaceScore(race, p.answers, p.sprintAnswers, sprintOnlyQuestions) +
        (approxByRace[race.id][p.id] || 0);
      entry.picksCount += 1;
    }

    // Pretemporada: suma cuando el admin carga la respuesta correcta
    for (const p of preseasonPicks) {
      preseasonTemplate.forEach((q) => {
        if (!q.result || normalizeAnswer(p.answers?.[q.id]) !== normalizeAnswer(q.result)) return;
        ensureEntry(p.userId, p.email).points += Number(q.points ?? 1);
      });
    }

    // Puesto de cada jugador en las carreras que ya tienen resultados
    const finishes = {};
    races.filter(hasResults).forEach((race) => {
      const racePicks = picks.filter((p) => p.raceId === race.id);
      const approx = calculateApproxPoints(race, racePicks, sprintOnlyQuestions);
      racePicks
        .map((p) => ({
          userId: p.userId,
          sentAt: Number(p.sentAt || p.updatedAt || 0),
          points:
            calculateRaceScore(race, p.answers, p.sprintAnswers, sprintOnlyQuestions) +
            (approx[p.id] || 0),
        }))
        .sort(byPointsThenTime)
        .forEach((entry, position) => {
          finishes[entry.userId] = finishes[entry.userId] || [];
          finishes[entry.userId][position] = (finishes[entry.userId][position] || 0) + 1;
        });
    });

    return Array.from(map.values()).sort(
      (a, b) =>
        b.points - a.points ||
        compareFinishes(finishes[a.userId], finishes[b.userId]) ||
        a.nickname.localeCompare(b.nickname, 'es')
    );
  }, [picks, races, usersMeta, sprintOnlyQuestions, preseasonPicks, preseasonTemplate]);

  const raceStandings = useMemo(() => {
    const race = races.find((r) => r.id === selectedRankingRaceId) || races[0] || null;
    if (!race) return [];
    const racePicks = picks.filter((p) => p.raceId === race.id);
    const approx = calculateApproxPoints(race, racePicks, sprintOnlyQuestions);
    const list = racePicks.map((p) => {
      const meta = usersMeta.find((u) => u.id === p.userId);
      return {
        userId: p.userId,
        nickname: meta?.nickname || p.email?.split('@')[0] || `Jugador ${p.userId.slice(0, 5)}`,
        favoriteTeam: meta?.favoriteTeam || '-',
        favoriteDriver: meta?.favoriteDriver || '-',
        sentAt: Number(p.sentAt || p.updatedAt || 0),
        points:
          calculateRaceScore(race, p.answers, p.sprintAnswers, sprintOnlyQuestions) +
          (approx[p.id] || 0),
      };
    });
    return list.sort(byPointsThenTime);
  }, [picks, races, usersMeta, selectedRankingRaceId, sprintOnlyQuestions]);

  const activeRankingRace = useMemo(
    () => races.find((r) => r.id === selectedRankingRaceId) || races[0] || null,
    [races, selectedRankingRaceId]
  );

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const cleanEmail = emailInput.trim().toLowerCase();
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, cleanEmail, passwordInput);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, passwordInput);
        const uid = cred.user.uid;
        const nickname =
          (registerProfile.nickname || '').trim() || cleanEmail.split('@')[0] || 'Jugador';
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'users', uid),
          {
            uid,
            email: cleanEmail,
            nickname,
            favoriteTeam: registerProfile.favoriteTeam || TEAMS_2027[0],
            favoriteDriver: registerProfile.favoriteDriver || DRIVERS_2027[0],
            role: ADMIN_EMAILS.includes(cleanEmail) ? 'admin' : 'user',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
          { merge: true }
        );
      }
    } catch (err) {
      console.error('Error de autenticación:', err);
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setAuthError('Correo o contraseña incorrectos.');
      } else if (code === 'auth/email-already-in-use') {
        setAuthError('Ese correo ya está registrado.');
      } else if (code === 'auth/weak-password') {
        setAuthError('La contraseña debe tener al menos 6 caracteres.');
      } else {
        setAuthError('No se pudo completar la autenticación.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDeletePickSubmission = async (target) => {
    if (!target) return;
    try {
      if (target.kind === 'preseason') {
        const docId = target.docId || target.userId;
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'preseason', docId));
        if (target.userId === user?.uid) {
          setPreseasonDraft({});
          setPreseasonSavedMsg('Tu prode de pretemporada fue eliminado.');
        }
      } else {
        const docId = target.docId || `${target.userId}_${target.raceId}`;
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'picks', docId));
        if (target.userId === user?.uid && target.raceId === selectedRace?.id) {
          setPickDraft({});
          setSprintDraft({});
          setSaveBanner('Tu prode de esta carrera fue eliminado.');
        }
      }
      if (selectedSubmissionKey === target.key) {
        setSelectedSubmissionKey('');
      }
      notifyAdmin(`Prode de ${target.nickname || 'jugador'} eliminado.`);
    } catch (err) {
      console.error('Error eliminando prode:', err);
      notifyAdmin('Error al eliminar el prode.');
    } finally {
      setDeleteConfirmTarget(null);
    }
  };

  const handleLogout = async () => {
    try {
      nextBackground();
      await signOut(auth);
      setActiveTab('standings');
    } catch (err) {
      console.error('Error cerrando sesión:', err);
    }
  };

  const handleSavePick = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous || !selectedRace) return;
    if (selectedRace.finished) {
      setSaveBanner('Esta carrera está terminada: solo podés revisar tus respuestas.');
      return;
    }
    if (selectedRace.locked) {
      setSaveBanner('Esta carrera está bloqueada por administración.');
      return;
    }

    const raceQuestions = mergeWithDefaultQuestions(selectedRace.questions, DEFAULT_QUESTIONS);
    const missingRace = {};
    raceQuestions.forEach((q) => {
      const val = pickDraft?.[q.id];
      if (val === undefined || val === null || String(val).trim() === '') {
        missingRace[q.id] = true;
      }
    });

    const missingSprint = {};
    if (selectedRace.hasSprint) {
      buildSprintQuestions(sprintOnlyQuestions, selectedRace).forEach((sq) => {
        const val = sprintDraft?.[sq.id];
        if (val === undefined || val === null || String(val).trim() === '') {
          missingSprint[sq.id] = true;
        }
      });
    }

    if (Object.keys(missingRace).length > 0 || Object.keys(missingSprint).length > 0) {
      setMissingRaceIds(missingRace);
      setMissingSprintIds(missingSprint);
      setSaveBanner('Te faltan preguntas obligatorias por responder (marcadas en rojo).');
      return;
    }

    setMissingRaceIds({});
    setMissingSprintIds({});

    try {
      const pickId = `${user.uid}_${selectedRace.id}`;
      const existingPick = picks.find(
        (p) => p.raceId === selectedRace.id && p.userId === user.uid
      );
      const now = Date.now();
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'picks', pickId),
        {
          id: pickId,
          raceId: selectedRace.id,
          userId: user.uid,
          email: (user.email || '').toLowerCase(),
          answers: pickDraft,
          sprintAnswers: sprintDraft,
          sentAt:
            existingPick?.sentAt &&
            sameAnswers(existingPick.answers, pickDraft) &&
            sameAnswers(existingPick.sprintAnswers, sprintDraft)
              ? existingPick.sentAt
              : now,
          updatedAt: now,
          submissionsCount: (Number(existingPick?.submissionsCount) || 0) + 1,
        }
      );
      setSaveBanner('¡Prode guardado en F1UM CABA! Se actualizó tu horario de envío.');
      setTimeout(() => setSaveBanner(''), 3500);
    } catch (err) {
      console.error('Error guardando prode:', err);
      setSaveBanner('Error al guardar el prode.');
    }
  };

  const handleSavePreseason = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous) return;
    if (preseasonConfig.locked || preseasonConfig.finished) {
      setPreseasonSavedMsg('La pretemporada está bloqueada o terminada.');
      return;
    }

    const missingPre = {};
    preseasonTemplate.forEach((q) => {
      const val = preseasonDraft?.[q.id];
      if (val === undefined || val === null || String(val).trim() === '') {
        missingPre[q.id] = true;
      }
    });

    if (Object.keys(missingPre).length > 0) {
      setMissingPreseasonIds(missingPre);
      setPreseasonSavedMsg('Te faltan preguntas obligatorias por responder (marcadas en rojo).');
      return;
    }

    setMissingPreseasonIds({});

    try {
      const existingPre = preseasonPicks.find((p) => p.userId === user.uid);
      const now = Date.now();
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'preseason', user.uid),
        {
          userId: user.uid,
          email: (user.email || '').toLowerCase(),
          answers: preseasonDraft,
          championDriver: preseasonDraft.championDriver || '',
          championTeam: preseasonDraft.championTeam || '',
          biggestSurprise: preseasonDraft.biggestSurprise || '',
          sentAt:
            existingPre?.sentAt && sameAnswers(existingPre.answers, preseasonDraft)
              ? existingPre.sentAt
              : now,
          updatedAt: now,
          submissionsCount: (Number(existingPre?.submissionsCount) || 0) + 1,
        }
      );
      setPreseasonSavedMsg('Prode de pretemporada guardado (horario actualizado).');
      setTimeout(() => setPreseasonSavedMsg(''), 3500);
    } catch (err) {
      console.error('Error guardando pretemporada:', err);
    }
  };

  const handleAddPreseasonQuestion = () => {
    const cleanLabel = (newPreseasonQuestion.label || '').trim();
    if (!cleanLabel) {
      notifyAdmin('Escribí la pregunta de pretemporada.');
      return;
    }
    const customOptions = (newPreseasonQuestion.optionsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const id = `pre_${Date.now()}`;
    const type =
      newPreseasonQuestion.type === 'choice' && !customOptions.length
        ? 'text'
        : newPreseasonQuestion.type;
    const options =
      type === 'driver'
        ? DRIVERS_2027
        : type === 'team'
        ? TEAMS_2027
        : type === 'choice'
        ? customOptions
        : [];
    setPreseasonTemplate((prev) => [...prev, { id, label: cleanLabel, type, options }]);
    setNewPreseasonQuestion({ label: '', type: 'text', optionsText: '' });
    notifyAdmin('Pregunta agregada. Tocá "Guardar Plantilla Pretemporada".');
  };

  const handleRemovePreseasonQuestion = (qId) => {
    setPreseasonTemplate((prev) => prev.filter((q) => q.id !== qId));
  };

  const handleSavePreseasonTemplate = async () => {
    if (!isAdmin) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'preseason'),
        {
          questions: preseasonTemplate,
          locked: Boolean(preseasonConfig.locked),
          finished: Boolean(preseasonConfig.finished),
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      notifyAdmin('Plantilla de Pretemporada guardada.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error guardando Plantilla de Pretemporada.');
    }
  };

  const handleTogglePreseasonLock = async () => {
    if (!isAdmin) return;
    const nextLocked = !preseasonConfig.locked;
    const nextConfig = {
      locked: nextLocked,
      finished: false,
    };
    setPreseasonConfig(nextConfig);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'preseason'),
        { ...nextConfig, updatedAt: Date.now() },
        { merge: true }
      );
      notifyAdmin(
        nextLocked
          ? 'Pretemporada bloqueada (oculta en Mis Prodes).'
          : 'Pretemporada desbloqueada.'
      );
    } catch (err) {
      console.error(err);
      notifyAdmin('Error actualizando bloqueo de pretemporada.');
    }
  };

  const handleTogglePreseasonFinished = async () => {
    if (!isAdmin) return;
    const nextFinished = !preseasonConfig.finished;
    const nextConfig = {
      finished: nextFinished,
      locked: nextFinished ? false : preseasonConfig.locked,
    };
    setPreseasonConfig(nextConfig);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'preseason'),
        { ...nextConfig, updatedAt: Date.now() },
        { merge: true }
      );
      notifyAdmin(
        nextFinished
          ? 'Pretemporada marcada como Terminada.'
          : 'Pretemporada reabierta.'
      );
    } catch (err) {
      console.error(err);
      notifyAdmin('Error actualizando estado de pretemporada.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'users', user.uid),
        {
          uid: user.uid,
          email: (user.email || '').toLowerCase(),
          nickname: profileForm.nickname.trim() || user.email?.split('@')[0] || 'Jugador',
          favoriteTeam: profileForm.favoriteTeam,
          favoriteDriver: profileForm.favoriteDriver,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      setProfileSavedMsg('Perfil actualizado.');
      setTimeout(() => setProfileSavedMsg(''), 3000);
    } catch (err) {
      console.error('Error guardando perfil:', err);
    }
  };

  const handlePodiumPhoto = async (uid, file) => {
    if (!isAdmin) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'config', `photo_${uid}`);
      if (file) {
        const photo = await shrinkPhoto(file);
        if (photo.length > 900000) throw new Error('La imagen es demasiado pesada');
        await setDoc(ref, { photo, updatedAt: Date.now() });
        notifyAdmin('Foto de podio guardada.');
      } else {
        await deleteDoc(ref);
        notifyAdmin('Foto de podio quitada.');
      }
    } catch (err) {
      console.error(err);
      window.alert(`No se pudo guardar la foto: ${err.message}`);
    }
  };

  const notifyAdmin = (msg) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(''), 3500);
  };

  const handleCreateRace = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!isAdmin) return;
    const cleanName = (scheduleDraft.name || '').trim();
    if (!cleanName) {
      notifyAdmin('Ingresá el nombre del GP antes de crearlo.');
      return;
    }
    const id = `gp-${Date.now()}`;
    const maxRound = races.reduce((max, r) => Math.max(max, Number(r.round) || 0), 0);
    const nextRound = Math.max(maxRound + 1, races.length + 1, 1);
    const computedLabel =
      buildWeekendLabel(scheduleDraft.weekendStart, scheduleDraft.weekendEnd) ||
      (scheduleDraft.weekendLabel || '').trim() ||
      scheduleDraft.date ||
      '';
    const hasSprint = Boolean(scheduleDraft.hasSprint);

    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), {
        id,
        round: nextRound,
        name: cleanName,
        circuit: (scheduleDraft.circuit || '').trim() || 'Circuito Oficial',
        date: scheduleDraft.date || scheduleDraft.weekendEnd || '',
        weekendStart: scheduleDraft.weekendStart || '',
        weekendEnd: scheduleDraft.weekendEnd || '',
        flag: scheduleDraft.flag || '🏁',
        weekendLabel: computedLabel,
        hasSprint,
        locked: false,
        finished: false,
        sessions: applySessionTemplate(hasSprint, scheduleDraft.sessions || []),
        questions: DEFAULT_QUESTIONS,
        results: {},
        sprintResults: {},
      });
      setScheduleEditorRaceId(id);
      setSelectedRaceId(id);
      setSelectedRankingRaceId(id);
      setEditingRaceId(id);
      notifyAdmin(`GP "${cleanName}" creado y guardado.`);
    } catch (err) {
      console.error('Error creando carrera:', err);
      notifyAdmin('Error creando carrera en Firestore.');
    }
  };

  const handleToggleLock = async (race) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        locked: !race.locked,
        finished: false,
      });
      notifyAdmin(`${race.name} ${!race.locked ? 'bloqueada' : 'desbloqueada'}.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFinished = async (race) => {
    if (!isAdmin) return;
    const nextFinished = !race.finished;
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        finished: nextFinished,
        locked: nextFinished ? true : race.locked,
      });
      notifyAdmin(
        `${race.name} marcada como ${nextFinished ? 'Terminado' : 'Abierta'}.`
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRace = async (raceId) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId));
      notifyAdmin('Carrera eliminada.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error eliminando carrera.');
    }
  };

  const handleSaveRaceConfigAndResults = async () => {
    if (!isAdmin || !editingRaceId) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'races', editingRaceId),
        {
          questions: questionsDraft,
          results: resultsDraft,
        },
        { merge: true }
      );
      notifyAdmin('Preguntas, puntajes y resultados guardados.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error guardando resultados.');
    }
  };

  const handleAddBonusQuestion = () => {
    const cleanLabel = (bonusDraft.label || '').trim();
    if (!cleanLabel) {
      notifyAdmin('Escribí el texto de la pregunta bonus.');
      return;
    }
    const answerType = bonusDraft.answerType || 'text';
    const customOptions = (bonusDraft.optionsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    let type = 'choice';
    let options = customOptions;
    const isApprox = Boolean(bonusDraft.isApprox) || answerType === 'numbers_1_22';
    if (answerType === 'drivers') {
      type = isApprox ? 'approx' : 'driver';
      options = DRIVERS_2027;
    } else if (answerType === 'teams') {
      type = isApprox ? 'approx' : 'team';
      options = TEAMS_2027;
    } else if (answerType === 'numbers_1_22') {
      type = 'approx';
      options = NUMBERS_1_TO_22;
    } else if (answerType === 'text') {
      type = isApprox ? 'approx_text' : customOptions.length ? 'choice' : 'approx_text';
      options = customOptions;
    }

    const newQ = {
      id: `bonus_${Date.now()}`,
      label: cleanLabel,
      type,
      points: Number(bonusDraft.points) || 1,
      options,
      isBonus: true,
      isApprox,
    };
    setQuestionsDraft((prev) => [...prev, newQ]);
    setBonusDraft({ label: '', points: 1, answerType: 'text', optionsText: '', isApprox: false });
    notifyAdmin('Pregunta bonus agregada. Tocá "Guardar Resultados y Puntajes" para confirmar.');
  };

  const handleRemoveBonusQuestion = (qId) => {
    setQuestionsDraft((prev) => prev.filter((q) => q.id !== qId));
  };

  const buildSprintBonus = (draft, id) => {
    const answerType = draft.answerType || 'text';
    const customOptions = (draft.optionsText || '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);
    const isApprox = Boolean(draft.isApprox) || answerType === 'numbers_1_22';

    let type = isApprox || !customOptions.length ? 'approx_text' : 'choice';
    let options = customOptions;
    if (answerType === 'drivers') {
      type = isApprox ? 'approx' : 'driver';
      options = DRIVERS_2027;
    } else if (answerType === 'teams') {
      type = isApprox ? 'approx' : 'team';
      options = TEAMS_2027;
    } else if (answerType === 'numbers_1_22') {
      type = 'approx';
      options = NUMBERS_1_TO_22;
    }

    return {
      id,
      label: (draft.label || '').trim(),
      type,
      points: Number(draft.points) || 1,
      options,
      isBonus: true,
      isApprox,
    };
  };

  const handleAddSprintBonusQuestion = () => {
    const cleanLabel = (sprintBonusDraft.label || '').trim();
    if (!cleanLabel) {
      notifyAdmin('Escribí el texto de la pregunta bonus de la Sprint.');
      return;
    }
    const answerType = sprintBonusDraft.answerType || 'text';
    const customOptions = (sprintBonusDraft.optionsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    let type = 'choice';
    let options = customOptions;
    const isApprox = Boolean(sprintBonusDraft.isApprox) || answerType === 'numbers_1_22';
    if (answerType === 'drivers') {
      type = isApprox ? 'approx' : 'driver';
      options = DRIVERS_2027;
    } else if (answerType === 'teams') {
      type = isApprox ? 'approx' : 'team';
      options = TEAMS_2027;
    } else if (answerType === 'numbers_1_22') {
      type = 'approx';
      options = NUMBERS_1_TO_22;
    } else if (answerType === 'text') {
      type = isApprox ? 'approx_text' : customOptions.length ? 'choice' : 'approx_text';
      options = customOptions;
    }

    const newQ = {
      id: `sprint_bonus_${Date.now()}`,
      label: cleanLabel,
      type,
      points: Number(sprintBonusDraft.points) || 1,
      options,
      isBonus: true,
      isApprox,
    };
    setSprintExtraTemplate((prev) => [...prev, newQ]);
    setSprintBonusDraft({
      label: '',
      points: 1,
      answerType: 'text',
      optionsText: '',
      isApprox: false,
    });
    notifyAdmin('Bonus de Sprint agregado. Tocá "Guardar Plantilla Sprint" para confirmar.');
  };

  const handleRemoveSprintBonusQuestion = (qId) => {
    setSprintExtraTemplate((prev) => prev.filter((q) => q.id !== qId));
  };

  const handleAddSprintRaceBonusQuestion = (raceId) => {
    if (!raceId) return;
    const draft = sprintRaceBonusDrafts[raceId] || {
      label: '',
      points: 1,
      answerType: 'text',
      optionsText: '',
    };
    const cleanLabel = (draft.label || '').trim();
    if (!cleanLabel) {
      notifyAdmin('Escribí el texto de la pregunta bonus para ese GP Sprint.');
      return;
    }
    const answerType = draft.answerType || 'text';
    const customOptions = (draft.optionsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    let type = 'choice';
    let options = customOptions;
    const isApprox = Boolean(draft.isApprox) || answerType === 'numbers_1_22';
    if (answerType === 'drivers') {
      type = isApprox ? 'approx' : 'driver';
      options = DRIVERS_2027;
    } else if (answerType === 'teams') {
      type = isApprox ? 'approx' : 'team';
      options = TEAMS_2027;
    } else if (answerType === 'numbers_1_22') {
      type = 'approx';
      options = NUMBERS_1_TO_22;
    } else if (answerType === 'text') {
      type = isApprox ? 'approx_text' : customOptions.length ? 'choice' : 'approx_text';
      options = customOptions;
    }

    const newQ = {
      id: `sprint_gp_bonus_${raceId}_${Date.now()}`,
      label: cleanLabel,
      type,
      points: Number(draft.points) || 1,
      options,
      isBonus: true,
      isApprox,
    };

    const targetRace = races.find((r) => r.id === raceId);
    const nextQuestions = [...(targetRace?.sprintQuestions || []), newQ];

    setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId),
      {
        sprintQuestions: nextQuestions,
        ...(raceId === editingSprintRaceId ? { sprintResults: sprintResultsDraft } : {}),
      },
      { merge: true }
    )
      .then(() => {
        setSprintRaceBonusDrafts((prev) => ({
          ...prev,
          [raceId]: {
            label: '',
            points: 1,
            answerType: 'text',
            optionsText: '',
            isApprox: false,
          },
        }));
        notifyAdmin('Bonus agregado al GP Sprint seleccionado.');
      })
      .catch((err) => {
        console.error(err);
        notifyAdmin('Error agregando bonus al GP Sprint.');
      });
  };

  const handleRemoveSprintRaceBonusQuestion = async (raceId, qId) => {
    if (!isAdmin || !raceId) return;
    const targetRace = races.find((r) => r.id === raceId);
    const nextQuestions = (targetRace?.sprintQuestions || []).filter((q) => q.id !== qId);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId),
        {
          sprintQuestions: nextQuestions,
          ...(raceId === editingSprintRaceId ? { sprintResults: sprintResultsDraft } : {}),
        },
        { merge: true }
      );
      notifyAdmin('Bonus eliminado de ese GP Sprint.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error eliminando bonus del GP Sprint.');
    }
  };

  const handleSaveSprintRaceResults = async () => {
    if (!isAdmin || !editingSprintRaceId) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'races', editingSprintRaceId),
        { sprintResults: sprintResultsDraft },
        { merge: true }
      );
      notifyAdmin('Resultados de la Carrera Sprint guardados.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error guardando resultados de Sprint.');
    }
  };

  const handleSaveSprintTemplate = async () => {
    if (!isAdmin) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprint'),
        { questions: sprintExtraTemplate, updatedAt: Date.now() },
        { merge: true }
      );
      notifyAdmin('Plantilla Sprint guardada correctamente.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error guardando Plantilla Sprint.');
    }
  };

  const handleSyncQuestionsToAllRaces = async () => {
    if (!isAdmin) return;
    if (races.length === 0) {
      notifyAdmin('No hay GPs creados para actualizar.');
      return;
    }
    try {
      const batch = writeBatch(db);
      races.forEach((r) => {
        const merged = mergeWithDefaultQuestions(r.questions, DEFAULT_QUESTIONS);
        const cleanedResults = Object.fromEntries(
          Object.entries(r.results || {}).filter(
            ([k]) => !['safety_car', 'fixed-safety-car'].includes(k)
          )
        );
        batch.set(
          doc(db, 'artifacts', appId, 'public', 'data', 'races', r.id),
          { questions: merged, results: cleanedResults },
          { merge: true }
        );
      });
      await batch.commit();
      notifyAdmin(`Preguntas fijas aplicadas y Safety Car quitado en los ${races.length} GPs.`);
    } catch (err) {
      console.error(err);
      notifyAdmin('Error sincronizando preguntas fijas.');
    }
  };

  const handleSaveRaceSchedule = async () => {
    if (!isAdmin || !scheduleEditorRaceId) return;
    const cleanName = (scheduleDraft.name || '').trim();
    if (!cleanName) {
      notifyAdmin('Ingresá el nombre del GP.');
      return;
    }
    const computedLabel =
      buildWeekendLabel(scheduleDraft.weekendStart, scheduleDraft.weekendEnd) ||
      (scheduleDraft.weekendLabel || '').trim() ||
      scheduleDraft.date ||
      '';
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'races', scheduleEditorRaceId),
        {
          name: cleanName,
          circuit: (scheduleDraft.circuit || '').trim() || 'Circuito Oficial',
          date: scheduleDraft.date || scheduleDraft.weekendEnd || '',
          weekendStart: scheduleDraft.weekendStart || '',
          weekendEnd: scheduleDraft.weekendEnd || '',
          flag: scheduleDraft.flag || '🏁',
          weekendLabel: computedLabel,
          hasSprint: Boolean(scheduleDraft.hasSprint),
          sessions: scheduleDraft.sessions || [],
        },
        { merge: true }
      );
      notifyAdmin('Datos del GP, sesiones, horarios y formato Sprint guardados.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error guardando sesiones del GP.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0d] text-white flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-[#E10600] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold tracking-wide text-zinc-300">
            Cargando F1UM CABA...
          </p>
        </div>
      </div>
    );
  }

  if (!user || user.isAnonymous) {
    return (
      <div
        className="min-h-screen text-zinc-100 flex items-center justify-center p-4"
        style={background(0.55)}
      >
        <div className="w-full max-w-md bg-[#141418] border border-zinc-800 border-t-4 border-t-[#E10600] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <F1BrandLogo />
            <div>
              <h1 className="text-lg font-black uppercase text-white leading-tight">
                F1UM CABA
              </h1>
              <p className="text-xs text-zinc-400">
                Iniciá sesión o registrate para acceder al prode
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold ${
                authMode === 'login' ? 'bg-[#E10600] text-white' : 'bg-[#0b0b0d] text-zinc-400'
              }`}
            >
              Ingresar
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold ${
                authMode === 'register' ? 'bg-[#E10600] text-white' : 'bg-[#0b0b0d] text-zinc-400'
              }`}
            >
              Registrarse
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Correo electrónico</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 pr-10 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authMode === 'register' && (
              <div className="space-y-3 pt-2 border-t border-zinc-800">
                <p className="text-[11px] font-bold uppercase tracking-wide text-zinc-300">
                  Completá tu perfil de F1UM CABA
                </p>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Apodo</label>
                  <input
                    type="text"
                    required
                    value={registerProfile.nickname}
                    onChange={(e) =>
                      setRegisterProfile({ ...registerProfile, nickname: e.target.value })
                    }
                    placeholder="Ej: ColapintoFan"
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Equipo favorito</label>
                  <select
                    value={registerProfile.favoriteTeam}
                    onChange={(e) =>
                      setRegisterProfile({ ...registerProfile, favoriteTeam: e.target.value })
                    }
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    {TEAMS_2027.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Piloto favorito</label>
                  <select
                    value={registerProfile.favoriteDriver}
                    onChange={(e) =>
                      setRegisterProfile({ ...registerProfile, favoriteDriver: e.target.value })
                    }
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    {DRIVERS_2027.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {authError && (
              <div className="text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold disabled:opacity-50"
            >
              {authBusy
                ? 'Procesando...'
                : authMode === 'login'
                ? 'Entrar a F1UM CABA'
                : 'Registrarme'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-zinc-100 flex flex-col"
      style={background(0.45)}
    >
      <header className="sticky top-0 z-30 bg-[#0b0b0d]/95 backdrop-blur border-b-2 border-[#E10600]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <F1BrandLogo />
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-wide text-white uppercase leading-tight">
                F1UM CABA
              </h1>
              <p className="text-[11px] text-zinc-400">
                Temporada 2027
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveTab('prode')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'prode'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Flag className="w-4 h-4" />
              Mis Prodes
            </button>

            <button
              onClick={() => setActiveTab('standings')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'standings'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Trophy className="w-4 h-4" />
              Posiciones
            </button>

            <button
              onClick={() => setActiveTab('championship')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'championship'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Flag className="w-4 h-4" />
              Campeonato
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'calendar'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Calendario
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'profile'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Users className="w-4 h-4" />
              Perfil
            </button>

            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 border transition ${
                  activeTab === 'admin'
                    ? 'bg-amber-500 text-zinc-950 border-amber-400'
                    : 'bg-[#141418] text-amber-300 border-amber-500/40 hover:bg-zinc-900'
                }`}
              >
                <Settings className="w-4 h-4" />
                Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline text-xs text-zinc-300 bg-[#141418] border border-zinc-800 px-2.5 py-1.5 rounded-lg">
              {currentUserMeta?.nickname || user.email}
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-[#141418] hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        {activeTab === 'prode' && (
          <div className="space-y-6">
            <div className="bg-[#141418] border border-zinc-800 border-l-4 border-l-[#E10600] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black uppercase text-white">Cargar Prode</h2>
                <p className="text-xs text-zinc-400">
                  Carreras abiertas para cargar y carreras terminadas para revisar tus respuestas.
                </p>
              </div>
              <select
                value={selectedRaceId}
                onChange={(e) => setSelectedRaceId(e.target.value)}
                disabled={selectableProdeRaces.length === 0}
                className="bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white min-w-[240px] disabled:opacity-50"
              >
                {selectableProdeRaces.length === 0 ? (
                  <option value="">No hay carreras disponibles</option>
                ) : (
                  selectableProdeRaces.map((r) => (
                    <option key={r.id} value={r.id}>
                      R{r.round} • {r.name} {r.finished ? '(Terminado)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            {selectableProdeRaces.length === 0 && (
              <div className="bg-[#141418] border border-zinc-800 rounded-xl p-8 text-center text-sm text-zinc-400">
                No hay carreras abiertas ni terminadas para mostrar en este momento.
              </div>
            )}

            {selectedRace && (Boolean(selectedRace.finished) || !selectedRace.locked) && (
              <form
                onSubmit={handleSavePick}
                className="bg-[#141418] border border-zinc-800 rounded-xl p-5 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                  <div>
                    <h3 className="text-base font-black text-white uppercase">
                      {selectedRace.name}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {selectedRace.circuit} • {selectedRace.date}
                    </p>
                  </div>
                  {selectedRace.finished ? (
                    <span className="text-xs font-black px-3 py-1 rounded bg-white text-zinc-950 border border-zinc-200 uppercase tracking-wide">
                      Terminado
                    </span>
                  ) : selectedRace.locked ? (
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-red-950 border border-red-700 text-red-300">
                      Bloqueada
                    </span>
                  ) : (
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-950 border border-emerald-700 text-emerald-300">
                      Abierta
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                  {mergeWithDefaultQuestions(selectedRace.questions, DEFAULT_QUESTIONS).map((q) => {
                    const isApprox = isApproxQuestion(q);
                    const isReadOnly = Boolean(selectedRace.locked || selectedRace.finished);
                    const isMissing = Boolean(missingRaceIds[q.id]);
                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl p-4 bg-[#0b0b0d] flex flex-col justify-between gap-3 h-full ${
                          isMissing
                            ? 'border-2 border-red-500 bg-red-950/20'
                            : isApprox
                            ? 'border-2 border-amber-400'
                            : 'border border-zinc-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 min-h-[44px]">
                          <label className="text-xs font-bold text-white flex flex-wrap items-center gap-1.5 leading-snug">
                            <span>{q.label}</span>
                            {isMissing && (
                              <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase">
                                Te faltó esta
                              </span>
                            )}
                            {isApprox && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
                                Aproximación
                              </span>
                            )}
                            {q.isBonus && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold uppercase">
                                Bonus
                              </span>
                            )}
                          </label>
                          <span className="text-[11px] font-bold text-[#E10600] whitespace-nowrap shrink-0">
                            +{q.points} pts
                          </span>
                        </div>

                        {isFreeText(q) ? (
                          <input
                            type={q.type === 'approx' ? 'number' : 'text'}
                            min="0"
                            required
                            disabled={isReadOnly}
                            value={pickDraft[q.id] ?? ''}
                            onChange={(e) => {
                              setPickDraft({ ...pickDraft, [q.id]: e.target.value });
                              if (missingRaceIds[q.id]) {
                                setMissingRaceIds((prev) => ({ ...prev, [q.id]: false }));
                              }
                            }}
                            placeholder={q.type === 'approx' ? 'Ej: 3' : 'Escribí tu respuesta...'}
                            className={`w-full bg-[#141418] border rounded-lg px-3 py-2 text-sm text-white disabled:opacity-70 ${
                              isMissing ? 'border-red-500' : 'border-zinc-700'
                            }`}
                          />
                        ) : (
                          <select
                            required
                            disabled={isReadOnly}
                            value={pickDraft[q.id] ?? ''}
                            onChange={(e) => {
                              setPickDraft({ ...pickDraft, [q.id]: e.target.value });
                              if (missingRaceIds[q.id]) {
                                setMissingRaceIds((prev) => ({ ...prev, [q.id]: false }));
                              }
                            }}
                            className={`w-full bg-[#141418] border rounded-lg px-3 py-2 text-sm text-white disabled:opacity-70 ${
                              isMissing ? 'border-red-500' : 'border-zinc-700'
                            }`}
                          >
                            <option value="">Seleccionar...</option>
                            {(q.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>

                {selectedRace.hasSprint && (
                  <div className="border-t border-zinc-800 pt-4 space-y-3">
                    <div className="flex items-center gap-2 text-sky-300 font-bold text-sm">
                      <span className="px-2 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                        Sprint
                      </span>
                      <span>Preguntas de la Carrera Sprint</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                      {buildSprintQuestions(sprintOnlyQuestions, selectedRace).map((sq) => {
                        const isApprox = isApproxQuestion(sq);
                        const isReadOnly = Boolean(selectedRace.locked || selectedRace.finished);
                        const isMissing = Boolean(missingSprintIds[sq.id]);
                        return (
                          <div
                            key={sq.id}
                            className={`bg-[#0b0b0d] rounded-xl p-4 flex flex-col justify-between gap-3 h-full ${
                              isMissing
                                ? 'border-2 border-red-500 bg-red-950/20'
                                : isApprox
                                ? 'border-2 border-amber-400'
                                : 'border border-sky-500/40'
                            }`}
                          >
                            <label className="flex items-start justify-between gap-2 min-h-[44px] text-xs font-semibold text-zinc-200 leading-snug">
                              <span className="flex flex-wrap items-center gap-1.5">
                                <span>{sq.label}</span>
                                {isMissing && (
                                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase">
                                    Te faltó esta
                                  </span>
                                )}
                                <span className="px-1.5 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                                  Sprint
                                </span>
                                {isApprox && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
                                    Aproximación
                                  </span>
                                )}
                                {sq.isBonus && (
                                  <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold uppercase">
                                    Bonus
                                  </span>
                                )}
                              </span>
                              <span className="text-[11px] font-bold text-sky-300 whitespace-nowrap shrink-0">
                                +{sq.points} pts
                              </span>
                            </label>
                            {isFreeText(sq) ? (
                              <input
                                type="text"
                                required
                                disabled={isReadOnly}
                                value={sprintDraft[sq.id] ?? ''}
                                onChange={(e) => {
                                  setSprintDraft({ ...sprintDraft, [sq.id]: e.target.value });
                                  if (missingSprintIds[sq.id]) {
                                    setMissingSprintIds((prev) => ({ ...prev, [sq.id]: false }));
                                  }
                                }}
                                placeholder="Escribí tu respuesta..."
                                className={`w-full bg-[#141418] border rounded-lg px-2.5 py-2 text-sm text-white disabled:opacity-70 ${
                                  isMissing ? 'border-red-500' : 'border-zinc-700'
                                }`}
                              />
                            ) : (
                              <select
                                required
                                disabled={isReadOnly}
                                value={sprintDraft[sq.id] ?? ''}
                                onChange={(e) => {
                                  setSprintDraft({ ...sprintDraft, [sq.id]: e.target.value });
                                  if (missingSprintIds[sq.id]) {
                                    setMissingSprintIds((prev) => ({ ...prev, [sq.id]: false }));
                                  }
                                }}
                                className={`w-full bg-[#141418] border rounded-lg px-2.5 py-2 text-sm text-white disabled:opacity-70 ${
                                  isMissing ? 'border-red-500' : 'border-zinc-700'
                                }`}
                              >
                                <option value="">Seleccionar...</option>
                                {(sq.options && sq.options.length ? sq.options : DRIVERS_2027).map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {saveBanner && (
                  <div
                    className={`text-xs font-semibold flex items-center gap-1.5 ${
                      Object.keys(missingRaceIds).length > 0 || Object.keys(missingSprintIds).length > 0
                        ? 'text-red-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {Object.keys(missingRaceIds).length > 0 || Object.keys(missingSprintIds).length > 0 ? (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    )}
                    {saveBanner}
                  </div>
                )}

                {selectedRace.finished ? (
                  <div className="px-4 py-2.5 rounded-lg bg-white text-zinc-950 text-xs font-black uppercase tracking-wide inline-flex items-center gap-2">
                    Terminado • Solo lectura (revisión de respuestas)
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="submit"
                      disabled={selectedRace.locked}
                      className="px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] disabled:opacity-50 text-white text-sm font-bold flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      Guardar Prode
                    </button>
                  </div>
                )}
              </form>
            )}

            {!preseasonConfig.locked && (
              <section className="bg-[#141418] border border-zinc-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#E10600]" />
                    <div>
                      <h3 className="text-base font-black uppercase text-white">
                        Prodes de Pretemporada 2027
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Plantilla exclusiva de pretemporada, separada de la tabla de carreras.
                      </p>
                    </div>
                  </div>
                  {preseasonConfig.finished && (
                    <span className="text-xs font-black px-3 py-1 rounded bg-white text-zinc-950 border border-zinc-200 uppercase tracking-wide">
                      Terminado
                    </span>
                  )}
                </div>

                <form onSubmit={handleSavePreseason} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                  {preseasonTemplate.map((q) => {
                    const opts = getPreseasonQuestionOptions(q);
                    const isMissing = Boolean(missingPreseasonIds[q.id]);
                    return (
                      <div
                        key={q.id}
                        className={`bg-[#0b0b0d] rounded-xl p-4 flex flex-col justify-between gap-3 h-full ${
                          isMissing ? 'border-2 border-red-500 bg-red-950/20' : 'border border-zinc-800'
                        }`}
                      >
                        <label className="flex items-start justify-between gap-2 text-xs font-bold text-white leading-snug min-h-[36px]">
                          <span>{q.label}</span>
                          {isMissing && (
                            <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase shrink-0">
                              Te faltó esta
                            </span>
                          )}
                        </label>
                        {opts.length > 0 ? (
                          <select
                            required
                            disabled={preseasonConfig.finished}
                            value={preseasonDraft[q.id] ?? ''}
                            onChange={(e) => {
                              setPreseasonDraft({ ...preseasonDraft, [q.id]: e.target.value });
                              if (missingPreseasonIds[q.id]) {
                                setMissingPreseasonIds((prev) => ({ ...prev, [q.id]: false }));
                              }
                            }}
                            className={`w-full bg-[#141418] border rounded-lg px-3 py-2 text-sm text-white disabled:opacity-70 ${
                              isMissing ? 'border-red-500' : 'border-zinc-700'
                            }`}
                          >
                            <option value="">Seleccionar opción...</option>
                            {opts.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            required
                            disabled={preseasonConfig.finished}
                            value={preseasonDraft[q.id] ?? ''}
                            onChange={(e) => {
                              setPreseasonDraft({ ...preseasonDraft, [q.id]: e.target.value });
                              if (missingPreseasonIds[q.id]) {
                                setMissingPreseasonIds((prev) => ({ ...prev, [q.id]: false }));
                              }
                            }}
                            placeholder="Escribí tu respuesta..."
                            className={`w-full bg-[#141418] border rounded-lg px-3 py-2 text-sm text-white disabled:opacity-70 ${
                              isMissing ? 'border-red-500' : 'border-zinc-700'
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                  <div className="md:col-span-2 lg:col-span-3 flex items-center gap-3 pt-1">
                    {preseasonConfig.finished ? (
                      <div className="px-4 py-2 rounded-lg bg-white text-zinc-950 text-xs font-black uppercase tracking-wide">
                        Terminado • Solo lectura
                      </div>
                    ) : (
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold"
                      >
                        Guardar Pretemporada
                      </button>
                    )}
                    {preseasonSavedMsg && (
                      <span
                        className={`text-xs ${
                          Object.keys(missingPreseasonIds).length > 0
                            ? 'text-red-400 font-semibold'
                            : 'text-emerald-400'
                        }`}
                      >
                        {preseasonSavedMsg}
                      </span>
                    )}
                  </div>
                </form>

                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-400 uppercase">
                        <th className="py-2 pr-3">Jugador</th>
                        {preseasonTemplate.map((q) => (
                          <th key={q.id} className="py-2 px-3">{q.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preseasonPicks.map((row) => {
                        const meta = usersMeta.find((u) => u.id === row.userId);
                        return (
                          <tr key={row.id} className="border-b border-zinc-800/60">
                            <td className="py-2 pr-3 font-semibold text-white">
                              {meta?.nickname || row.email?.split('@')[0] || row.userId.slice(0, 6)}
                            </td>
                            {preseasonTemplate.map((q) => (
                              <td key={q.id} className="py-2 px-3">
                                {row.answers?.[q.id] ?? row[q.id] ?? '—'}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                      {preseasonPicks.length === 0 && (
                        <tr>
                          <td colSpan={1 + preseasonTemplate.length} className="py-4 text-center text-zinc-500">
                            Todavía no hay pronósticos de pretemporada cargados.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'standings' && (
          <div className="space-y-6">
            <section className="bg-[#141418] border border-zinc-800 border-l-4 border-l-[#E10600] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black uppercase text-white">Tabla General</h2>
                  <p className="text-xs text-zinc-400">Acumulado fijo de todas las carreras</p>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300">
                  {standings.length} jugadores
                </span>
              </div>

              <div className="overflow-x-auto">
                <F1Table
                  columns={PLAYER_COLUMNS}
                  rows={playerRows(standings)}
                  emptyText="Aún no hay puntos calculados."
                />
              </div>
              <div>
                {isAdmin && (
                  <DownloadButton title="Tabla General" subtitle="Temporada 2027" list={standings} />
                )}
              </div>
            </section>

            <section className="bg-[#141418] border border-zinc-800 rounded-xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <h2 className="text-base font-black uppercase text-white">Ranking por Carrera</h2>
                  <p className="text-xs text-zinc-400">Revisá el resultado de cualquier fecha pasada o actual</p>
                </div>
                <select
                  value={selectedRankingRaceId}
                  onChange={(e) => setSelectedRankingRaceId(e.target.value)}
                  className="bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs sm:text-sm text-white min-w-[220px]"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      R{r.round} • {r.name} ({formatDateDDMMAA(r.date)})
                    </option>
                  ))}
                </select>
              </div>

              {raceStandings.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end pt-2 pb-1">
                  <div className="order-1 bg-gradient-to-b from-zinc-300/20 to-[#0b0b0d] border border-zinc-300/60 rounded-xl p-3 text-center h-32 sm:h-36 flex flex-col justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-zinc-200">2° Plata</span>
                    {raceStandings[1] ? (
                      <>
                        <div className="font-black text-xs sm:text-sm text-white truncate">{raceStandings[1].nickname}</div>
                        <div className="text-base sm:text-lg font-black text-zinc-200">{raceStandings[1].points} pts</div>
                      </>
                    ) : (
                      <div className="text-xs text-zinc-600 my-auto">—</div>
                    )}
                  </div>

                  <div className="order-2 bg-gradient-to-b from-amber-400/25 to-[#0b0b0d] border-2 border-amber-400 rounded-xl p-3.5 text-center h-40 sm:h-44 flex flex-col justify-between shadow-lg shadow-amber-500/10">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">1° Oro</span>
                    {raceStandings[0] ? (
                      <>
                        <div className="font-black text-sm sm:text-base text-white truncate">{raceStandings[0].nickname}</div>
                        <div className="text-xl sm:text-2xl font-black text-amber-300">{raceStandings[0].points} pts</div>
                      </>
                    ) : (
                      <div className="text-xs text-zinc-600 my-auto">—</div>
                    )}
                  </div>

                  <div className="order-3 bg-gradient-to-b from-amber-700/25 to-[#0b0b0d] border border-amber-700/70 rounded-xl p-3 text-center h-28 sm:h-32 flex flex-col justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">3° Bronce</span>
                    {raceStandings[2] ? (
                      <>
                        <div className="font-black text-xs sm:text-sm text-white truncate">{raceStandings[2].nickname}</div>
                        <div className="text-base sm:text-lg font-black text-amber-500">{raceStandings[2].points} pts</div>
                      </>
                    ) : (
                      <div className="text-xs text-zinc-600 my-auto">—</div>
                    )}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <div className="text-xs text-zinc-400 mb-2">
                  {activeRankingRace ? `${activeRankingRace.name} • ${activeRankingRace.circuit}` : 'Carrera'}
                </div>
                <F1Table
                  columns={PLAYER_COLUMNS}
                  rows={playerRows(raceStandings)}
                  emptyText="Todavía no hay prodes cargados para esta carrera."
                />
              </div>
              <div>
                {isAdmin && (
                  <DownloadButton
                  podium
                  photos={podiumPhotos}
                  title="Resultado de la fecha"
                  subtitle={
                    activeRankingRace
                      ? `Fecha ${Number(activeRankingRace.round) || 1} / ${activeRankingRace.name}`
                      : ''
                  }
                  list={raceStandings}
                />
                )}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'championship' && <Championship />}

        {activeTab === 'calendar' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {races.map((r) => {
              const isExpanded = expandedCalendarRaceId === r.id;
              const flagValue = r.flag || '🏁';
              const weekendLabel = r.weekendLabel || r.date;
              const hasSprint = Boolean(r.hasSprint);
              const sessions = Array.isArray(r.sessions) ? r.sessions : [];

              return (
                <div
                  key={r.id}
                  className="bg-[#141418] border border-zinc-800 hover:border-[#E10600]/70 rounded-xl p-4 flex flex-col justify-between gap-3 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CountryFlag codeOrEmoji={flagValue} className="w-8 h-5" />
                        <div className="min-w-0">
                          <span className="block font-black text-[10px] text-[#E10600] uppercase">
                            Ronda {Number(r.round) || 1}
                          </span>
                          <h3 className="text-base font-black text-white truncate">{r.name}</h3>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-zinc-300 bg-[#0b0b0d] border border-zinc-800 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
                        {weekendLabel}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400">{r.circuit}</p>

                    <button
                      type="button"
                      onClick={() => setExpandedCalendarRaceId(isExpanded ? '' : r.id)}
                      className="w-full text-left text-xs font-bold text-zinc-200 bg-[#0b0b0d] hover:bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 flex items-center justify-between transition"
                    >
                      <span>{isExpanded ? 'Ocultar sesiones' : 'Ver sesiones y horarios'}</span>
                      <span>{isExpanded ? '−' : '+'}</span>
                    </button>

                    {isExpanded && (
                      <div className="bg-[#0b0b0d] border border-zinc-800 rounded-lg p-3 space-y-1.5 text-xs">
                        {sessions.length > 0 ? (
                          sessions.map((s, idx) => (
                            <div
                              key={`${r.id}-s-${idx}`}
                              className="flex items-center justify-between gap-2 border-b border-zinc-800/70 last:border-b-0 pb-1.5 last:pb-0"
                            >
                              <span className="font-semibold text-white">{s.name}</span>
                              <span className="text-zinc-400 whitespace-nowrap">
                                {s.day} • {s.time}
                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="text-zinc-500">Horarios por confirmar.</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800 gap-2">
                    <div className="flex items-center gap-2">
                      {hasSprint ? (
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 uppercase tracking-wide">
                          Sprint
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-zinc-400">
                          Formato Clásico
                        </span>
                      )}
                    </div>
                    {r.finished ? (
                      <button
                        onClick={() => {
                          setSelectedRaceId(r.id);
                          setActiveTab('prode');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black"
                      >
                        Ver Prode
                      </button>
                    ) : !r.locked ? (
                      <button
                        onClick={() => {
                          setSelectedRaceId(r.id);
                          setActiveTab('prode');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold"
                      >
                        Cargar Prode
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
            {races.length === 0 && (
              <div className="col-span-full bg-[#141418] border border-zinc-800 rounded-xl p-8 text-center text-sm text-zinc-400">
                No hay carreras cargadas en Firestore. Creá un Gran Premio desde el panel Admin.
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-xl bg-[#141418] border border-zinc-800 border-l-4 border-l-[#E10600] rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black uppercase text-white">Mi Perfil</h2>
              <p className="text-xs text-zinc-400">
                Configurá tu apodo, equipo favorito y piloto favorito para F1UM CABA.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Apodo</label>
                <input
                  type="text"
                  value={profileForm.nickname}
                  onChange={(e) => setProfileForm({ ...profileForm, nickname: e.target.value })}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Equipo favorito</label>
                <select
                  value={profileForm.favoriteTeam}
                  onChange={(e) => setProfileForm({ ...profileForm, favoriteTeam: e.target.value })}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  {TEAMS_2027.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Piloto favorito</label>
                <select
                  value={profileForm.favoriteDriver}
                  onChange={(e) => setProfileForm({ ...profileForm, favoriteDriver: e.target.value })}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  {DRIVERS_2027.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              {profileSavedMsg && <p className="text-xs text-emerald-400">{profileSavedMsg}</p>}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
              >
                Guardar Perfil
              </button>
            </form>
          </div>
        )}

        {activeTab === 'admin' && isAdmin && (
          <div className="bg-[#141418] border border-amber-500/40 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
              <div>
                <h2 className="text-lg font-black uppercase text-amber-400">
                  Panel Admin • F1UM CABA
                </h2>
                <p className="text-xs text-zinc-400">Sesión autorizada: {user?.email}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'races', label: 'Carreras y Sesiones' },
                  { id: 'score', label: 'Plantilla Carrera' },
                  { id: 'sprint', label: 'Plantilla Sprint' },
                  { id: 'preseason', label: 'Plantilla Pretemporada' },
                  { id: 'submissions', label: 'Envíos' },
                  { id: 'users', label: 'Usuarios' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setAdminSubTab(sub.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      adminSubTab === sub.id
                        ? 'bg-amber-500 text-zinc-950 border-amber-400'
                        : 'bg-[#0b0b0d] text-zinc-300 border-zinc-700'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>

            {adminToast && (
              <div className="px-3 py-2 rounded-lg bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs font-semibold">
                {adminToast}
              </div>
            )}

            {adminSubTab === 'races' && (
              <div className="space-y-5">
                <div
                  id="admin-race-editor"
                  className="bg-[#0b0b0d] border border-amber-500/40 rounded-xl p-4 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-black uppercase text-amber-400">
                        GP, Sesiones y Horarios (Solo Admin)
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Elegí un GP existente para editarlo o creá uno nuevo con sus sesiones.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={editingRaceId}
                        onChange={(e) => setEditingRaceId(e.target.value)}
                        className="bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      >
                        {races.map((r) => (
                          <option key={r.id} value={r.id}>
                            R{Number(r.round) || 1} • {r.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleSyncQuestionsToAllRaces}
                        className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black"
                      >
                        Aplicar fijas a todos los GPs
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">Nombre GP</label>
                      <input
                        type="text"
                        value={scheduleDraft.name}
                        onChange={(e) => setScheduleDraft({ ...scheduleDraft, name: e.target.value })}
                        placeholder="Ej: GP de Japón"
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">Circuito</label>
                      <input
                        type="text"
                        value={scheduleDraft.circuit}
                        onChange={(e) =>
                          setScheduleDraft({ ...scheduleDraft, circuit: e.target.value })
                        }
                        placeholder="Ej: Suzuka"
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">Fecha oficial</label>
                      <input
                        type="date"
                        value={scheduleDraft.date}
                        onChange={(e) => setScheduleDraft({ ...scheduleDraft, date: e.target.value })}
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">Bandera</label>
                      <select
                        value={normalizeCountryCode(scheduleDraft.flag) || '🏁'}
                        onChange={(e) => setScheduleDraft({ ...scheduleDraft, flag: e.target.value })}
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      >
                        <option value="🏁">Bandera a cuadros (🏁)</option>
                        {COUNTRY_FLAG_OPTIONS.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Rango del fin de semana (2027)
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="date"
                          min="2027-01-01"
                          max="2027-12-31"
                          value={scheduleDraft.weekendStart || ''}
                          onChange={(e) => {
                            const start = e.target.value;
                            const end =
                              scheduleDraft.weekendEnd && scheduleDraft.weekendEnd >= start
                                ? scheduleDraft.weekendEnd
                                : start;
                            setScheduleDraft((prev) => ({
                              ...prev,
                              weekendStart: start,
                              weekendEnd: end,
                              date: end || prev.date,
                              weekendLabel: buildWeekendLabel(start, end),
                            }));
                          }}
                          className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2 py-2 text-xs text-white"
                        />
                        <input
                          type="date"
                          min={scheduleDraft.weekendStart || '2027-01-01'}
                          max="2027-12-31"
                          value={scheduleDraft.weekendEnd || ''}
                          onChange={(e) => {
                            const end = e.target.value;
                            const start = scheduleDraft.weekendStart || end;
                            setScheduleDraft((prev) => ({
                              ...prev,
                              weekendStart: start,
                              weekendEnd: end,
                              date: end || prev.date,
                              weekendLabel: buildWeekendLabel(start, end),
                            }));
                          }}
                          className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2 py-2 text-xs text-white"
                        />
                      </div>
                      {scheduleDraft.weekendLabel && (
                        <p className="text-[10px] text-amber-300 mt-1">
                          {scheduleDraft.weekendLabel}
                        </p>
                      )}
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 text-xs font-bold text-amber-300 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2.5 w-full cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(scheduleDraft.hasSprint)}
                          onChange={(e) => {
                            const nextSprint = e.target.checked;
                            setScheduleDraft((prev) => ({
                              ...prev,
                              hasSprint: nextSprint,
                              sessions: applySessionTemplate(nextSprint, prev.sessions),
                            }));
                          }}
                          className="accent-amber-400"
                        />
                        Formato Sprint (cartel amarillo)
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(scheduleDraft.sessions || []).map((s, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={s.name || ''}
                          onChange={(e) => {
                            const next = [...scheduleDraft.sessions];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setScheduleDraft({ ...scheduleDraft, sessions: next });
                          }}
                          placeholder="Sesión (ej: Práctica 1)"
                          className="sm:col-span-5 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                        />
                        <select
                          value={s.day || ''}
                          onChange={(e) => {
                            const next = [...scheduleDraft.sessions];
                            next[idx] = { ...next[idx], day: e.target.value };
                            setScheduleDraft({ ...scheduleDraft, sessions: next });
                          }}
                          className="sm:col-span-4 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                        >
                          <option value="">Elegir día...</option>
                          {getDatesInRange(
                            scheduleDraft.weekendStart,
                            scheduleDraft.weekendEnd
                          ).map((dayLabel) => (
                            <option key={dayLabel} value={dayLabel}>
                              {dayLabel}
                            </option>
                          ))}
                        </select>
                        <div className="sm:col-span-3 flex gap-1.5">
                          <input
                            type="text"
                            value={s.time || ''}
                            onChange={(e) => {
                              const next = [...scheduleDraft.sessions];
                              next[idx] = { ...next[idx], time: e.target.value };
                              setScheduleDraft({ ...scheduleDraft, sessions: next });
                            }}
                            placeholder="Hora (12:00)"
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-2 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = scheduleDraft.sessions.filter((_, i) => i !== idx);
                              setScheduleDraft({ ...scheduleDraft, sessions: next });
                            }}
                            className="px-2.5 rounded-lg bg-zinc-800 hover:bg-red-900 text-zinc-200"
                            title="Quitar sesión"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setScheduleDraft({
                          ...scheduleDraft,
                          sessions: [
                            ...(scheduleDraft.sessions || []),
                            { name: '', day: '', time: '' },
                          ],
                        })
                      }
                      className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Agregar sesión
                    </button>

                    <button
                      type="button"
                      onClick={async (e) => {
                        if (scheduleEditorRaceId) {
                          await handleSaveRaceSchedule();
                        } else {
                          await handleCreateRace(e);
                        }
                      }}
                      className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {scheduleEditorRaceId ? 'Guardar cambios del GP' : 'Crear GP y guardar'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {races.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-2 bg-[#0b0b0d] border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">
                          <span className="inline-flex items-center align-middle mr-1.5">
                            <CountryFlag codeOrEmoji={r.flag || '🏁'} className="w-5 h-3.5" />
                          </span>
                          R{Number(r.round) || 1} • {r.name}
                        </span>
                        <span className="text-zinc-400 ml-2">{r.weekendLabel || r.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectScheduleRace(r.id)}
                          className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-bold"
                        >
                          Editar sesiones
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleLock(r)}
                          className={`px-2.5 py-1 rounded font-bold ${
                            r.locked ? 'bg-red-900 text-red-200' : 'bg-emerald-900 text-emerald-200'
                          }`}
                        >
                          {r.locked ? 'Bloqueada' : 'Abierta'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleFinished(r)}
                          className={`px-2.5 py-1 rounded font-black border transition ${
                            r.finished
                              ? 'bg-white text-zinc-950 border-white'
                              : 'bg-zinc-900 text-white border-zinc-600 hover:bg-white hover:text-zinc-950'
                          }`}
                        >
                          Terminado
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRace(r.id)}
                          className="p-1.5 rounded bg-zinc-800 hover:bg-red-900 text-zinc-200"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminSubTab === 'score' && (
              <div className="space-y-4">
                <div className="bg-[#0b0b0d] border border-zinc-800 rounded-xl p-3.5 space-y-2">
                  <p className="text-xs font-black uppercase text-amber-400">
                    GPs de Plantilla Carrera (14 fechas)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {CARRERA_TEMPLATE_GPS.map((gpName, idx) => (
                      <span
                        key={gpName}
                        className="px-2.5 py-1 rounded-lg bg-[#141418] border border-zinc-700 text-[11px] font-semibold text-zinc-200"
                      >
                        {idx + 1}. {gpName}
                      </span>
                    ))}
                  </div>
                </div>

                <select
                  value={editingRaceId}
                  onChange={(e) => setEditingRaceId(e.target.value)}
                  className="bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      R{Number(r.round) || 1} • {r.name}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {questionsDraft.map((q, idx) => {
                    const isApproxQ = isApproxQuestion(q);
                    return (
                      <div
                        key={q.id}
                        className={`bg-[#0b0b0d] rounded-xl p-3 space-y-2 ${
                          isApproxQ
                            ? 'border-2 border-amber-400'
                            : 'border border-zinc-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-white flex flex-wrap items-center gap-1.5">
                            <span>{q.label}</span>
                            {isApproxQ && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
                                Aproximación
                              </span>
                            )}
                            {q.isBonus && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold uppercase">
                                Bonus
                              </span>
                            )}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <label className="text-[11px] text-zinc-400 flex items-center gap-1">
                              Pts:
                              <input
                                type="number"
                                value={q.points}
                                onChange={(e) => {
                                  const next = [...questionsDraft];
                                  next[idx] = { ...next[idx], points: Number(e.target.value) };
                                  setQuestionsDraft(next);
                                }}
                                className="w-16 bg-[#141418] border border-zinc-700 rounded px-2 py-1 text-white"
                              />
                            </label>
                            {q.isBonus && (
                              <button
                                type="button"
                                onClick={() => handleRemoveBonusQuestion(q.id)}
                                className="p-1 rounded bg-zinc-800 hover:bg-red-900 text-zinc-300"
                                title="Eliminar pregunta bonus"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {isFreeText(q) ? (
                          <input
                            type="text"
                            value={resultsDraft[q.id] ?? ''}
                            onChange={(e) => setResultsDraft({ ...resultsDraft, [q.id]: e.target.value })}
                            placeholder="Resultado oficial"
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm text-white"
                          />
                        ) : (
                          <select
                            value={resultsDraft[q.id] ?? ''}
                            onChange={(e) => setResultsDraft({ ...resultsDraft, [q.id]: e.target.value })}
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm text-white"
                          >
                            <option value="">Sin definir</option>
                            {(q.options || []).map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        )}

                        {isApproxQ && (() => {
                          const approxRows = picks
                            .filter((p) => p.raceId === editingRaceId)
                            .map((p) => {
                              const meta = usersMeta.find((u) => u.id === p.userId);
                              const rawVal = p.answers?.[q.id] ?? '';
                              const normalizedNum = String(rawVal).replace(',', '.').trim();
                              const numVal = Number(normalizedNum);
                              return {
                                userId: p.userId,
                                nickname:
                                  meta?.nickname ||
                                  p.email?.split('@')[0] ||
                                  `Jugador ${p.userId.slice(0, 5)}`,
                                rawVal: rawVal === '' ? '—' : String(rawVal),
                                numVal:
                                  rawVal !== '' && !Number.isNaN(numVal)
                                    ? numVal
                                    : Number.POSITIVE_INFINITY,
                                sentAt: Number(p.sentAt || p.updatedAt || p.createdAt || 0),
                              };
                            })
                            .sort((a, b) => {
                              if (a.numVal !== b.numVal) return a.numVal - b.numVal;
                              return (a.sentAt || Infinity) - (b.sentAt || Infinity);
                            });

                          return (
                            <div className="mt-2 pt-2 border-t border-zinc-800 space-y-1.5">
                              <p className="text-[10px] font-black uppercase text-amber-300">
                                Respuestas ordenadas (número • hora de envío)
                              </p>
                              {approxRows.length === 0 ? (
                                <p className="text-[11px] text-zinc-500">
                                  Todavía no hay prodes cargados para este GP.
                                </p>
                              ) : (
                                <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                                  {approxRows.map((row, rIdx) => (
                                    <div
                                      key={`${q.id}-${row.userId}`}
                                      className="flex items-center justify-between gap-2 text-[11px] bg-[#141418] border border-zinc-800 rounded px-2 py-1"
                                    >
                                      <span className="text-zinc-200 truncate">
                                        <strong className="text-amber-400 mr-1.5">
                                          {row.rawVal}
                                        </strong>
                                        {row.nickname}
                                        {rIdx < 5 && row.rawVal !== '—' ? (
                                          <span className="ml-1.5 text-[9px] text-zinc-400">
                                            #{rIdx + 1}
                                          </span>
                                        ) : null}
                                      </span>
                                      <span className="text-[10px] text-zinc-400 whitespace-nowrap shrink-0">
                                        {formatTimestamp(row.sentAt)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#0b0b0d] border border-dashed border-amber-500/50 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-black uppercase text-amber-400">
                    Agregar pregunta extra (Bonus) para este GP
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={bonusDraft.label}
                      onChange={(e) => setBonusDraft({ ...bonusDraft, label: e.target.value })}
                      placeholder="Ej: ¿Habrá lluvia en algún momento?"
                      className="sm:col-span-6 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      min="1"
                      value={bonusDraft.points}
                      onChange={(e) =>
                        setBonusDraft({ ...bonusDraft, points: Number(e.target.value) })
                      }
                      placeholder="Pts"
                      className="sm:col-span-2 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={bonusDraft.answerType || 'text'}
                      onChange={(e) =>
                        setBonusDraft({ ...bonusDraft, answerType: e.target.value })
                      }
                      className="sm:col-span-4 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-amber-300"
                    >
                      <option value="drivers">Lista de pilotos</option>
                      <option value="teams">Lista de equipos</option>
                      <option value="numbers_1_22">Lista de números (1 al 22)</option>
                      <option value="text">Texto libre</option>
                    </select>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={bonusDraft.optionsText}
                      onChange={(e) =>
                        setBonusDraft({ ...bonusDraft, optionsText: e.target.value })
                      }
                      placeholder="Opciones opcionales separadas por coma (solo si querés lista cerrada en texto libre)"
                      className="flex-1 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141418] border border-amber-400/60 text-xs font-bold text-amber-300 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={Boolean(bonusDraft.isApprox)}
                        onChange={(e) =>
                          setBonusDraft({ ...bonusDraft, isApprox: e.target.checked })
                        }
                        className="accent-amber-400"
                      />
                      Aproximación
                    </label>
                    <button
                      type="button"
                      onClick={handleAddBonusQuestion}
                      className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Agregar Bonus
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSaveRaceConfigAndResults}
                  className="px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
                >
                  Guardar Resultados y Puntajes
                </button>
              </div>
            )}

            {adminSubTab === 'sprint' && (
              <div className="space-y-4">
                {(() => {
                  const sprintRaceList = races.filter((r) => Boolean(r.hasSprint));
                  const activeSprintRace =
                    sprintRaceList.find((r) => r.id === editingSprintRaceId) ||
                    sprintRaceList[0] ||
                    null;

                  const gpBonusList = sanitizeSprintQuestions(activeSprintRace?.sprintQuestions);

                  const gpDraft = activeSprintRace
                    ? sprintRaceBonusDrafts[activeSprintRace.id] || {
                        label: '',
                        points: 1,
                        answerType: 'text',
                        optionsText: '',
                        isApprox: false,
                      }
                    : {
                        label: '',
                        points: 1,
                        answerType: 'text',
                        optionsText: '',
                        isApprox: false,
                      };

                  const unifiedSprintQuestions = [
                    ...sprintOnlyQuestions.map((sq, idx) => ({
                      ...sq,
                      source: 'template',
                      templateIndex: idx,
                    })),
                    ...gpBonusList.map((bq) => ({
                      ...bq,
                      source: 'gp_bonus',
                    })),
                  ];

                  const handleSaveUnifiedSprint = async () => {
                    if (!isAdmin) return;
                    const pending = activeSprintRace ? gpDraft : sprintBonusDraft;
                    const pendingLabel = (pending.label || '').trim();
                    const pendingBonus = pendingLabel
                      ? buildSprintBonus(
                          pending,
                          activeSprintRace
                            ? `sprint_gp_bonus_${activeSprintRace.id}_${Date.now()}`
                            : `sprint_bonus_${Date.now()}`
                        )
                      : null;
                    const nextTemplate =
                      pendingBonus && !activeSprintRace
                        ? [...sprintExtraTemplate, pendingBonus]
                        : sprintExtraTemplate;
                    try {
                      await setDoc(
                        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprint'),
                        { questions: nextTemplate, updatedAt: Date.now() },
                        { merge: true }
                      );

                      if (activeSprintRace) {
                        await setDoc(
                          doc(db, 'artifacts', appId, 'public', 'data', 'races', activeSprintRace.id),
                          {
                            sprintResults: sprintResultsDraft,
                            ...(pendingBonus
                              ? {
                                  sprintQuestions: [
                                    ...(activeSprintRace.sprintQuestions || []),
                                    pendingBonus,
                                  ],
                                }
                              : {}),
                          },
                          { merge: true }
                        );
                      }

                      if (pendingBonus) {
                        const empty = {
                          label: '',
                          points: 1,
                          answerType: 'text',
                          optionsText: '',
                          isApprox: false,
                        };
                        if (activeSprintRace) {
                          setSprintRaceBonusDrafts((prev) => ({
                            ...prev,
                            [activeSprintRace.id]: empty,
                          }));
                        } else {
                          setSprintExtraTemplate(nextTemplate);
                          setSprintBonusDraft(empty);
                        }
                      }

                      notifyAdmin(
                        activeSprintRace
                          ? `Plantilla Sprint y resultados de ${activeSprintRace.name} guardados.`
                          : 'Plantilla Sprint guardada correctamente.'
                      );
                    } catch (err) {
                      console.error(err);
                      notifyAdmin('Error guardando la Plantilla Sprint.');
                    }
                  };

                  return (
                    <>
                      <div className="bg-[#0b0b0d] border border-sky-500/40 rounded-xl p-4 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                              Sprint
                            </span>
                            <div>
                              <h3 className="text-sm font-black uppercase text-sky-300">
                                Plantilla Sprint (Preguntas Fijas, Bonus y Resultados)
                              </h3>
                              <p className="text-xs text-zinc-400">
                                Una sola sección unificada como Plantilla Carrera: elegí el GP Sprint,
                                editá preguntas o puntos, cargá resultados y agregá bonus.
                              </p>
                            </div>
                          </div>

                          <select
                            value={activeSprintRace?.id || ''}
                            onChange={(e) => setEditingSprintRaceId(e.target.value)}
                            className="bg-[#141418] border border-sky-500/50 rounded-lg px-3 py-2 text-sm text-white min-w-[240px]"
                          >
                            {sprintRaceList.length === 0 ? (
                              <option value="">No hay GPs con Sprint activado</option>
                            ) : (
                              sprintRaceList.map((r) => (
                                <option key={r.id} value={r.id}>
                                  R{Number(r.round) || 1} • {r.name}
                                </option>
                              ))
                            )}
                          </select>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {SPRINT_TEMPLATE_GPS.map((gpName, idx) => (
                            <span
                              key={gpName}
                              className="px-2.5 py-1 rounded-lg bg-[#141418] border border-zinc-700 text-[11px] font-semibold text-zinc-200"
                            >
                              {idx + 1}. {gpName}
                            </span>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {unifiedSprintQuestions.map((sq) => {
                            const isApproxQ = isApproxQuestion(sq);
                            const isGpBonus = sq.source === 'gp_bonus';
                            const options = sq.options || [];

                            return (
                              <div
                                key={sq.id}
                                className={`bg-[#141418] rounded-xl p-3.5 space-y-2.5 ${
                                  isApproxQ
                                    ? 'border-2 border-amber-400'
                                    : 'border border-sky-500/30'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="space-y-1 flex-1 min-w-0">
                                    {!isGpBonus ? (
                                      <input
                                        type="text"
                                        value={sq.label}
                                        onChange={(e) => {
                                          const next = [...sprintExtraTemplate];
                                          const targetIdx = next.findIndex((item) => item.id === sq.id);
                                          if (targetIdx !== -1) {
                                            next[targetIdx] = {
                                              ...next[targetIdx],
                                              label: e.target.value,
                                            };
                                            setSprintExtraTemplate(next);
                                          }
                                        }}
                                        className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                                      />
                                    ) : (
                                      <div className="text-xs font-bold text-white leading-snug">
                                        {sq.label}
                                      </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="px-1.5 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                                        Sprint
                                      </span>
                                      {isApproxQ && (
                                        <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
                                          Aproximación
                                        </span>
                                      )}
                                      {isGpBonus ? (
                                        <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold uppercase">
                                          Bonus GP
                                        </span>
                                      ) : sq.isBonus ? (
                                        <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold uppercase">
                                          Bonus
                                        </span>
                                      ) : (
                                        <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px] font-bold uppercase">
                                          Fija
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {!isGpBonus ? (
                                      <label className="text-[11px] text-zinc-400 flex items-center gap-1">
                                        Pts:
                                        <input
                                          type="number"
                                          min="1"
                                          value={sq.points}
                                          onChange={(e) => {
                                            const next = [...sprintExtraTemplate];
                                            const targetIdx = next.findIndex(
                                              (item) => item.id === sq.id
                                            );
                                            if (targetIdx !== -1) {
                                              next[targetIdx] = {
                                                ...next[targetIdx],
                                                points: Number(e.target.value) || 1,
                                              };
                                              setSprintExtraTemplate(next);
                                            }
                                          }}
                                          className="w-14 bg-[#0b0b0d] border border-zinc-700 rounded px-2 py-1 text-white"
                                        />
                                      </label>
                                    ) : (
                                      <span className="text-[11px] font-bold text-sky-300">
                                        +{sq.points || 1} pts
                                      </span>
                                    )}

                                    {isGpBonus && activeSprintRace && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleRemoveSprintRaceBonusQuestion(
                                            activeSprintRace.id,
                                            sq.id
                                          )
                                        }
                                        className="p-1.5 rounded bg-zinc-800 hover:bg-red-900 text-zinc-300"
                                        title="Eliminar bonus de este GP"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}

                                    {!isGpBonus && sq.isBonus && (
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveSprintBonusQuestion(sq.id)}
                                        className="p-1.5 rounded bg-zinc-800 hover:bg-red-900 text-zinc-300"
                                        title="Eliminar bonus de plantilla Sprint"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {activeSprintRace &&
                                  (isFreeText(sq) ? (
                                    <input
                                      type="text"
                                      value={sprintResultsDraft[sq.id] ?? ''}
                                      onChange={(e) =>
                                        setSprintResultsDraft({
                                          ...sprintResultsDraft,
                                          [sq.id]: e.target.value,
                                        })
                                      }
                                      placeholder="Resultado oficial Sprint"
                                      className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                    />
                                  ) : (
                                    <select
                                      value={sprintResultsDraft[sq.id] ?? ''}
                                      onChange={(e) =>
                                        setSprintResultsDraft({
                                          ...sprintResultsDraft,
                                          [sq.id]: e.target.value,
                                        })
                                      }
                                      className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                    >
                                      <option value="">Sin definir</option>
                                      {options.map((opt) => (
                                        <option key={opt} value={opt}>
                                          {opt}
                                        </option>
                                      ))}
                                    </select>
                                  ))}
                              </div>
                            );
                          })}
                        </div>

                        <div className="bg-[#141418] border border-dashed border-sky-400/60 rounded-xl p-4 space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                              Sprint Bonus
                            </span>
                            <h4 className="text-xs font-black uppercase text-sky-300">
                              Agregar pregunta bonus para{' '}
                              {activeSprintRace ? activeSprintRace.name : 'la Carrera Sprint'}
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                            <input
                              type="text"
                              value={activeSprintRace ? gpDraft.label : sprintBonusDraft.label}
                              onChange={(e) => {
                                if (activeSprintRace) {
                                  setSprintRaceBonusDrafts((prev) => ({
                                    ...prev,
                                    [activeSprintRace.id]: {
                                      ...gpDraft,
                                      label: e.target.value,
                                    },
                                  }));
                                } else {
                                  setSprintBonusDraft({
                                    ...sprintBonusDraft,
                                    label: e.target.value,
                                  });
                                }
                              }}
                              placeholder="Ej: ¿Quién hará la vuelta rápida en la Sprint?"
                              className="sm:col-span-6 bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                            <input
                              type="number"
                              min="1"
                              value={activeSprintRace ? gpDraft.points : sprintBonusDraft.points}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 1;
                                if (activeSprintRace) {
                                  setSprintRaceBonusDrafts((prev) => ({
                                    ...prev,
                                    [activeSprintRace.id]: {
                                      ...gpDraft,
                                      points: val,
                                    },
                                  }));
                                } else {
                                  setSprintBonusDraft({ ...sprintBonusDraft, points: val });
                                }
                              }}
                              placeholder="Pts"
                              className="sm:col-span-2 bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                            <select
                              value={
                                activeSprintRace
                                  ? gpDraft.answerType || 'text'
                                  : sprintBonusDraft.answerType || 'text'
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                if (activeSprintRace) {
                                  setSprintRaceBonusDrafts((prev) => ({
                                    ...prev,
                                    [activeSprintRace.id]: {
                                      ...gpDraft,
                                      answerType: val,
                                    },
                                  }));
                                } else {
                                  setSprintBonusDraft({ ...sprintBonusDraft, answerType: val });
                                }
                              }}
                              className="sm:col-span-4 bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-sky-300"
                            >
                              <option value="drivers">Lista de pilotos</option>
                              <option value="teams">Lista de equipos</option>
                              <option value="numbers_1_22">Lista de números (1 al 22)</option>
                              <option value="text">Texto libre</option>
                            </select>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2.5">
                            <input
                              type="text"
                              value={
                                activeSprintRace
                                  ? gpDraft.optionsText
                                  : sprintBonusDraft.optionsText
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                if (activeSprintRace) {
                                  setSprintRaceBonusDrafts((prev) => ({
                                    ...prev,
                                    [activeSprintRace.id]: {
                                      ...gpDraft,
                                      optionsText: val,
                                    },
                                  }));
                                } else {
                                  setSprintBonusDraft({ ...sprintBonusDraft, optionsText: val });
                                }
                              }}
                              placeholder="Opciones opcionales separadas por coma (vacío = texto libre)"
                              className="flex-1 bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                            <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0b0b0d] border border-amber-400/60 text-xs font-bold text-amber-300 cursor-pointer whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={
                                  activeSprintRace
                                    ? Boolean(gpDraft.isApprox)
                                    : Boolean(sprintBonusDraft.isApprox)
                                }
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  if (activeSprintRace) {
                                    setSprintRaceBonusDrafts((prev) => ({
                                      ...prev,
                                      [activeSprintRace.id]: {
                                        ...gpDraft,
                                        isApprox: checked,
                                      },
                                    }));
                                  } else {
                                    setSprintBonusDraft({
                                      ...sprintBonusDraft,
                                      isApprox: checked,
                                    });
                                  }
                                }}
                                className="accent-amber-400"
                              />
                              Aproximación
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                if (activeSprintRace) {
                                  handleAddSprintRaceBonusQuestion(activeSprintRace.id);
                                } else {
                                  handleAddSprintBonusQuestion();
                                }
                              }}
                              className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-black flex items-center justify-center gap-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Agregar Bonus Sprint
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleSaveUnifiedSprint}
                          className="px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
                        >
                          Guardar Plantilla Sprint y Resultados
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {adminSubTab === 'preseason' && (
              <div className="space-y-4">
                <div className="bg-[#0b0b0d] border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-zinc-300">
                    Estado:{' '}
                    <strong className="text-amber-400 uppercase">
                      {preseasonConfig.finished
                        ? 'Terminado'
                        : preseasonConfig.locked
                        ? 'Cerrado'
                        : 'Abierto'}
                    </strong>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePreseasonLock}
                      className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white"
                    >
                      {preseasonConfig.locked ? 'Abrir prode' : 'Cerrar prode (lo oculta)'}
                    </button>
                    <button
                      type="button"
                      onClick={handleTogglePreseasonFinished}
                      className="px-3 py-2 rounded-lg bg-white hover:bg-zinc-200 text-xs font-bold text-zinc-950"
                    >
                      {preseasonConfig.finished
                        ? 'Reabrir prode'
                        : 'Dar por terminado (solo lectura)'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {preseasonTemplate.map((q) => {
                    const opts = getPreseasonQuestionOptions(q);
                    return (
                      <div key={q.id} className="bg-[#0b0b0d] border border-zinc-800 rounded-xl p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={q.label}
                            onChange={(e) => {
                              const label = e.target.value;
                              setPreseasonTemplate((prev) =>
                                prev.map((item) => (item.id === q.id ? { ...item, label } : item))
                              );
                            }}
                            className="flex-1 min-w-0 bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                          />
                          {preseasonTemplate.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemovePreseasonQuestion(q.id)}
                              className="p-1.5 rounded bg-zinc-800 hover:bg-red-900 text-zinc-300"
                              title="Eliminar pregunta"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <label className="w-20 text-[10px] uppercase text-zinc-400">
                            Puntos
                            <input
                              type="number"
                              min="0"
                              value={q.points ?? 1}
                              onChange={(e) => {
                                const points = e.target.value === '' ? '' : Number(e.target.value);
                                setPreseasonTemplate((prev) =>
                                  prev.map((item) => (item.id === q.id ? { ...item, points } : item))
                                );
                              }}
                              className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white"
                            />
                          </label>
                          <label className="flex-1 min-w-0 text-[10px] uppercase text-zinc-400">
                            Respuesta correcta (fin de año)
                            {opts.length ? (
                              <select
                                value={q.result || ''}
                                onChange={(e) => {
                                  const result = e.target.value;
                                  setPreseasonTemplate((prev) =>
                                    prev.map((item) => (item.id === q.id ? { ...item, result } : item))
                                  );
                                }}
                                className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white"
                              >
                                <option value="">Sin definir</option>
                                {opts.map((o) => (
                                  <option key={o} value={o}>
                                    {o}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={q.result || ''}
                                onChange={(e) => {
                                  const result = e.target.value;
                                  setPreseasonTemplate((prev) =>
                                    prev.map((item) => (item.id === q.id ? { ...item, result } : item))
                                  );
                                }}
                                className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white"
                              />
                            )}
                          </label>
                        </div>
                        <p className="text-[11px] text-zinc-500">
                          {q.type === 'driver'
                            ? 'Se responde con la lista de pilotos'
                            : q.type === 'team'
                            ? 'Se responde con la lista de equipos'
                            : opts.length
                            ? `Opciones: ${opts.join(', ')}`
                            : 'Se responde con texto libre'}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#0b0b0d] border border-dashed border-amber-500/50 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-black uppercase text-amber-400">Agregar pregunta</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={newPreseasonQuestion.label}
                      onChange={(e) =>
                        setNewPreseasonQuestion({ ...newPreseasonQuestion, label: e.target.value })
                      }
                      placeholder="Ej: ¿Quién será el rookie del año?"
                      className="sm:col-span-8 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={newPreseasonQuestion.type}
                      onChange={(e) =>
                        setNewPreseasonQuestion({ ...newPreseasonQuestion, type: e.target.value })
                      }
                      className="sm:col-span-4 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="text">Texto libre</option>
                      <option value="driver">Lista de pilotos</option>
                      <option value="team">Lista de equipos</option>
                      <option value="choice">Opciones propias</option>
                    </select>
                  </div>
                  {newPreseasonQuestion.type === 'choice' && (
                    <input
                      type="text"
                      value={newPreseasonQuestion.optionsText}
                      onChange={(e) =>
                        setNewPreseasonQuestion({
                          ...newPreseasonQuestion,
                          optionsText: e.target.value,
                        })
                      }
                      placeholder="Opciones separadas por coma"
                      className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleAddPreseasonQuestion}
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar pregunta
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSavePreseasonTemplate}
                  className="px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
                >
                  Guardar Plantilla Pretemporada
                </button>
              </div>
            )}

            {adminSubTab === 'submissions' && (
              <div className="space-y-3">
                <select
                  value={submissionsRaceId}
                  onChange={(e) => setSubmissionsRaceId(e.target.value)}
                  className="bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="preseason">Pretemporada</option>
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      R{Number(r.round) || 1} • {r.name}
                    </option>
                  ))}
                </select>
                {(() => {
                  if (submissionsRaceId === 'preseason') {
                    return (
                      <AnswersTable
                        key="preseason"
                        questions={preseasonTemplate.map((q) => ({
                          ...q,
                          key: q.id,
                          options: getPreseasonQuestionOptions(q),
                        }))}
                        picks={preseasonPicks}
                        usersMeta={usersMeta}
                      />
                    );
                  }
                  const race = races.find((r) => r.id === submissionsRaceId);
                  if (!race) return null;
                  const questions = [
                    ...mergeWithDefaultQuestions(race.questions, DEFAULT_QUESTIONS).map((q) => ({
                      ...q,
                      key: q.id,
                    })),
                    ...(race.hasSprint
                      ? buildSprintQuestions(sprintOnlyQuestions, race).map((q) => ({
                          ...q,
                          key: `sprint:${q.id}`,
                          isSprint: true,
                        }))
                      : []),
                  ];
                  return (
                    <AnswersTable
                      key={race.id}
                      questions={questions}
                      picks={picks.filter((p) => p.raceId === race.id)}
                      usersMeta={usersMeta}
                    />
                  );
                })()}
              </div>
            )}

            {adminSubTab === 'users' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400 uppercase">
                      <th className="py-2 pr-3">Apodo</th>
                      <th className="py-2 px-3">Email</th>
                      <th className="py-2 px-3">Equipo</th>
                      <th className="py-2 pl-3">Piloto</th>
                      <th className="py-2 pl-3">Foto de podio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersMeta.map((u) => (
                      <tr key={u.id} className="border-b border-zinc-800/60">
                        <td className="py-2 pr-3 font-bold text-white">{u.nickname || '-'}</td>
                        <td className="py-2 px-3">{u.email || '-'}</td>
                        <td className="py-2 px-3">{u.favoriteTeam || '-'}</td>
                        <td className="py-2 pl-3">{u.favoriteDriver || '-'}</td>
                        <td className="py-2 pl-3">
                          <div className="flex items-center gap-2">
                            {podiumPhotos[u.id] && (
                              <img
                                src={podiumPhotos[u.id]}
                                alt=""
                                className="w-9 h-9 rounded object-cover object-top"
                              />
                            )}
                            <label className="px-2.5 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 font-bold text-white cursor-pointer whitespace-nowrap">
                              {podiumPhotos[u.id] ? 'Cambiar' : 'Subir foto'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  if (file) handlePodiumPhoto(u.id, file);
                                }}
                              />
                            </label>
                            {podiumPhotos[u.id] && (
                              <button
                                type="button"
                                onClick={() => handlePodiumPhoto(u.id, null)}
                                className="text-zinc-400 hover:text-red-500"
                                title="Quitar foto"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {deleteConfirmTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141418] border-2 border-red-600 rounded-xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-black uppercase text-white">
                  ¿En serio querés borrar este prode?
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Vas a eliminar el prode de{' '}
                  <strong className="text-white">{deleteConfirmTarget.nickname}</strong> en{' '}
                  <strong className="text-amber-300">{deleteConfirmTarget.raceName}</strong>.
                  Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmTarget(null)}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleDeletePickSubmission(deleteConfirmTarget)}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-black text-white flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Sí, borrar prode
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Si algo falla al dibujar la página, muestra el error en vez de dejar la pantalla negra
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-screen bg-[#0b0b0d] text-white p-6 space-y-3">
        <h1 className="text-lg font-black text-red-500">Algo falló en la página</h1>
        <pre className="whitespace-pre-wrap text-xs text-zinc-300">
          {String(this.state.error?.stack || this.state.error)}
        </pre>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-lg bg-[#E10600] text-sm font-bold"
        >
          Recargar
        </button>
      </div>
    );
  }
}

export default function Root() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
