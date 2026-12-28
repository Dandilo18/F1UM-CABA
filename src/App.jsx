import React, { useEffect, useMemo, useState } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import {
  Trophy,
  Flag,
  Calendar,
  Users,
  Shield,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Lock,
  Unlock,
  Award,
  Sparkles,
  FileText,
  ChevronRight,
  AlertTriangle,
  Eye,
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE FIREBASE (CON FALLBACK SEGURO)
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
    apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || 'DEMO_API_KEY',
    authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
    projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || 'demo-project',
    storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || 'demo.appspot.com',
    messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
    appId: import.meta.env?.VITE_FIREBASE_APP_ID || '1:000000000000:web:demo',
  };

  return envConfig;
}

const firebaseConfig = resolveFirebaseConfig();
const appId =
  (typeof __app_id !== 'undefined' && __app_id) ||
  import.meta.env?.VITE_APP_ID ||
  'f1um-caba-2027';

const ADMIN_EMAILS = (
  import.meta.env?.VITE_ADMIN_EMAILS ||
  'admin@f1umcaba.com,dandilo18@gmail.com,daniloydante11@gmail.com'
)
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const firebaseApp = (() => {
  try {
    return getApps().length ? getApp() : initializeApp(firebaseConfig);
  } catch (err) {
    console.error('Error inicializando Firebase:', err);
    return getApps()[0] || null;
  }
})();

const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;

// ============================================================================
// CATÁLOGOS F1 2027
// ============================================================================
const DRIVERS_2027 = [
  'Max Verstappen',
  'Isack Hadjar',
  'Charles Leclerc',
  'Lewis Hamilton',
  'Lando Norris',
  'Oscar Piastri',
  'George Russell',
  'Kimi Antonelli',
  'Fernando Alonso',
  'Lance Stroll',
  'Pierre Gasly',
  'Franco Colapinto',
  'Esteban Ocon',
  'Oliver Bearman',
  'Liam Lawson',
  'Arvid Lindblad',
  'Carlos Sainz',
  'Alex Albon',
  'Nico Hülkenberg',
  'Gabriel Bortoleto',
  'Valtteri Bottas',
  'Sergio Pérez',
];

const TEAMS_2027 = [
  'Red Bull Racing',
  'Ferrari',
  'McLaren',
  'Mercedes',
  'Aston Martin',
  'Alpine',
  'Haas',
  'Racing Bulls',
  'Williams',
  'Audi',
  'Cadillac',
];

const NUMBERS_1_TO_22 = Array.from({ length: 22 }, (_, i) => String(i + 1));

// ============================================================================
// CALENDARIO 2027 (CON SPRINT EN 10 FECHAS)
// ============================================================================
const SPRINT_ROUNDS = new Set([2, 6, 7, 11, 14, 15, 18, 20, 22, 24]);

const INITIAL_CALENDAR_2027 = [
  { round: 1, id: 'gp-01-bahrein', name: 'GP de Bahréin', circuit: 'Sakhir', date: '2027-03-07', locked: false, finished: false },
  { round: 2, id: 'gp-02-arabia', name: 'GP de Arabia Saudita', circuit: 'Jeddah', date: '2027-03-21', locked: false, finished: false },
  { round: 3, id: 'gp-03-australia', name: 'GP de Australia', circuit: 'Albert Park', date: '2027-04-04', locked: false, finished: false },
  { round: 4, id: 'gp-04-china', name: 'GP de China', circuit: 'Shanghái', date: '2027-04-18', locked: false, finished: false },
  { round: 5, id: 'gp-05-japon', name: 'GP de Japón', circuit: 'Suzuka', date: '2027-05-02', locked: false, finished: false },
  { round: 6, id: 'gp-06-miami', name: 'GP de Miami', circuit: 'Miami', date: '2027-05-16', locked: false, finished: false },
  { round: 7, id: 'gp-07-canada', name: 'GP de Canadá', circuit: 'Montreal', date: '2027-05-30', locked: false, finished: false },
  { round: 8, id: 'gp-08-monaco', name: 'GP de Mónaco', circuit: 'Montecarlo', date: '2027-06-13', locked: false, finished: false },
  { round: 9, id: 'gp-09-barcelona', name: 'GP de Barcelona-Cataluña', circuit: 'Barcelona', date: '2027-06-27', locked: false, finished: false },
  { round: 10, id: 'gp-10-austria', name: 'GP de Austria', circuit: 'Spielberg', date: '2027-07-11', locked: false, finished: false },
  { round: 11, id: 'gp-11-gran-bretana', name: 'GP de Gran Bretaña', circuit: 'Silverstone', date: '2027-07-25', locked: false, finished: false },
  { round: 12, id: 'gp-12-belgica', name: 'GP de Bélgica', circuit: 'Spa-Francorchamps', date: '2027-08-08', locked: false, finished: false },
  { round: 13, id: 'gp-13-hungria', name: 'GP de Hungría', circuit: 'Hungaroring', date: '2027-08-22', locked: false, finished: false },
  { round: 14, id: 'gp-14-paises-bajos', name: 'GP de Países Bajos', circuit: 'Zandvoort', date: '2027-09-05', locked: false, finished: false },
  { round: 15, id: 'gp-15-italia', name: 'GP de Italia', circuit: 'Monza', date: '2027-09-19', locked: false, finished: false },
  { round: 16, id: 'gp-16-madrid', name: 'GP de Madrid', circuit: 'IFEMA Madrid', date: '2027-10-03', locked: false, finished: false },
  { round: 17, id: 'gp-17-azerbaiyan', name: 'GP de Azerbaiyán', circuit: 'Bakú', date: '2027-10-17', locked: false, finished: false },
  { round: 18, id: 'gp-18-singapur', name: 'GP de Singapur', circuit: 'Marina Bay', date: '2027-10-31', locked: false, finished: false },
  { round: 19, id: 'gp-19-estados-unidos', name: 'GP de Estados Unidos', circuit: 'Austin', date: '2027-11-14', locked: false, finished: false },
  { round: 20, id: 'gp-20-mexico', name: 'GP de México', circuit: 'Hermanos Rodríguez', date: '2027-11-21', locked: false, finished: false },
  { round: 21, id: 'gp-21-brasil', name: 'GP de Brasil', circuit: 'Interlagos', date: '2027-11-28', locked: false, finished: false },
  { round: 22, id: 'gp-22-las-vegas', name: 'GP de Las Vegas', circuit: 'Las Vegas Strip', date: '2027-12-05', locked: false, finished: false },
  { round: 23, id: 'gp-23-qatar', name: 'GP de Qatar', circuit: 'Lusail', date: '2027-12-12', locked: false, finished: false },
  { round: 24, id: 'gp-24-abu-dhabi', name: 'GP de Abu Dabi', circuit: 'Yas Marina', date: '2027-12-19', locked: false, finished: false },
].map((gp) => ({
  ...gp,
  hasSprint: SPRINT_ROUNDS.has(gp.round),
  questions: [],
  sprintQuestions: [],
  results: {},
  sprintResults: {},
}));

// ============================================================================
// PREGUNTAS POR DEFECTO (CARRERA, SPRINT Y PRETEMPORADA)
// ============================================================================
const DEFAULT_QUESTIONS = [
  { id: 'pole', label: '¿Quién hará la Pole Position?', type: 'driver', points: 2, isBonus: false, isApprox: false },
  { id: 'winner', label: '¿Quién ganará la carrera?', type: 'driver', points: 3, isBonus: false, isApprox: false },
  { id: 'p2', label: '¿Quién terminará 2°?', type: 'driver', points: 2, isBonus: false, isApprox: false },
  { id: 'p3', label: '¿Quién terminará 3°?', type: 'driver', points: 2, isBonus: false, isApprox: false },
  { id: 'fastest_lap', label: '¿Quién marcará la vuelta rápida?', type: 'driver', points: 1, isBonus: false, isApprox: false },
  { id: 'best_team', label: '¿Qué equipo sumará más puntos en el GP?', type: 'team', points: 2, isBonus: false, isApprox: false },
];

