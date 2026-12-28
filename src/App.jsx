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

const mergeWithDefaultQuestions = (existingQuestions = [], defaults = []) => {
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

const calculateRaceScore = (race, answers = {}, sprintAnswers = {}) => {
  if (!race) return 0;
  let total = 0;
  const questions = mergeWithDefaultQuestions(race.questions, DEFAULT_QUESTIONS);
  const results = race.results || {};
  questions.forEach((q) => {
    const official = results[q.id];
    const picked = answers?.[q.id];
    if (official !== undefined && official !== '' && picked === official) {
      total += Number(q.points) || 0;
    }
  });
  if (race.hasSprint && race.sprintResults) {
    Object.entries(race.sprintResults).forEach(([sqId, official]) => {
      if (official !== undefined && official !== '' && sprintAnswers?.[sqId] === official) {
        total += 1;
      }
    });
  }
  return total;
};

export default function App() {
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

  // Solo preguntas propias de Sprint (sin mezclar las de Plantilla Carrera)
  const sprintOnlyQuestions = useMemo(
    () => mergeWithDefaultQuestions(sprintExtraTemplate, DEFAULT_SPRINT_EXTRA_QUESTIONS),
    [sprintExtraTemplate]
  );

  useEffect(() => {
    document.title = 'F1UM CABA';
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
    setSubmissionsRaceId((prev) => (races.some((r) => r.id === prev) ? prev : races[0].id));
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

    for (const p of picks) {
      const race = races.find((r) => r.id === p.raceId);
      if (!race) continue;
      const entry = ensureEntry(p.userId, p.email);
      entry.points += calculateRaceScore(race, p.answers, p.sprintAnswers);
      entry.picksCount += 1;
    }

    return Array.from(map.values()).sort((a, b) => b.points - a.points);
  }, [picks, races, usersMeta]);

  const raceStandings = useMemo(() => {
    const race = races.find((r) => r.id === selectedRankingRaceId) || races[0] || null;
    if (!race) return [];
    const racePicks = picks.filter((p) => p.raceId === race.id);
    const list = racePicks.map((p) => {
      const meta = usersMeta.find((u) => u.id === p.userId);
      return {
        userId: p.userId,
        nickname: meta?.nickname || p.email?.split('@')[0] || `Jugador ${p.userId.slice(0, 5)}`,
        favoriteTeam: meta?.favoriteTeam || '-',
        favoriteDriver: meta?.favoriteDriver || '-',
        points: calculateRaceScore(race, p.answers, p.sprintAnswers),
      };
    });
    return list.sort((a, b) => b.points - a.points);
  }, [picks, races, usersMeta, selectedRankingRaceId]);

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
      sprintOnlyQuestions.forEach((sq) => {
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
          sentAt: now,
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
          sentAt: now,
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
      { sprintQuestions: nextQuestions },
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
        { sprintQuestions: nextQuestions },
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
      <div className="min-h-screen bg-[#0b0b0d] text-zinc-100 flex items-center justify-center p-4">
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
    <div className="min-h-screen bg-[#0b0b0d] text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-30 bg-[#0b0b0d]/95 backdrop-blur border-b-2 border-[#E10600]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <F1BrandLogo />
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-wide text-white uppercase leading-tight">
                F1UM CABA
              </h1>
              <p className="text-[11px] text-zinc-400">
                Temporada 2027 • Telemetría & Prode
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
                    const isApprox = q.type === 'approx' || Boolean(q.isApprox);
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

                        {q.type === 'approx' && !(q.options && q.options.length) ? (
                          <input
                            type="number"
                            min="0"
                            max="24"
                            required
                            disabled={isReadOnly}
                            value={pickDraft[q.id] ?? ''}
                            onChange={(e) => {
                              setPickDraft({ ...pickDraft, [q.id]: e.target.value });
                              if (missingRaceIds[q.id]) {
                                setMissingRaceIds((prev) => ({ ...prev, [q.id]: false }));
                              }
                            }}
                            placeholder="Ej: 3"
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
                      {sprintOnlyQuestions.map((sq) => {
                        const isApprox = sq.type === 'approx' || sq.type === 'approx_text';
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
                            {sq.type === 'approx_text' || (isApprox && !(sq.options && sq.options.length)) ? (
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
                    {picks.some((p) => p.raceId === selectedRace.id && p.userId === user.uid) && (
                      <button
                        type="button"
                        disabled={selectedRace.locked}
                        onClick={() =>
                          setDeleteConfirmTarget({
                            kind: 'race',
                            raceId: selectedRace.id,
                            userId: user.uid,
                            docId: `${user.uid}_${selectedRace.id}`,
                            key: `${user.uid}_${selectedRace.id}`,
                            nickname: currentUserMeta?.nickname || 'tu prode',
                            raceName: selectedRace.name,
                          })
                        }
                        className="px-4 py-2.5 rounded-lg bg-zinc-900 hover:bg-red-950 border border-red-700/60 disabled:opacity-50 text-red-300 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        Borrar mi prode
                      </button>
                    )}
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 lg:sticky lg:top-24 bg-[#141418] border border-zinc-800 border-l-4 border-l-[#E10600] rounded-xl p-5 space-y-4">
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
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] text-zinc-400 uppercase">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 px-2">Jugador</th>
                      <th className="py-2 px-2 hidden sm:table-cell">Equipo</th>
                      <th className="py-2 pl-2 text-right">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((row, idx) => (
                      <tr key={row.userId} className="border-b border-zinc-800/60">
                        <td className="py-2.5 pr-2 font-black text-[#E10600]">{idx + 1}</td>
                        <td className="py-2.5 px-2 font-bold text-white">
                          <div>{row.nickname}</div>
                          <div className="text-[10px] text-zinc-400 sm:hidden">{row.favoriteTeam}</div>
                        </td>
                        <td className="py-2.5 px-2 text-zinc-300 hidden sm:table-cell">{row.favoriteTeam}</td>
                        <td className="py-2.5 pl-2 text-right font-black text-white">{row.points}</td>
                      </tr>
                    ))}
                    {standings.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-zinc-500">
                          Aún no hay puntos calculados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="lg:col-span-7 bg-[#141418] border border-zinc-800 rounded-xl p-5 space-y-5">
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
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-xs text-zinc-400 uppercase">
                      <th className="py-2 pr-3">#</th>
                      <th className="py-2 px-3">Jugador</th>
                      <th className="py-2 px-3">Piloto</th>
                      <th className="py-2 pl-3 text-right">Puntos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {raceStandings.map((row, idx) => (
                      <tr key={row.userId} className="border-b border-zinc-800/60">
                        <td className="py-2.5 pr-3 font-black text-[#E10600]">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-white">{row.nickname}</td>
                        <td className="py-2.5 px-3 text-zinc-300">{row.favoriteDriver}</td>
                        <td className="py-2.5 pl-3 text-right font-black text-white">{row.points}</td>
                      </tr>
                    ))}
                    {raceStandings.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-zinc-500">
                          Todavía no hay prodes cargados para esta carrera.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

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
                    const isApproxQ =
                      q.type === 'approx' || q.type === 'approx_text' || Boolean(q.isApprox);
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

                        {q.type === 'approx_text' || (q.type === 'approx' && !(q.options && q.options.length)) ? (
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
                      </div>

                      {q.type === 'approx' && !(q.options && q.options.length) ? (
                        <input
                          type="number"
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

                      {q.type === 'approx' && (() => {
                        const approxRows = picks
                          .filter((p) => p.raceId === editingRaceId)
                          .map((p) => {
                            const meta = usersMeta.find((u) => u.id === p.userId);
                            const rawVal = p.answers?.[q.id] ?? '';
                            const numVal = Number(rawVal);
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
                              sentAt: Number(p.createdAt || p.updatedAt || 0),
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
                  ))}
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
                <div className="bg-[#0b0b0d] border border-sky-500/40 rounded-xl p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                        Sprint
                      </span>
                      <div>
                        <h3 className="text-xs font-black uppercase text-sky-300">
                          GP específico de Sprint (Bonus y Resultados)
                        </h3>
                        <p className="text-[11px] text-zinc-400">
                          Elegí un GP con formato Sprint para cargarle preguntas bonus propias o resultados oficiales.
                        </p>
                      </div>
                    </div>

                    <select
                      value={editingSprintRaceId}
                      onChange={(e) => setEditingSprintRaceId(e.target.value)}
                      className="bg-[#141418] border border-sky-500/50 rounded-lg px-3 py-2 text-sm text-white min-w-[230px]"
                    >
                      {races.filter((r) => Boolean(r.hasSprint)).length === 0 ? (
                        <option value="">No hay GPs con Sprint activado</option>
                      ) : (
                        races
                          .filter((r) => Boolean(r.hasSprint))
                          .map((r) => (
                            <option key={r.id} value={r.id}>
                              R{Number(r.round) || 1} • {r.name}
                            </option>
                          ))
                      )}
                    </select>
                  </div>

                  {(() => {
                    const activeSprintRace = races.find((r) => r.id === editingSprintRaceId);
                    if (!activeSprintRace) {
                      return (
                        <p className="text-xs text-zinc-500">
                          Marcá algún GP como &quot;Formato Sprint&quot; en Carreras y Sesiones para editarlo acá.
                        </p>
                      );
                    }

                    const gpBonusList = Array.isArray(activeSprintRace.sprintQuestions)
                      ? activeSprintRace.sprintQuestions
                      : [];
                    const gpDraft = sprintRaceBonusDrafts[activeSprintRace.id] || {
                      label: '',
                      points: 1,
                      answerType: 'text',
                      optionsText: '',
                    };
                    const allSprintQuestionsForRace = [
                      ...sprintOnlyQuestions,
                      ...gpBonusList,
                    ];

                    return (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {allSprintQuestionsForRace.map((sq) => (
                            <div
                              key={sq.id}
                              className="bg-[#141418] border border-zinc-800 rounded-lg p-3 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-bold text-white flex flex-wrap items-center gap-1.5">
                                  <span>{sq.label}</span>
                                  {gpBonusList.some((b) => b.id === sq.id) && (
                                    <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold uppercase">
                                      Bonus GP
                                    </span>
                                  )}
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="text-[11px] font-bold text-sky-300">
                                    +{sq.points || 1} pts
                                  </span>
                                  {gpBonusList.some((b) => b.id === sq.id) && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveSprintRaceBonusQuestion(
                                          activeSprintRace.id,
                                          sq.id
                                        )
                                      }
                                      className="p-1 rounded bg-zinc-800 hover:bg-red-900 text-zinc-300"
                                      title="Eliminar bonus de este GP"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {sq.type === 'approx_text' ||
                              (sq.type === 'approx' && !(sq.options && sq.options.length)) ? (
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
                                  {(sq.options && sq.options.length
                                    ? sq.options
                                    : DRIVERS_2027
                                  ).map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          ))}
                        </div>

                        <div className="bg-[#141418] border border-dashed border-sky-400/60 rounded-xl p-3.5 space-y-2.5">
                          <h4 className="text-xs font-black uppercase text-sky-300">
                            Agregar pregunta bonus solo para {activeSprintRace.name}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <input
                              type="text"
                              value={gpDraft.label}
                              onChange={(e) =>
                                setSprintRaceBonusDrafts((prev) => ({
                                  ...prev,
                                  [activeSprintRace.id]: {
                                    ...gpDraft,
                                    label: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Ej: ¿Quién hará la vuelta rápida en esta Sprint?"
                              className="sm:col-span-6 bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                            <input
                              type="number"
                              min="1"
                              value={gpDraft.points}
                              onChange={(e) =>
                                setSprintRaceBonusDrafts((prev) => ({
                                  ...prev,
                                  [activeSprintRace.id]: {
                                    ...gpDraft,
                                    points: Number(e.target.value),
                                  },
                                }))
                              }
                              placeholder="Pts"
                              className="sm:col-span-2 bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                            <select
                              value={gpDraft.answerType || 'text'}
                              onChange={(e) =>
                                setSprintRaceBonusDrafts((prev) => ({
                                  ...prev,
                                  [activeSprintRace.id]: {
                                    ...gpDraft,
                                    answerType: e.target.value,
                                  },
                                }))
                              }
                              className="sm:col-span-4 bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-sky-300"
                            >
                              <option value="drivers">Lista de pilotos</option>
                              <option value="teams">Lista de equipos</option>
                              <option value="numbers_1_22">Lista de números (1 al 22)</option>
                              <option value="text">Texto libre</option>
                            </select>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={gpDraft.optionsText}
                              onChange={(e) =>
                                setSprintRaceBonusDrafts((prev) => ({
                                  ...prev,
                                  [activeSprintRace.id]: {
                                    ...gpDraft,
                                    optionsText: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Opciones opcionales separadas por coma (vacío = texto libre)"
                              className="flex-1 bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                            <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0b0b0d] border border-amber-400/60 text-xs font-bold text-amber-300 cursor-pointer whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={Boolean(gpDraft.isApprox)}
                                onChange={(e) =>
                                  setSprintRaceBonusDrafts((prev) => ({
                                    ...prev,
                                    [activeSprintRace.id]: {
                                      ...gpDraft,
                                      isApprox: e.target.checked,
                                    },
                                  }))
                                }
                                className="accent-amber-400"
                              />
                              Aproximación
                            </label>
                            <button
                              type="button"
                              onClick={() => handleAddSprintRaceBonusQuestion(activeSprintRace.id)}
                              className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-black flex items-center justify-center gap-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Agregar Bonus GP
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleSaveSprintRaceResults}
                          className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-black"
                        >
                          Guardar Resultados Sprint de {activeSprintRace.name}
                        </button>
                      </div>
                    );
                  })()}
                </div>

                <div className="space-y-3 pt-2 border-t border-zinc-800">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                      Sprint
                    </span>
                    <h4 className="text-xs font-black uppercase text-sky-300">
                      Preguntas de la Carrera Sprint
                    </h4>
                  </div>

                  {sprintOnlyQuestions.map((sq, idx) => (
                    <div
                      key={sq.id}
                      className={`flex flex-wrap items-center gap-3 bg-[#0b0b0d] rounded-lg p-3 ${
                        sq.type === 'approx' || sq.type === 'approx_text'
                          ? 'border-2 border-amber-400'
                          : 'border border-sky-500/30'
                      }`}
                    >
                      <input
                        type="text"
                        value={sq.label}
                        onChange={(e) => {
                          const next = [...sprintExtraTemplate];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setSprintExtraTemplate(next);
                        }}
                        className="flex-1 min-w-[200px] bg-[#141418] border border-zinc-700 rounded px-3 py-1.5 text-sm text-white"
                      />
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-sky-400/20 text-sky-300 border border-sky-500/40">
                        {sq.type === 'approx_text'
                          ? 'Aprox. texto libre'
                          : sq.type === 'approx'
                          ? 'Aproximación'
                          : sq.type === 'choice'
                          ? (sq.options || []).join(' / ') || 'Opción'
                          : 'Pilotos'}
                      </span>
                      <input
                        type="number"
                        value={sq.points}
                        onChange={(e) => {
                          const next = [...sprintExtraTemplate];
                          next[idx] = { ...next[idx], points: Number(e.target.value) };
                          setSprintExtraTemplate(next);
                        }}
                        className="w-20 bg-[#141418] border border-zinc-700 rounded px-2.5 py-1.5 text-sm text-white"
                      />
                      {sq.isBonus && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSprintBonusQuestion(sq.id)}
                          className="p-1.5 rounded bg-zinc-800 hover:bg-red-900 text-zinc-300"
                          title="Eliminar bonus Sprint"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="bg-[#0b0b0d] border border-dashed border-sky-400/60 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                      Sprint Bonus
                    </span>
                    <h4 className="text-xs font-black uppercase text-sky-300">
                      Agregar pregunta extra (Bonus) de la Sprint
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={sprintBonusDraft.label}
                      onChange={(e) =>
                        setSprintBonusDraft({ ...sprintBonusDraft, label: e.target.value })
                      }
                      placeholder="Ej: ¿Quién hará la vuelta rápida en la Sprint?"
                      className="sm:col-span-6 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      min="1"
                      value={sprintBonusDraft.points}
                      onChange={(e) =>
                        setSprintBonusDraft({
                          ...sprintBonusDraft,
                          points: Number(e.target.value),
                        })
                      }
                      placeholder="Pts"
                      className="sm:col-span-2 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={sprintBonusDraft.answerType || 'text'}
                      onChange={(e) =>
                        setSprintBonusDraft({ ...sprintBonusDraft, answerType: e.target.value })
                      }
                      className="sm:col-span-4 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-sky-300"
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
                      value={sprintBonusDraft.optionsText}
                      onChange={(e) =>
                        setSprintBonusDraft({ ...sprintBonusDraft, optionsText: e.target.value })
                      }
                      placeholder="Opciones opcionales separadas por coma (vacío = texto libre)"
                      className="flex-1 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141418] border border-amber-400/60 text-xs font-bold text-amber-300 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={Boolean(sprintBonusDraft.isApprox)}
                        onChange={(e) =>
                          setSprintBonusDraft({
                            ...sprintBonusDraft,
                            isApprox: e.target.checked,
                          })
                        }
                        className="accent-amber-400"
                      />
                      Aproximación
                    </label>
                    <button
                      type="button"
                      onClick={handleAddSprintBonusQuestion}
                      className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Agregar Bonus Sprint
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSaveSprintTemplate}
                  className="px-4 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
                >
                  Guardar Plantilla Sprint
                </button>
              </div>
            )}

            {adminSubTab === 'preseason' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black uppercase text-amber-400">
                      Plantilla Exclusiva de Pretemporada
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Estas preguntas aplican solo al prode de pretemporada y no suman a la tabla de carreras.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePreseasonLock}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        preseasonConfig.locked
                          ? 'bg-red-900 text-red-200'
                          : 'bg-emerald-900 text-emerald-200'
                      }`}
                    >
                      {preseasonConfig.locked ? 'Bloqueada (oculta)' : 'Abierta'}
                    </button>
                    <button
                      type="button"
                      onClick={handleTogglePreseasonFinished}
                      className={`px-3 py-1.5 rounded-lg text-xs font-black border transition ${
                        preseasonConfig.finished
                          ? 'bg-white text-zinc-950 border-white'
                          : 'bg-zinc-900 text-white border-zinc-600 hover:bg-white hover:text-zinc-950'
                      }`}
                    >
                      Terminado
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {preseasonTemplate.map((q, idx) => (
                    <div
                      key={q.id}
                      className="flex flex-wrap items-center gap-3 bg-[#0b0b0d] border border-zinc-800 rounded-lg p-3"
                    >
                      <input
                        type="text"
                        value={q.label}
                        onChange={(e) => {
                          const next = [...preseasonTemplate];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setPreseasonTemplate(next);
                        }}
                        className="flex-1 min-w-[200px] bg-[#141418] border border-zinc-700 rounded px-3 py-1.5 text-sm text-white"
                      />
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-500/40">
                        {q.type === 'driver'
                          ? 'Pilotos'
                          : q.type === 'team'
                          ? 'Equipos'
                          : q.type === 'choice'
                          ? (q.options || []).join(' / ') || 'Opción'
                          : 'Texto'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePreseasonQuestion(q.id)}
                        className="p-1.5 rounded bg-zinc-800 hover:bg-red-900 text-zinc-300"
                        title="Eliminar pregunta"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-[#0b0b0d] border border-dashed border-amber-500/50 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-black uppercase text-amber-400">
                    Agregar pregunta de Pretemporada
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={newPreseasonQuestion.label}
                      onChange={(e) =>
                        setNewPreseasonQuestion({ ...newPreseasonQuestion, label: e.target.value })
                      }
                      placeholder="Ej: ¿Quién será el rookie del año?"
                      className="sm:col-span-6 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={newPreseasonQuestion.type}
                      onChange={(e) =>
                        setNewPreseasonQuestion({ ...newPreseasonQuestion, type: e.target.value })
                      }
                      className="sm:col-span-3 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="text">Texto libre</option>
                      <option value="choice">Opciones</option>
                      <option value="driver">Lista de Pilotos</option>
                      <option value="team">Lista de Equipos</option>
                    </select>
                    <input
                      type="text"
                      value={newPreseasonQuestion.optionsText}
                      onChange={(e) =>
                        setNewPreseasonQuestion({
                          ...newPreseasonQuestion,
                          optionsText: e.target.value,
                        })
                      }
                      placeholder="Opciones (coma)"
                      className="sm:col-span-3 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddPreseasonQuestion}
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar Pregunta
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSavePreseasonTemplate}
                  className="px-4 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
                >
                  Guardar Plantilla Pretemporada
                </button>
              </div>
            )}

            {adminSubTab === 'submissions' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0b0b0d] border border-zinc-800 rounded-xl p-4">
                  <div>
                    <h3 className="text-sm font-black uppercase text-amber-400">
                      Registro de Envíos por Carrera
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Orden cronológico del primero al último. Tocá a una persona para ver qué respondió.
                    </p>
                  </div>
                  <select
                    value={submissionsRaceId}
                    onChange={(e) => setSubmissionsRaceId(e.target.value)}
                    className="bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white min-w-[240px]"
                  >
                    <option value="preseason">Pretemporada (antes de Bahréin)</option>
                    {races.map((r) => (
                      <option key={r.id} value={r.id}>
                        R{Number(r.round) || 1} • {r.name} ({formatDateDDMMAA(r.date)})
                      </option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const isPreseason = submissionsRaceId === 'preseason';
                  const activeRace = isPreseason
                    ? null
                    : races.find((r) => r.id === submissionsRaceId) || null;
                  const sourceRows = isPreseason
                    ? preseasonPicks
                    : picks.filter((p) => p.raceId === submissionsRaceId);

                  const orderedRows = sourceRows
                    .map((p) => {
                      const meta = usersMeta.find((u) => u.id === p.userId);
                      const sentAt = Number(p.sentAt || p.updatedAt || 0);
                      const key = p.id || p.userId;
                      return {
                        raw: p,
                        key,
                        nickname:
                          meta?.nickname ||
                          p.email?.split('@')[0] ||
                          `Jugador ${(p.userId || '').slice(0, 5)}`,
                        email: p.email || meta?.email || '-',
                        submissionsCount: Number(p.submissionsCount) || 1,
                        sentAt,
                      };
                    })
                    .sort((a, b) => (a.sentAt || Infinity) - (b.sentAt || Infinity));

                  const selectedRow =
                    orderedRows.find((r) => r.key === selectedSubmissionKey) || null;

                  const raceQuestions = activeRace
                    ? mergeWithDefaultQuestions(activeRace.questions, DEFAULT_QUESTIONS)
                    : [];

                  return (
                    <div className="space-y-4">
                      <div className="overflow-x-auto bg-[#0b0b0d] border border-zinc-800 rounded-xl p-3">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-zinc-800 text-zinc-400 uppercase">
                              <th className="py-2 pr-3">#</th>
                              <th className="py-2 px-3">Jugador</th>
                              <th className="py-2 px-3">Email</th>
                              <th className="py-2 px-3">Envíos</th>
                              <th className="py-2 px-3 text-right">Día y hora</th>
                              <th className="py-2 pl-2 text-right">Acción</th>
                            </tr>
                          </thead>
                          <tbody>
                            {orderedRows.map((row, idx) => {
                              const isSelected = row.key === selectedSubmissionKey;
                              return (
                                <tr
                                  key={row.key}
                                  onClick={() =>
                                    setSelectedSubmissionKey(isSelected ? '' : row.key)
                                  }
                                  className={`border-b border-zinc-800/60 cursor-pointer transition ${
                                    isSelected ? 'bg-amber-500/15' : 'hover:bg-zinc-900/70'
                                  }`}
                                >
                                  <td className="py-2.5 pr-3 font-black text-amber-400">
                                    {idx + 1}
                                  </td>
                                  <td className="py-2.5 px-3 font-bold text-white">
                                    {row.nickname}
                                  </td>
                                  <td className="py-2.5 px-3 text-zinc-400">{row.email}</td>
                                  <td className="py-2.5 px-3 text-zinc-300">
                                    {row.submissionsCount}
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-semibold text-emerald-300">
                                    {formatTimestamp(row.sentAt)}
                                  </td>
                                  <td
                                    className="py-2.5 pl-2 text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeleteConfirmTarget({
                                          kind: isPreseason ? 'preseason' : 'race',
                                          raceId: isPreseason ? '' : submissionsRaceId,
                                          userId: row.raw.userId,
                                          docId: row.raw.id || row.raw.userId,
                                          key: row.key,
                                          nickname: row.nickname,
                                          raceName: isPreseason
                                            ? 'Pretemporada'
                                            : activeRace?.name || 'Carrera',
                                        })
                                      }
                                      className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-red-900 border border-red-700/60 text-red-300 text-[11px] font-bold inline-flex items-center gap-1"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      Borrar
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                            {orderedRows.length === 0 && (
                              <tr>
                                <td colSpan={6} className="py-6 text-center text-zinc-500">
                                  {isPreseason
                                    ? 'Todavía no hay envíos de pretemporada.'
                                    : 'Todavía no hay envíos para esta carrera.'}
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {selectedRow && (
                        <div className="bg-[#0b0b0d] border border-amber-500/50 rounded-xl p-4 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                            <div>
                              <h4 className="text-sm font-black uppercase text-white">
                                Respuestas de {selectedRow.nickname}
                              </h4>
                              <p className="text-xs text-zinc-400">
                                Enviado: {formatTimestamp(selectedRow.sentAt)} • Envíos:{' '}
                                {selectedRow.submissionsCount}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedSubmissionKey('')}
                              className="px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200"
                            >
                              Cerrar
                            </button>
                          </div>

                          {isPreseason ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              {preseasonTemplate.map((q) => {
                                const ans =
                                  selectedRow.raw?.answers?.[q.id] ??
                                  selectedRow.raw?.[q.id] ??
                                  '—';
                                return (
                                  <div
                                    key={q.id}
                                    className="bg-[#141418] border border-zinc-800 rounded-lg p-3 space-y-1"
                                  >
                                    <div className="text-[11px] text-zinc-400">{q.label}</div>
                                    <div className="text-xs font-bold text-white">{ans || '—'}</div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {raceQuestions.map((q) => {
                                  const ans = selectedRow.raw?.answers?.[q.id] ?? '—';
                                  const official = activeRace?.results?.[q.id];
                                  const isHit =
                                    official !== undefined &&
                                    official !== '' &&
                                    ans === official;
                                  return (
                                    <div
                                      key={q.id}
                                      className={`bg-[#141418] border rounded-lg p-3 space-y-1 ${
                                        isHit ? 'border-emerald-500/70' : 'border-zinc-800'
                                      }`}
                                    >
                                      <div className="text-[11px] text-zinc-400">{q.label}</div>
                                      <div className="text-xs font-bold text-white">
                                        {ans || '—'}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {activeRace?.hasSprint && (
                                <div className="space-y-2 pt-2 border-t border-zinc-800">
                                  <div className="text-xs font-black uppercase text-sky-300">
                                    Respuestas Sprint
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {sprintOnlyQuestions.map((sq) => {
                                      const ans =
                                        selectedRow.raw?.sprintAnswers?.[sq.id] ?? '—';
                                      return (
                                        <div
                                          key={sq.id}
                                          className="bg-[#141418] border border-sky-500/30 rounded-lg p-3 space-y-1"
                                        >
                                          <div className="text-[11px] text-zinc-400">
                                            {sq.label}
                                          </div>
                                          <div className="text-xs font-bold text-sky-200">
                                            {ans || '—'}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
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
                    </tr>
                  </thead>
                  <tbody>
                    {usersMeta.map((u) => (
                      <tr key={u.id} className="border-b border-zinc-800/60">
                        <td className="py-2 pr-3 font-bold text-white">{u.nickname || '-'}</td>
                        <td className="py-2 px-3">{u.email || '-'}</td>
                        <td className="py-2 px-3">{u.favoriteTeam || '-'}</td>
                        <td className="py-2 pl-3">{u.favoriteDriver || '-'}</td>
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