const DEFAULT_SPRINT_EXTRA_QUESTIONS = [
  {
    id: 'sprint_pole',
    label: '¿Quién obtendrá la pole position de la Carrera Sprint?',
    type: 'driver',
    points: 1,
    isSprint: true,
    isBonus: false,
    isApprox: false,
  },
  {
    id: 'sprint_winner',
    label: '¿Quién ganara la Carrera Sprint?',
    type: 'driver',
    points: 1,
    isSprint: true,
    isBonus: false,
    isApprox: false,
  },
  {
    id: 'sprint_p8',
    label: '¿Quién será el ultimo en puntuar en la Carrera Sprint? (8° puesto)',
    type: 'driver',
    points: 1,
    isSprint: true,
    isBonus: false,
    isApprox: false,
  },
  {
    id: 'sprint_pitstops',
    label: '¿Cuántas paradas habrá en boxes? (No Stop and Go ni Abandonos) - Respondé con números',
    type: 'approx_text',
    points: 1,
    isSprint: true,
    isBonus: false,
    isApprox: true,
  },
  {
    id: 'sprint_sc_vsc',
    label: '¿Habrá SC/VSC en la Carrera Sprint?',
    type: 'choice',
    options: ['Sí', 'No'],
    points: 1,
    isSprint: true,
    isBonus: false,
    isApprox: false,
  },
];

const DEFAULT_PRESEASON_QUESTIONS = [
  { id: 'pre_wdc', label: 'Campeón Mundial de Pilotos 2027', type: 'driver', points: 10, isApprox: false },
  { id: 'pre_wcc', label: 'Campeón Mundial de Constructores 2027', type: 'team', points: 10, isApprox: false },
  { id: 'pre_best_rookie', label: 'Mejor debutante / revelación 2027', type: 'driver', points: 5, isApprox: false },
  { id: 'pre_first_winner', label: 'Primer ganador de la temporada', type: 'driver', points: 4, isApprox: false },
];

// ============================================================================
// UTILIDADES
// ============================================================================
const isSafetyCarQuestion = (q) => {
  const label = String(q?.label || q?.text || '').trim().toLowerCase();
  const id = String(q?.id || '').trim().toLowerCase();
  return label === '¿habrá safety car?' || id === 'safety_car' || id === 'fixed-safety-car';
};

const isApproxQuestion = (q) =>
  Boolean(q && (q.type === 'approx' || q.type === 'approx_text' || q.isApprox));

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

const formatDateTime = (ts) => {
  if (!ts) return 'Sin registro';
  const date = typeof ts === 'number' ? new Date(ts) : ts?.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return 'Sin registro';
  return date.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

const getSubmissionTimestamp = (pick) => {
  if (!pick) return 0;
  const raw = pick.sentAt ?? pick.updatedAt ?? pick.submittedAt ?? 0;
  if (typeof raw === 'number') return raw;
  if (raw?.toDate) return raw.toDate().getTime();
  const parsed = new Date(raw).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
};

const buildQuestionFromDraft = (draft, prefix = 'bonus', extraFlags = {}) => {
  const answerType = draft.answerType || 'driver';
  const isApprox = Boolean(draft.isApprox) || answerType === 'approx';
  let type = 'driver';
  let options = undefined;

  if (answerType === 'driver') {
    type = 'driver';
  } else if (answerType === 'team') {
    type = 'team';
  } else if (answerType === 'numbers_1_22') {
    type = 'approx';
    options = NUMBERS_1_TO_22;
  } else if (answerType === 'text') {
    type = isApprox ? 'approx_text' : 'text';
  }

  return {
    id: `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label: draft.label.trim(),
    type,
    options,
    points: Math.max(1, Number(draft.points) || 1),
    isBonus: true,
    isApprox,
    ...extraFlags,
  };
};

const getOptionsForQuestion = (q) => {
  if (!q) return [];
  if (q.type === 'driver') return DRIVERS_2027;
  if (q.type === 'team') return TEAMS_2027;
  if (Array.isArray(q.options) && q.options.length > 0) return q.options;
  if (q.type === 'approx') return NUMBERS_1_TO_22;
  return [];
};

const isEmptyAnswer = (val) => val === undefined || val === null || String(val).trim() === '';

const buildApproxSortedAnswers = (questionId, sourcePicks, usersMap) => {
  return sourcePicks
    .map((p) => {
      const rawVal = p.answers?.[questionId];
      const numericMatch = String(rawVal ?? '').match(/-?\d+(\.\d+)?/);
      const numVal = numericMatch ? Number(numericMatch[0]) : Number.POSITIVE_INFINITY;
      return {
        userId: p.userId,
        nickname: usersMap[p.userId]?.nickname || p.nickname || 'Jugador',
        rawVal: isEmptyAnswer(rawVal) ? '—' : String(rawVal),
        numVal: Number.isNaN(numVal) ? Number.POSITIVE_INFINITY : numVal,
        timestamp: getSubmissionTimestamp(p),
      };
    })
    .filter((entry) => entry.rawVal !== '—')
    .sort((a, b) => {
      if (a.numVal !== b.numVal) return a.numVal - b.numVal;
      return a.timestamp - b.timestamp;
    });
};

// ============================================================================
// ERROR BOUNDARY
// ============================================================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Error inesperado' };
  }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary capturó un error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0b0b0d] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#141418] border border-red-500/40 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-black text-red-400">Error en la aplicación</h2>
            <p className="text-sm text-zinc-300">{this.state.message}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
function F1ProdeApp() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authNickname, setAuthNickname] = useState('');
  const [authTeam, setAuthTeam] = useState('');
  const [authDriver, setAuthDriver] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('races'); // races | preseason | leaderboard | admin
  const [adminSubTab, setAdminSubTab] = useState('races'); // races | preseason | sprint | submissions | users

  const [usersMap, setUsersMap] = useState({});
  const [races, setRaces] = useState(INITIAL_CALENDAR_2027);
  const [selectedRaceId, setSelectedRaceId] = useState(INITIAL_CALENDAR_2027[0].id);
  const [picks, setPicks] = useState([]);

  const [preseasonQuestions, setPreseasonQuestions] = useState(DEFAULT_PRESEASON_QUESTIONS);
  const [preseasonResults, setPreseasonResults] = useState({});
  const [preseasonLocked, setPreseasonLocked] = useState(false);
  const [preseasonPicks, setPreseasonPicks] = useState([]);
  const [preseasonDraft, setPreseasonDraft] = useState({});

  const [sprintExtraTemplate, setSprintExtraTemplate] = useState(DEFAULT_SPRINT_EXTRA_QUESTIONS);
  const [selectedSprintRaceId, setSelectedSprintRaceId] = useState(
    INITIAL_CALENDAR_2027.find((g) => g.hasSprint)?.id || INITIAL_CALENDAR_2027[1].id
  );

  const [pickDraft, setPickDraft] = useState({});
  const [missingRaceIds, setMissingRaceIds] = useState({});
  const [missingSprintIds, setMissingSprintIds] = useState({});
  const [missingPreseasonIds, setMissingPreseasonIds] = useState({});

  const [questionsDraft, setQuestionsDraft] = useState([]);
  const [resultsDraft, setResultsDraft] = useState({});
  const [sprintResultsDraft, setSprintResultsDraft] = useState({});
  const [sprintQuestionsDraft, setSprintQuestionsDraft] = useState([]);

  const [gpSprintBonusDraft, setGpSprintBonusDraft] = useState({
    label: '',
    points: 1,
    answerType: 'driver',
    isApprox: false,
  });

  const [submissionsRaceFilter, setSubmissionsRaceFilter] = useState('preseason');
  const [selectedSubmissionKey, setSelectedSubmissionKey] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [toast, setToast] = useState('');
  const [adminToast, setAdminToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const notifyAdmin = (msg) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(''), 3500);
  };

  const isAdmin = useMemo(() => {
    if (!user?.email) return false;
    return ADMIN_EMAILS.includes(user.email.toLowerCase());
  }, [user]);

  // Auth listener
  useEffect(() => {
    if (!auth) {
      setAuthError('No se pudo inicializar Firebase Auth. Revisá las variables de entorno.');
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(
      auth,
      (u) => {
        setUser(u || null);
        setAuthReady(true);
      },
      (err) => {
        console.error('Error en onAuthStateChanged:', err);
        setAuthError('Error verificando sesión.');
        setAuthReady(true);
      }
    );
    return () => unsub();
  }, []);

  // Firestore listeners
  useEffect(() => {
    if (!user || !db) return;

    const onSnapError = (name) => (err) => {
      console.error(`Error en listener Firestore (${name}):`, err);
    };

    const unsubRaces = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'races'),
      (snap) => {
        const map = new Map(INITIAL_CALENDAR_2027.map((g) => [g.id, g]));
        snap.forEach((d) => {
          const data = d.data() || {};
          const base = map.get(d.id) || {
            id: d.id,
            round: data.round || 99,
            name: data.name || d.id,
            circuit: data.circuit || '',
            date: data.date || '',
            hasSprint: Boolean(data.hasSprint),
            locked: false,
            finished: false,
            questions: [],
            sprintQuestions: [],
            results: {},
            sprintResults: {},
          };
          map.set(d.id, {
            ...base,
            ...data,
            questions: Array.isArray(data.questions) ? data.questions : base.questions,
            sprintQuestions: Array.isArray(data.sprintQuestions)
              ? data.sprintQuestions
              : base.sprintQuestions,
            results: data.results || base.results || {},
            sprintResults: data.sprintResults || base.sprintResults || {},
          });
        });
        const list = Array.from(map.values()).sort((a, b) => (a.round || 99) - (b.round || 99));
        setRaces(list);
      },
      onSnapError('races')
    );

    const unsubPicks = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'picks'),
      (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        setPicks(list);
      },
      onSnapError('picks')
    );

    const unsubPreseasonPicks = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'preseasonPicks'),
      (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        setPreseasonPicks(list);
      },
      onSnapError('preseasonPicks')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'users'),
      (snap) => {
        const map = {};
        snap.forEach((d) => {
          map[d.id] = { id: d.id, ...d.data() };
        });
        setUsersMap(map);
      },
      onSnapError('users')
    );

    const unsubPreseasonCfg = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'config', 'preseason'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() || {};
        if (Array.isArray(data.questions) && data.questions.length) {
          setPreseasonQuestions(data.questions);
        }
        if (data.results && typeof data.results === 'object') {
          setPreseasonResults(data.results);
        }
        setPreseasonLocked(Boolean(data.locked));
      },
      onSnapError('config/preseason')
    );

    const unsubSprintCfg = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprint'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() || {};
        if (Array.isArray(data.extraQuestions) && data.extraQuestions.length) {
          const merged = mergeWithDefaultQuestions(
            data.extraQuestions,
            DEFAULT_SPRINT_EXTRA_QUESTIONS
          );
          setSprintExtraTemplate(merged);
        }
      },
      onSnapError('config/sprint')
    );

    return () => {
      unsubRaces();
      unsubPicks();
      unsubPreseasonPicks();
      unsubUsers();
      unsubPreseasonCfg();
      unsubSprintCfg();
    };
  }, [user]);

  const selectedRace = useMemo(
    () => races.find((r) => r.id === selectedRaceId) || races[0],
    [races, selectedRaceId]
  );

  const sprintRaces = useMemo(() => races.filter((r) => r.hasSprint), [races]);

  const selectedSprintRace = useMemo(
    () => sprintRaces.find((r) => r.id === selectedSprintRaceId) || sprintRaces[0],
    [sprintRaces, selectedSprintRaceId]
  );

  const sprintOnlyQuestions = useMemo(() => {
    const base = mergeWithDefaultQuestions(sprintExtraTemplate, DEFAULT_SPRINT_EXTRA_QUESTIONS);
    const gpBonus = Array.isArray(selectedRace?.sprintQuestions)
      ? selectedRace.sprintQuestions
      : [];
    return [...base, ...gpBonus];
  }, [sprintExtraTemplate, selectedRace]);

  // Sincronizar borrador de prode de carrera al cambiar de GP o usuario
  useEffect(() => {
    if (!user || !selectedRace) return;
    const existing = picks.find(
      (p) => p.raceId === selectedRace.id && p.userId === user.uid
    );
    setPickDraft(existing?.answers || {});
    setMissingRaceIds({});
    setMissingSprintIds({});
  }, [user, selectedRace?.id, picks]);

  // Sincronizar borrador de pretemporada
  useEffect(() => {
    if (!user) return;
    const existing = preseasonPicks.find((p) => p.userId === user.uid);
    if (existing?.answers) {
      setPreseasonDraft(existing.answers);
    } else {
      const emptyDraft = {};
      preseasonQuestions.forEach((q) => {
        emptyDraft[q.id] = '';
      });
      setPreseasonDraft(emptyDraft);
    }
    setMissingPreseasonIds({});
  }, [user, preseasonPicks, preseasonQuestions]);

  // Sincronizar borradores de admin al cambiar de GP
  useEffect(() => {
    if (!selectedRace) return;
    setQuestionsDraft(mergeWithDefaultQuestions(selectedRace.questions, DEFAULT_QUESTIONS));
    setResultsDraft(selectedRace.results || {});
    setSprintResultsDraft(selectedRace.sprintResults || {});
  }, [selectedRace?.id, selectedRace?.questions, selectedRace?.results, selectedRace?.sprintResults]);

  // Sincronizar preguntas bonus del GP Sprint seleccionado
  useEffect(() => {
    if (!selectedSprintRace) return;
    setSprintQuestionsDraft(
      Array.isArray(selectedSprintRace.sprintQuestions) ? selectedSprintRace.sprintQuestions : []
    );
    setSprintResultsDraft(selectedSprintRace.sprintResults || {});
  }, [selectedSprintRace?.id, selectedSprintRace?.sprintQuestions, selectedSprintRace?.sprintResults]);

  // ==========================================================================
  // AUTH
  // ==========================================================================
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (!auth || !db) {
        throw new Error('Firebase no está inicializado. Revisá las variables VITE_FIREBASE_*.');
      }
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
        const nickname = authNickname.trim() || authEmail.split('@')[0];
        await updateProfile(cred.user, { displayName: nickname });
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'users', cred.user.uid),
          {
            uid: cred.user.uid,
            email: authEmail.trim().toLowerCase(),
            nickname,
            favoriteTeam: authTeam || '',
            favoriteDriver: authDriver || '',
            createdAt: Date.now(),
          },
          { merge: true }
        );
      }
    } catch (err) {
      console.error(err);
      setAuthError(err?.message || 'Error al autenticar.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (auth) await signOut(auth);
  };

  // ==========================================================================
  // GUARDAR PRODES (CON VALIDACIÓN OBLIGATORIA Y REEMPLAZO DE HORARIO)
  // ==========================================================================
  const handleSaveRacePick = async (e) => {
    e.preventDefault();
    if (!user || !selectedRace || !db) return;
    if (selectedRace.locked || selectedRace.finished) {
      showToast('Este prode está cerrado.');
      return;
    }

    const raceQs = mergeWithDefaultQuestions(selectedRace.questions, DEFAULT_QUESTIONS);
    const nextMissingRace = {};
    raceQs.forEach((q) => {
      if (isEmptyAnswer(pickDraft[q.id])) nextMissingRace[q.id] = true;
    });

    const nextMissingSprint = {};
    if (selectedRace.hasSprint) {
      sprintOnlyQuestions.forEach((sq) => {
        if (isEmptyAnswer(pickDraft[sq.id])) nextMissingSprint[sq.id] = true;
      });
    }

    setMissingRaceIds(nextMissingRace);
    setMissingSprintIds(nextMissingSprint);

    if (Object.keys(nextMissingRace).length > 0 || Object.keys(nextMissingSprint).length > 0) {
      showToast('Te faltó responder preguntas obligatorias (marcadas en rojo).');
      return;
    }

    try {
      const pickDocId = `${selectedRace.id}__${user.uid}`;
      const existing = picks.find(
        (p) => p.id === pickDocId || (p.raceId === selectedRace.id && p.userId === user.uid)
      );
      const now = Date.now();
      const nickname =
        usersMap[user.uid]?.nickname || user.displayName || user.email?.split('@')[0] || 'Jugador';

      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'picks', pickDocId), {
        raceId: selectedRace.id,
        userId: user.uid,
        nickname,
        email: user.email || '',
        answers: pickDraft,
        sentAt: now,
        updatedAt: now,
        submissionsCount: (existing?.submissionsCount || 0) + 1,
      });

      showToast(
        existing
          ? 'Prode actualizado: se reemplazó el envío anterior con la nueva fecha y hora.'
          : 'Prode enviado correctamente.'
      );
    } catch (err) {
      console.error(err);
      showToast('Error al guardar el prode.');
    }
  };

  const handleSavePreseasonPick = async (e) => {
    e.preventDefault();
    if (!user || !db) return;
    if (preseasonLocked) {
      showToast('El prode de pretemporada está cerrado.');
      return;
    }

    const nextMissing = {};
    preseasonQuestions.forEach((q) => {
      if (isEmptyAnswer(preseasonDraft[q.id])) nextMissing[q.id] = true;
    });
    setMissingPreseasonIds(nextMissing);

    if (Object.keys(nextMissing).length > 0) {
      showToast('Te faltó responder preguntas de pretemporada (marcadas en rojo).');
      return;
    }

    try {
      const existing = preseasonPicks.find((p) => p.userId === user.uid);
      const now = Date.now();
      const nickname =
        usersMap[user.uid]?.nickname || user.displayName || user.email?.split('@')[0] || 'Jugador';

      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'preseasonPicks', user.uid), {
        userId: user.uid,
        nickname,
        email: user.email || '',
        answers: preseasonDraft,
        sentAt: now,
        updatedAt: now,
        submissionsCount: (existing?.submissionsCount || 0) + 1,
      });

      showToast(
        existing
          ? 'Pretemporada actualizada: se reemplazó el envío anterior con la nueva hora.'
          : 'Pretemporada enviada correctamente.'
      );
    } catch (err) {
      console.error(err);
      showToast('Error al guardar pretemporada.');
    }
  };

  // ==========================================================================
  // BORRAR PRODE (CON CONFIRMACIÓN PREVIA)
  // ==========================================================================
  const confirmDeleteSubmission = async () => {
    if (!pendingDelete || !db) return;
    const { scope, raceId, userId } = pendingDelete;
    try {
      if (scope === 'preseason') {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'preseasonPicks', userId));
        showToast('Prode de pretemporada eliminado.');
      } else {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'picks', `${raceId}__${userId}`));
        showToast('Prode de carrera eliminado.');
      }
      setSelectedSubmissionKey(null);
    } catch (err) {
      console.error(err);
      showToast('Error al borrar el prode.');
    } finally {
      setPendingDelete(null);
    }
  };

  // ==========================================================================
  // ADMIN ACCIONES
  // ==========================================================================
  const handleToggleRaceLock = async (race) => {
    if (!isAdmin || !db) return;
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id),
      { locked: !race.locked },
      { merge: true }
    );
    notifyAdmin(`${race.name}: ${!race.locked ? 'cerrado' : 'abierto'}.`);
  };

  const handleSaveRaceQuestionsAndResults = async () => {
    if (!isAdmin || !selectedRace || !db) return;
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'races', selectedRace.id),
      {
        questions: questionsDraft,
        results: resultsDraft,
        sprintResults: sprintResultsDraft,
      },
      { merge: true }
    );
    notifyAdmin(`Guardado ${selectedRace.name}.`);
  };

  const handleAddGpSprintBonus = async () => {
    if (!isAdmin || !selectedSprintRace || !db || !gpSprintBonusDraft.label.trim()) return;
    const newQ = buildQuestionFromDraft(gpSprintBonusDraft, 'gp_sprint_bonus', { isSprint: true });
    const next = [...sprintQuestionsDraft, newQ];
    setSprintQuestionsDraft(next);
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'races', selectedSprintRace.id),
      { sprintQuestions: next },
      { merge: true }
    );
    setGpSprintBonusDraft({ label: '', points: 1, answerType: 'driver', isApprox: false });
    notifyAdmin(`Bonus Sprint guardado en ${selectedSprintRace.name}.`);
  };

  const handleRemoveGpSprintBonus = async (qId) => {
    if (!isAdmin || !selectedSprintRace || !db) return;
    const next = sprintQuestionsDraft.filter((q) => q.id !== qId);
    setSprintQuestionsDraft(next);
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'races', selectedSprintRace.id),
      { sprintQuestions: next },
      { merge: true }
    );
    notifyAdmin('Bonus eliminado del GP Sprint.');
  };

  const handleSaveGpSprintConfig = async () => {
    if (!isAdmin || !selectedSprintRace || !db) return;
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'races', selectedSprintRace.id),
      {
        sprintQuestions: sprintQuestionsDraft,
        sprintResults: sprintResultsDraft,
      },
      { merge: true }
    );
    notifyAdmin(`Guardado Sprint de ${selectedSprintRace.name}.`);
  };

  const handleSavePreseasonConfig = async () => {
    if (!isAdmin || !db) return;
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'config', 'preseason'),
      {
        questions: preseasonQuestions,
        results: preseasonResults,
        locked: preseasonLocked,
      },
      { merge: true }
    );
    notifyAdmin('Configuración de pretemporada guardada.');
  };

  // ==========================================================================
  // TABLA DE POSICIONES
  // ==========================================================================
  const leaderboard = useMemo(() => {
    const scoreMap = new Map();
    const ensureUser = (uid, nickname) => {
      if (!scoreMap.has(uid)) {
        scoreMap.set(uid, {
          userId: uid,
          nickname: usersMap[uid]?.nickname || nickname || 'Jugador',
          points: 0,
          picksCount: 0,
        });
      }
      return scoreMap.get(uid);
    };

    preseasonPicks.forEach((p) => {
      const entry = ensureUser(p.userId, p.nickname);
      let pts = 0;
      preseasonQuestions.forEach((q) => {
        const official = preseasonResults?.[q.id];
        if (official && p.answers?.[q.id] === official) {
          pts += Number(q.points) || 0;
        }
      });
      entry.points += pts;
    });

    races.forEach((r) => {
      const racePicks = picks.filter((p) => p.raceId === r.id);
      const raceQs = mergeWithDefaultQuestions(r.questions, DEFAULT_QUESTIONS);
      const sprintQs = [
        ...mergeWithDefaultQuestions(sprintExtraTemplate, DEFAULT_SPRINT_EXTRA_QUESTIONS),
        ...(Array.isArray(r.sprintQuestions) ? r.sprintQuestions : []),
      ];

      racePicks.forEach((p) => {
        const entry = ensureUser(p.userId, p.nickname);
        entry.picksCount += 1;
        let pts = 0;
        raceQs.forEach((q) => {
          const official = r.results?.[q.id];
          if (official && p.answers?.[q.id] === official) {
            pts += Number(q.points) || 0;
          }
        });
        if (r.hasSprint) {
          sprintQs.forEach((sq) => {
            const official = r.sprintResults?.[sq.id];
            if (official && p.answers?.[sq.id] === official) {
              pts += Number(sq.points) || 0;
            }
          });
        }
        entry.points += pts;
      });
    });

    return Array.from(scoreMap.values()).sort((a, b) => b.points - a.points);
  }, [usersMap, preseasonPicks, preseasonQuestions, preseasonResults, races, picks, sprintExtraTemplate]);

  // ==========================================================================
  // ENVÍOS ORDENADOS CRONOLÓGICAMENTE
  // ==========================================================================
  const orderedSubmissions = useMemo(() => {
    if (submissionsRaceFilter === 'preseason') {
      return [...preseasonPicks]
        .sort((a, b) => getSubmissionTimestamp(a) - getSubmissionTimestamp(b))
        .map((p) => ({
          key: `preseason__${p.userId}`,
          scope: 'preseason',
          raceId: null,
          userId: p.userId,
          nickname: usersMap[p.userId]?.nickname || p.nickname || 'Jugador',
          email: p.email || usersMap[p.userId]?.email || '',
          timestamp: getSubmissionTimestamp(p),
          submissionsCount: p.submissionsCount || 1,
          answers: p.answers || {},
        }));
    }

    return picks
      .filter((p) => p.raceId === submissionsRaceFilter)
      .sort((a, b) => getSubmissionTimestamp(a) - getSubmissionTimestamp(b))
      .map((p) => ({
        key: `${p.raceId}__${p.userId}`,
        scope: 'race',
        raceId: p.raceId,
        userId: p.userId,
        nickname: usersMap[p.userId]?.nickname || p.nickname || 'Jugador',
        email: p.email || usersMap[p.userId]?.email || '',
        timestamp: getSubmissionTimestamp(p),
        submissionsCount: p.submissionsCount || 1,
        answers: p.answers || {},
      }));
  }, [submissionsRaceFilter, preseasonPicks, picks, usersMap]);

  const selectedSubmission = useMemo(
    () => orderedSubmissions.find((s) => s.key === selectedSubmissionKey) || null,
    [orderedSubmissions, selectedSubmissionKey]
  );

  // ==========================================================================
  // PANTALLA DE LOGIN / REGISTRO
  // ==========================================================================
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0b0b0d] text-white flex items-center justify-center">
        Cargando F1UM CABA...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0b0b0d] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#141418] border border-zinc-800 rounded-2xl p-6 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E10600] flex items-center justify-center font-black">
              F1
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight">F1UM CABA</h1>
              <p className="text-xs text-zinc-400">Prode Temporada 2027</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-[#0b0b0d] p-1 rounded-xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`py-2 rounded-lg text-xs font-bold ${
                authMode === 'login' ? 'bg-[#E10600] text-white' : 'text-zinc-400'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`py-2 rounded-lg text-xs font-bold ${
                authMode === 'register' ? 'bg-[#E10600] text-white' : 'text-zinc-400'
              }`}
            >
              Registrarse
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {authMode === 'register' && (
              <>
                <input
                  type="text"
                  required
                  placeholder="Apodo / Nombre"
                  value={authNickname}
                  onChange={(e) => setAuthNickname(e.target.value)}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm"
                />
                <select
                  value={authTeam}
                  onChange={(e) => setAuthTeam(e.target.value)}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm"
                >
                  <option value="">Equipo favorito (opcional)</option>
                  {TEAMS_2027.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={authDriver}
                  onChange={(e) => setAuthDriver(e.target.value)}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm"
                >
                  <option value="">Piloto favorito (opcional)</option>
                  {DRIVERS_2027.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </>
            )}

            <input
              type="email"
              required
              placeholder="Correo electrónico"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              placeholder="Contraseña"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm"
            />

            {authError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl bg-[#E10600] hover:bg-red-600 font-bold text-sm disabled:opacity-60"
            >
              {authLoading ? 'Procesando...' : authMode === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // APP PRINCIPAL
  // ==========================================================================
  const myCurrentRacePick = picks.find(
    (p) => p.raceId === selectedRace?.id && p.userId === user.uid
  );
  const myPreseasonPick = preseasonPicks.find((p) => p.userId === user.uid);
  const currentRacePicks = selectedRace ? picks.filter((p) => p.raceId === selectedRace.id) : [];
  const currentSprintRacePicks = selectedSprintRace
    ? picks.filter((p) => p.raceId === selectedSprintRace.id)
    : [];

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#141418]/95 backdrop-blur border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#E10600] flex items-center justify-center font-black text-white">
              F1
            </div>
            <div>
              <div className="font-black text-white leading-none">F1UM CABA</div>
              <div className="text-[11px] text-zinc-400">
                {usersMap[user.uid]?.nickname || user.displayName || user.email}
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('races')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                activeTab === 'races' ? 'bg-[#E10600] text-white' : 'bg-[#0b0b0d] text-zinc-300'
              }`}
            >
              <Flag className="w-3.5 h-3.5" /> Carreras
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preseason')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                activeTab === 'preseason'
                  ? 'bg-[#E10600] text-white'
                  : 'bg-[#0b0b0d] text-zinc-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Pretemporada
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leaderboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                activeTab === 'leaderboard'
                  ? 'bg-[#E10600] text-white'
                  : 'bg-[#0b0b0d] text-zinc-300'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> Posiciones
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  activeTab === 'admin'
                    ? 'bg-amber-400 text-zinc-950'
                    : 'bg-[#0b0b0d] text-amber-300 border border-amber-400/30'
                }`}
              >
                <Shield className="w-3.5 h-3.5" /> Admin
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" /> Salir
            </button>
          </nav>
        </div>
      </header>

      {toast && (
        <div className="max-w-7xl mx-auto px-4 pt-3">
          <div className="bg-[#141418] border border-[#E10600] text-white text-xs font-bold px-4 py-2.5 rounded-xl">
            {toast}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* ================================================================ */}
        {/* TAB: CARRERAS                                                    */}
        {/* ================================================================ */}
        {activeTab === 'races' && selectedRace && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <aside className="lg:col-span-3 bg-[#141418] border border-zinc-800 rounded-2xl p-3 space-y-1 max-h-[75vh] overflow-y-auto">
              {races.map((r) => {
                const active = r.id === selectedRace.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRaceId(r.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#E10600] text-white font-bold'
                        : 'hover:bg-zinc-800/70 text-zinc-300'
                    }`}
                  >
                    <span className="truncate">
                      R{r.round} · {r.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {r.hasSprint && (
                        <span className="px-1.5 py-0.5 rounded bg-sky-400/20 text-sky-300 text-[9px] font-black">
                          SPRINT
                        </span>
                      )}
                      {r.locked && <Lock className="w-3 h-3 opacity-80" />}
                    </div>
                  </button>
                );
              })}
            </aside>

            <section className="lg:col-span-9 space-y-4">
              <form
                onSubmit={handleSaveRacePick}
                className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                  <div>
                    <div className="text-xs text-zinc-400 flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" /> {selectedRace.date} ·{' '}
                      {selectedRace.circuit}
                    </div>
                    <h2 className="text-xl font-black text-white">{selectedRace.name}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {myCurrentRacePick && (
                      <span className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                        Enviado: {formatDateTime(getSubmissionTimestamp(myCurrentRacePick))}
                      </span>
                    )}
                    {myCurrentRacePick && !selectedRace.locked && !selectedRace.finished && (
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({
                            scope: 'race',
                            raceId: selectedRace.id,
                            userId: user.uid,
                            label: `tu prode de ${selectedRace.name}`,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Borrar mi prode
                      </button>
                    )}
                  </div>
                </div>

                {/* Preguntas de Carrera */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                  {mergeWithDefaultQuestions(selectedRace.questions, DEFAULT_QUESTIONS).map((q) => {
                    const isApprox = isApproxQuestion(q);
                    const isReadOnly = Boolean(selectedRace.locked || selectedRace.finished);
                    const isMissing = Boolean(missingRaceIds[q.id]);
                    const options = getOptionsForQuestion(q);

                    return (
                      <div
                        key={q.id}
                        className={`bg-[#0b0b0d] rounded-xl p-4 flex flex-col justify-between gap-3 ${
                          isMissing
                            ? 'border-2 border-red-500 ring-2 ring-red-500/30'
                            : isApprox
                            ? 'border-2 border-amber-400'
                            : 'border border-zinc-800'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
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
                        </div>

                        {q.type === 'approx_text' ||
                        q.type === 'text' ||
                        (isApprox && options.length === 0) ? (
                          <input
                            type="text"
                            disabled={isReadOnly}
                            value={pickDraft[q.id] ?? ''}
                            onChange={(e) => {
                              setPickDraft({ ...pickDraft, [q.id]: e.target.value });
                              if (missingRaceIds[q.id]) {
                                setMissingRaceIds((prev) => ({ ...prev, [q.id]: false }));
                              }
                            }}
                            placeholder="Escribí tu respuesta..."
                            className={`w-full bg-[#141418] border rounded-lg px-3 py-2 text-sm text-white disabled:opacity-70 ${
                              isMissing ? 'border-red-500' : 'border-zinc-700'
                            }`}
                          />
                        ) : (
                          <select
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
                            <option value="">Seleccionar opción...</option>
                            {options.map((opt) => (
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

                {/* Preguntas de Sprint */}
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
                        const isApprox = isApproxQuestion(sq);
                        const isReadOnly = Boolean(selectedRace.locked || selectedRace.finished);
                        const isMissing = Boolean(missingSprintIds[sq.id]);
                        const options = getOptionsForQuestion(sq);

                        return (
                          <div
                            key={sq.id}
                            className={`bg-[#0b0b0d] rounded-xl p-4 flex flex-col justify-between gap-3 ${
                              isMissing
                                ? 'border-2 border-red-500 ring-2 ring-red-500/30'
                                : isApprox
                                ? 'border-2 border-amber-400'
                                : 'border border-sky-500/30'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <label className="text-xs font-bold text-white flex flex-wrap items-center gap-1.5 leading-snug">
                                <span>{sq.label}</span>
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
                                {sq.isBonus && (
                                  <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold uppercase">
                                    Bonus
                                  </span>
                                )}
                              </label>
                              <span className="text-[11px] font-bold text-sky-300 whitespace-nowrap shrink-0">
                                +{sq.points} pts
                              </span>
                            </div>

                            {sq.type === 'approx_text' ||
                            sq.type === 'text' ||
                            (isApprox && options.length === 0) ? (
                              <input
                                type="text"
                                disabled={isReadOnly}
                                value={pickDraft[sq.id] ?? ''}
                                onChange={(e) => {
                                  setPickDraft({ ...pickDraft, [sq.id]: e.target.value });
                                  if (missingSprintIds[sq.id]) {
                                    setMissingSprintIds((prev) => ({ ...prev, [sq.id]: false }));
                                  }
                                }}
                                placeholder="Escribí tu respuesta..."
                                className={`w-full bg-[#141418] border rounded-lg px-3 py-2 text-sm text-white disabled:opacity-70 ${
                                  isMissing ? 'border-red-500' : 'border-zinc-700'
                                }`}
                              />
                            ) : (
                              <select
                                disabled={isReadOnly}
                                value={pickDraft[sq.id] ?? ''}
                                onChange={(e) => {
                                  setPickDraft({ ...pickDraft, [sq.id]: e.target.value });
                                  if (missingSprintIds[sq.id]) {
                                    setMissingSprintIds((prev) => ({ ...prev, [sq.id]: false }));
                                  }
                                }}
                                className={`w-full bg-[#141418] border rounded-lg px-3 py-2 text-sm text-white disabled:opacity-70 ${
                                  isMissing ? 'border-red-500' : 'border-zinc-700'
                                }`}
                              >
                                <option value="">Seleccionar opción...</option>
                                {options.map((opt) => (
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

                {!selectedRace.locked && !selectedRace.finished && (
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-[#E10600] hover:bg-red-600 text-white font-black text-sm"
                    >
                      {myCurrentRacePick ? 'Actualizar prode' : 'Enviar prode'}
                    </button>
                  </div>
                )}
              </form>
            </section>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB: PRETEMPORADA                                                */}
        {/* ================================================================ */}
        {activeTab === 'preseason' && (
          <form
            onSubmit={handleSavePreseasonPick}
            className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
              <div>
                <h2 className="text-xl font-black text-white">Prode de Pretemporada 2027</h2>
                <p className="text-xs text-zinc-400">
                  Disponible antes de Bahréin. Todas las respuestas son obligatorias.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {myPreseasonPick && (
                  <span className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                    Enviado: {formatDateTime(getSubmissionTimestamp(myPreseasonPick))}
                  </span>
                )}
                {myPreseasonPick && !preseasonLocked && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingDelete({
                        scope: 'preseason',
                        userId: user.uid,
                        label: 'tu prode de pretemporada',
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Borrar mi prode
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {preseasonQuestions.map((q) => {
                const isApprox = isApproxQuestion(q);
                const isMissing = Boolean(missingPreseasonIds[q.id]);
                const options = getOptionsForQuestion(q);

                return (
                  <div
                    key={q.id}
                    className={`bg-[#0b0b0d] rounded-xl p-4 space-y-2.5 ${
                      isMissing
                        ? 'border-2 border-red-500 ring-2 ring-red-500/30'
                        : isApprox
                        ? 'border-2 border-amber-400'
                        : 'border border-zinc-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="text-xs font-bold text-white flex flex-wrap items-center gap-1.5">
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
                      </label>
                      <span className="text-xs font-bold text-amber-300">+{q.points} pts</span>
                    </div>

                    {q.type === 'approx_text' ||
                    q.type === 'text' ||
                    (isApprox && options.length === 0) ? (
                      <input
                        type="text"
                        disabled={preseasonLocked}
                        value={preseasonDraft[q.id] ?? ''}
                        onChange={(e) => {
                          setPreseasonDraft({ ...preseasonDraft, [q.id]: e.target.value });
                          if (missingPreseasonIds[q.id]) {
                            setMissingPreseasonIds((prev) => ({ ...prev, [q.id]: false }));
                          }
                        }}
                        placeholder="Escribí tu respuesta..."
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    ) : (
                      <select
                        disabled={preseasonLocked}
                        value={preseasonDraft[q.id] ?? ''}
                        onChange={(e) => {
                          setPreseasonDraft({ ...preseasonDraft, [q.id]: e.target.value });
                          if (missingPreseasonIds[q.id]) {
                            setMissingPreseasonIds((prev) => ({ ...prev, [q.id]: false }));
                          }
                        }}
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      >
                        <option value="">Seleccionar opción...</option>
                        {options.map((opt) => (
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

            {!preseasonLocked && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#E10600] hover:bg-red-600 text-white font-black text-sm"
                >
                  {myPreseasonPick ? 'Actualizar pretemporada' : 'Enviar pretemporada'}
                </button>
              </div>
            )}
          </form>
        )}

        {/* ================================================================ */}
        {/* TAB: POSICIONES                                                  */}
        {/* ================================================================ */}
        {activeTab === 'leaderboard' && (
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-xl font-black text-white">Tabla de posiciones</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-zinc-400 border-b border-zinc-800">
                    <th className="py-2 pr-4">#</th>
                    <th className="py-2 pr-4">Jugador</th>
                    <th className="py-2 pr-4">Prodes</th>
                    <th className="py-2 text-right">Puntos</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row, idx) => (
                    <tr key={row.userId} className="border-b border-zinc-800/60">
                      <td className="py-2.5 pr-4 font-black text-zinc-400">{idx + 1}</td>
                      <td className="py-2.5 pr-4 font-bold text-white">{row.nickname}</td>
                      <td className="py-2.5 pr-4 text-zinc-400">{row.picksCount}</td>
                      <td className="py-2.5 text-right font-black text-[#E10600]">{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB: ADMIN                                                       */}
        {/* ================================================================ */}
        {activeTab === 'admin' && isAdmin && (
          <div className="space-y-4">
            {adminToast && (
              <div className="bg-amber-400/15 border border-amber-400 text-amber-200 text-xs font-bold px-4 py-2.5 rounded-xl">
                {adminToast}
              </div>
            )}

            <div className="flex flex-wrap gap-2 bg-[#141418] border border-zinc-800 rounded-2xl p-3">
              {[
                { id: 'races', label: 'Plantilla Carrera' },
                { id: 'preseason', label: 'Plantilla Pretemporada' },
                { id: 'sprint', label: 'Plantilla Sprint' },
                { id: 'submissions', label: 'Envíos' },
                { id: 'users', label: 'Usuarios' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAdminSubTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                    adminSubTab === t.id
                      ? 'bg-amber-400 text-zinc-950'
                      : 'bg-[#0b0b0d] text-zinc-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Admin: Plantilla Carrera */}
            {adminSubTab === 'races' && selectedRace && (
              <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <select
                    value={selectedRace.id}
                    onChange={(e) => setSelectedRaceId(e.target.value)}
                    className="bg-[#0b0b0d] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    {races.map((r) => (
                      <option key={r.id} value={r.id}>
                        R{r.round} · {r.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRaceLock(selectedRace)}
                      className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold flex items-center gap-1.5"
                    >
                      {selectedRace.locked ? (
                        <>
                          <Unlock className="w-3.5 h-3.5" /> Abrir prode
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" /> Cerrar prode
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveRaceQuestionsAndResults}
                      className="px-4 py-2 rounded-xl bg-[#E10600] text-white text-xs font-black"
                    >
                      Guardar resultados
                    </button>
                  </div>
                </div>

                {/* Resultados oficiales + listado ordenado en aproximaciones */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {questionsDraft.map((q) => {
                    const isApproxAdmin = isApproxQuestion(q);
                    const options = getOptionsForQuestion(q);
                    const sortedApprox = isApproxAdmin
                      ? buildApproxSortedAnswers(q.id, currentRacePicks, usersMap)
                      : [];

                    return (
                      <div
                        key={q.id}
                        className={`bg-[#0b0b0d] rounded-xl p-3 space-y-2 ${
                          isApproxAdmin ? 'border-2 border-amber-400' : 'border border-zinc-800'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <span>{q.label}</span>
                          {isApproxAdmin && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
                              Aproximación
                            </span>
                          )}
                          {q.isBonus && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold uppercase">
                              Bonus
                            </span>
                          )}
                        </div>
                        {q.type === 'approx_text' ||
                        q.type === 'text' ||
                        (isApproxAdmin && options.length === 0) ? (
                          <input
                            type="text"
                            value={resultsDraft[q.id] ?? ''}
                            onChange={(e) =>
                              setResultsDraft({ ...resultsDraft, [q.id]: e.target.value })
                            }
                            placeholder="Resultado oficial"
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm text-white"
                          />
                        ) : (
                          <select
                            value={resultsDraft[q.id] ?? ''}
                            onChange={(e) =>
                              setResultsDraft({ ...resultsDraft, [q.id]: e.target.value })
                            }
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm text-white"
                          >
                            <option value="">Seleccionar opción...</option>
                            {options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        )}

                        {isApproxAdmin && (
                          <div className="pt-1 border-t border-zinc-800/80 space-y-1">
                            <div className="text-[10px] font-black uppercase text-amber-300">
                              Respuestas ordenadas (número · hora de envío)
                            </div>
                            {sortedApprox.length === 0 ? (
                              <div className="text-[11px] text-zinc-500">Sin respuestas aún.</div>
                            ) : (
                              sortedApprox.map((item, i) => (
                                <div
                                  key={`${q.id}-${item.userId}`}
                                  className="text-[11px] flex items-center justify-between gap-2 text-zinc-200"
                                >
                                  <span>
                                    <strong className="text-amber-300">{i + 1}.</strong>{' '}
                                    {item.nickname}: <strong>{item.rawVal}</strong>
                                  </span>
                                  <span className="text-zinc-400">
                                    {formatDateTime(item.timestamp)}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Admin: Plantilla Pretemporada */}
            {adminSubTab === 'preseason' && (
              <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-black text-white">Plantilla Pretemporada</h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreseasonLocked(!preseasonLocked)}
                      className="px-3 py-2 rounded-xl bg-zinc-800 text-xs font-bold"
                    >
                      {preseasonLocked ? 'Abrir pretemporada' : 'Cerrar pretemporada'}
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePreseasonConfig}
                      className="px-4 py-2 rounded-xl bg-amber-400 text-zinc-950 text-xs font-black"
                    >
                      Guardar pretemporada
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {preseasonQuestions.map((q) => {
                    const isApproxAdmin = isApproxQuestion(q);
                    const options = getOptionsForQuestion(q);
                    const sortedApprox = isApproxAdmin
                      ? buildApproxSortedAnswers(q.id, preseasonPicks, usersMap)
                      : [];
                    return (
                      <div
                        key={q.id}
                        className={`bg-[#0b0b0d] rounded-xl p-3 space-y-2 ${
                          isApproxAdmin ? 'border-2 border-amber-400' : 'border border-zinc-800'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <span>{q.label}</span>
                          {isApproxAdmin && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
                              Aproximación
                            </span>
                          )}
                        </div>
                        {options.length > 0 ? (
                          <select
                            value={preseasonResults[q.id] ?? ''}
                            onChange={(e) =>
                              setPreseasonResults({
                                ...preseasonResults,
                                [q.id]: e.target.value,
                              })
                            }
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white"
                          >
                            <option value="">Seleccionar opción...</option>
                            {options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={preseasonResults[q.id] ?? ''}
                            onChange={(e) =>
                              setPreseasonResults({
                                ...preseasonResults,
                                [q.id]: e.target.value,
                              })
                            }
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white"
                          />
                        )}
                        {isApproxAdmin && (
                          <div className="pt-1 border-t border-zinc-800/80 space-y-1">
                            <div className="text-[10px] font-black uppercase text-amber-300">
                              Respuestas ordenadas (número · hora de envío)
                            </div>
                            {sortedApprox.length === 0 ? (
                              <div className="text-[11px] text-zinc-500">Sin respuestas aún.</div>
                            ) : (
                              sortedApprox.map((item, i) => (
                                <div
                                  key={`${q.id}-${item.userId}`}
                                  className="text-[11px] flex items-center justify-between gap-2 text-zinc-200"
                                >
                                  <span>
                                    <strong className="text-amber-300">{i + 1}.</strong>{' '}
                                    {item.nickname}: <strong>{item.rawVal}</strong>
                                  </span>
                                  <span className="text-zinc-400">
                                    {formatDateTime(item.timestamp)}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Admin: Plantilla Sprint (Bonus SOLO en GP específico) */}
            {adminSubTab === 'sprint' && (
              <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-black text-white">
                      Plantilla Sprint · Bonus por GP específico
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Las preguntas bonus se agregan y guardan únicamente en el GP Sprint
                      seleccionado.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedSprintRace && (
                      <select
                        value={selectedSprintRace.id}
                        onChange={(e) => setSelectedSprintRaceId(e.target.value)}
                        className="bg-[#0b0b0d] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                      >
                        {sprintRaces.map((r) => (
                          <option key={r.id} value={r.id}>
                            R{r.round} · {r.name}
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={handleSaveGpSprintConfig}
                      className="px-4 py-2 rounded-xl bg-sky-400 text-zinc-950 text-xs font-black"
                    >
                      Guardar Sprint GP
                    </button>
                  </div>
                </div>

                {/* Bonus Sprint Específico del GP */}
                {selectedSprintRace && (
                  <div className="bg-[#0b0b0d] border border-amber-400/40 rounded-xl p-4 space-y-3">
                    <div className="text-xs font-black text-amber-300 uppercase">
                      Agregar bonus exclusivo para {selectedSprintRace.name}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        placeholder={`Pregunta bonus para ${selectedSprintRace.name}`}
                        value={gpSprintBonusDraft.label}
                        onChange={(e) =>
                          setGpSprintBonusDraft({ ...gpSprintBonusDraft, label: e.target.value })
                        }
                        className="md:col-span-2 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                      <select
                        value={gpSprintBonusDraft.answerType}
                        onChange={(e) =>
                          setGpSprintBonusDraft({
                            ...gpSprintBonusDraft,
                            answerType: e.target.value,
                          })
                        }
                        className="bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      >
                        <option value="driver">Lista de pilotos</option>
                        <option value="team">Lista de equipos</option>
                        <option value="numbers_1_22">Números del 1 al 22</option>
                        <option value="text">Texto libre</option>
                      </select>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          value={gpSprintBonusDraft.points}
                          onChange={(e) =>
                            setGpSprintBonusDraft({
                              ...gpSprintBonusDraft,
                              points: Number(e.target.value) || 1,
                            })
                          }
                          className="w-20 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddGpSprintBonus}
                          className="flex-1 py-2 rounded-lg bg-amber-400 text-zinc-950 font-black text-xs"
                        >
                          Agregar
                        </button>
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs text-amber-300 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={gpSprintBonusDraft.isApprox}
                        onChange={(e) =>
                          setGpSprintBonusDraft({
                            ...gpSprintBonusDraft,
                            isApprox: e.target.checked,
                          })
                        }
                      />
                      ¿Es pregunta de aproximación?
                    </label>
                  </div>
                )}

                {/* Lista Sprint (Base + Bonus del GP seleccionado) */}
                <div className="space-y-3">
                  {[
                    ...mergeWithDefaultQuestions(
                      sprintExtraTemplate,
                      DEFAULT_SPRINT_EXTRA_QUESTIONS
                    ),
                    ...sprintQuestionsDraft,
                  ].map((sq) => {
                    const isSprintApprox = isApproxQuestion(sq);
                    const isGpBonus = sprintQuestionsDraft.some((g) => g.id === sq.id);
                    const sortedApprox = isSprintApprox
                      ? buildApproxSortedAnswers(sq.id, currentSprintRacePicks, usersMap)
                      : [];
                    const options = getOptionsForQuestion(sq);

                    return (
                      <div
                        key={sq.id}
                        className={`bg-[#0b0b0d] rounded-xl p-3 space-y-2 ${
                          isSprintApprox
                            ? 'border-2 border-amber-400'
                            : 'border border-sky-500/30'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-white">
                            <span>{sq.label}</span>
                            {isSprintApprox && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
                                Aproximación
                              </span>
                            )}
                            {isGpBonus && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold uppercase">
                                Bonus GP
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-sky-300">+{sq.points} pts</span>
                            {isGpBonus && (
                              <button
                                type="button"
                                onClick={() => handleRemoveGpSprintBonus(sq.id)}
                                className="p-1 rounded bg-red-600/20 hover:bg-red-600/30 text-red-300"
                                title="Eliminar bonus del GP"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {options.length > 0 ? (
                          <select
                            value={sprintResultsDraft[sq.id] ?? ''}
                            onChange={(e) =>
                              setSprintResultsDraft({
                                ...sprintResultsDraft,
                                [sq.id]: e.target.value,
                              })
                            }
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                          >
                            <option value="">Resultado oficial Sprint...</option>
                            {options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={sprintResultsDraft[sq.id] ?? ''}
                            onChange={(e) =>
                              setSprintResultsDraft({
                                ...sprintResultsDraft,
                                [sq.id]: e.target.value,
                              })
                            }
                            placeholder="Resultado oficial Sprint..."
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                          />
                        )}

                        {isSprintApprox && (
                          <div className="pt-1 border-t border-zinc-800/80 space-y-1">
                            <div className="text-[10px] font-black uppercase text-amber-300">
                              Respuestas ordenadas (número · hora de envío)
                            </div>
                            {sortedApprox.length === 0 ? (
                              <div className="text-[11px] text-zinc-500">Sin respuestas aún.</div>
                            ) : (
                              sortedApprox.map((item, i) => (
                                <div
                                  key={`${sq.id}-${item.userId}`}
                                  className="text-[11px] flex items-center justify-between gap-2 text-zinc-200"
                                >
                                  <span>
                                    <strong className="text-amber-300">{i + 1}.</strong>{' '}
                                    {item.nickname}: <strong>{item.rawVal}</strong>
                                  </span>
                                  <span className="text-zinc-400">
                                    {formatDateTime(item.timestamp)}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Admin: Envíos */}
            {adminSubTab === 'submissions' && (
              <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-black text-white">
                    Registro cronológico de envíos
                  </h3>
                  <select
                    value={submissionsRaceFilter}
                    onChange={(e) => {
                      setSubmissionsRaceFilter(e.target.value);
                      setSelectedSubmissionKey(null);
                    }}
                    className="bg-[#0b0b0d] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    <option value="preseason">Pretemporada (antes de Bahréin)</option>
                    {races.map((r) => (
                      <option key={r.id} value={r.id}>
                        R{r.round} · {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-zinc-400 border-b border-zinc-800">
                        <th className="py-2 pr-3">#</th>
                        <th className="py-2 pr-3">Jugador</th>
                        <th className="py-2 pr-3">Día y hora</th>
                        <th className="py-2 pr-3">Envíos</th>
                        <th className="py-2 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderedSubmissions.map((sub, i) => {
                        const isSelected = sub.key === selectedSubmissionKey;
                        return (
                          <tr
                            key={sub.key}
                            onClick={() => setSelectedSubmissionKey(sub.key)}
                            className={`border-b border-zinc-800/60 cursor-pointer ${
                              isSelected ? 'bg-amber-400/10' : 'hover:bg-zinc-800/40'
                            }`}
                          >
                            <td className="py-2.5 pr-3 font-bold text-zinc-400">{i + 1}</td>
                            <td className="py-2.5 pr-3 font-bold text-white flex items-center gap-1.5">
                              <Eye className="w-3.5 h-3.5 text-zinc-400" />
                              {sub.nickname}
                            </td>
                            <td className="py-2.5 pr-3 text-zinc-300">
                              {formatDateTime(sub.timestamp)}
                            </td>
                            <td className="py-2.5 pr-3 text-zinc-400">{sub.submissionsCount}</td>
                            <td
                              className="py-2.5 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({
                                    scope: sub.scope,
                                    raceId: sub.raceId,
                                    userId: sub.userId,
                                    label: `el prode de ${sub.nickname}`,
                                  })
                                }
                                className="px-2.5 py-1 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Borrar
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {orderedSubmissions.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-zinc-500">
                            No hay envíos registrados para esta selección.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {selectedSubmission && (
                  <div className="bg-[#0b0b0d] border border-amber-400/40 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-black text-amber-300 uppercase">
                      Respuestas de {selectedSubmission.nickname}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {Object.entries(selectedSubmission.answers || {}).map(([qId, val]) => (
                        <div
                          key={qId}
                          className="bg-[#141418] border border-zinc-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <span className="text-zinc-400 truncate">{qId}</span>
                          <span className="font-bold text-white">{String(val || '—')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Admin: Usuarios */}
            {adminSubTab === 'users' && (
              <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-base font-black text-white">
                  Usuarios registrados ({Object.keys(usersMap).length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.values(usersMap).map((u) => (
                    <div
                      key={u.id}
                      className="bg-[#0b0b0d] border border-zinc-800 rounded-xl p-3 text-xs space-y-1"
                    >
                      <div className="font-bold text-white">{u.nickname || 'Sin apodo'}</div>
                      <div className="text-zinc-400">{u.email}</div>
                      <div className="text-zinc-500">
                        {u.favoriteTeam || 'Sin equipo'} · {u.favoriteDriver || 'Sin piloto'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal de advertencia antes de borrar */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#141418] border border-red-500/50 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-red-400 font-black">
              <AlertTriangle className="w-5 h-5" />
              <span>Advertencia antes de borrar</span>
            </div>
            <p className="text-sm text-zinc-200">
              ¿En serio querés borrar <strong>{pendingDelete.label}</strong>? Esta acción no se
              puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteSubmission}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black"
              >
                Sí, borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <F1ProdeApp />
    </ErrorBoundary>
  );
}
