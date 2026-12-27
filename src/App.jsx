import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Trophy,
  Flag,
  Send,
  Users,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  Plus,
  Trash2,
  Unlock,
  RotateCcw,
  Save,
  AlertCircle,
  Check,
  Clock,
  SlidersHorizontal,
  UserCircle,
  LogOut,
  Mail,
  KeyRound,
  ChevronDown,
  ChevronUp,
  Camera,
} from 'lucide-react';

// --- CONFIGURACIÓN E INICIALIZACIÓN DE FIREBASE ---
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
    : import.meta.env?.VITE_APP_ID || 'prode-f1-default';

// Reemplazá este mail por el tuyo real (en minúsculas) para ser el único Admin
const ADMIN_EMAILS = ['daniloydante11@gmail.com'];

// --- EQUIPOS Y PILOTOS F1 ---
const F1_TEAMS = [
  { id: 'ferrari', name: 'Ferrari', color: '#E8002D', text: 'text-red-400', bg: 'bg-[#E8002D]/15', border: 'border-[#E8002D]/40' },
  { id: 'mclaren', name: 'McLaren', color: '#FF8000', text: 'text-orange-400', bg: 'bg-[#FF8000]/15', border: 'border-[#FF8000]/40' },
  { id: 'redbull', name: 'Red Bull', color: '#3671C6', text: 'text-blue-400', bg: 'bg-[#3671C6]/15', border: 'border-[#3671C6]/40' },
  { id: 'mercedes', name: 'Mercedes', color: '#27F4D2', text: 'text-teal-300', bg: 'bg-[#27F4D2]/15', border: 'border-[#27F4D2]/40' },
  { id: 'astonmartin', name: 'Aston Martin', color: '#229971', text: 'text-emerald-400', bg: 'bg-[#229971]/15', border: 'border-[#229971]/40' },
  { id: 'williams', name: 'Williams', color: '#64C4FF', text: 'text-sky-400', bg: 'bg-[#64C4FF]/15', border: 'border-[#64C4FF]/40' },
  { id: 'alpine', name: 'Alpine', color: '#FF87BC', text: 'text-pink-400', bg: 'bg-[#FF87BC]/15', border: 'border-[#FF87BC]/40' },
  { id: 'rb', name: 'Racing Bulls', color: '#6692FF', text: 'text-indigo-400', bg: 'bg-[#6692FF]/15', border: 'border-[#6692FF]/40' },
  { id: 'haas', name: 'Haas', color: '#B6BABD', text: 'text-zinc-300', bg: 'bg-zinc-500/15', border: 'border-zinc-500/40' },
  { id: 'audi', name: 'Audi / Sauber', color: '#52E252', text: 'text-lime-400', bg: 'bg-[#52E252]/15', border: 'border-[#52E252]/40' },
  { id: 'cadillac', name: 'Cadillac', color: '#EAB308', text: 'text-yellow-400', bg: 'bg-yellow-500/15', border: 'border-yellow-500/40' },
];

const F1_DRIVERS_2026 = [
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

const DEFAULT_TEAM_LINEUPS_2026 = [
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

const NUMBERS_1_TO_22 = Array.from({ length: 22 }, (_, i) => String(i + 1));

const isSafetyCarQuestion = (text = '') =>
  text.trim().toLowerCase() === '¿habrá safety car?';

const buildBaseFixedQuestions = (lineups = DEFAULT_TEAM_LINEUPS_2026) => {
  const allDrivers = lineups.flatMap((l) => l.drivers);
  const allTeams = lineups.map((l) => l.team);

  const driverQuestions = [
    { id: 'fixed-pole', text: '¿Quién obtendrá la pole position?', points: 3 },
    { id: 'fixed-q11', text: '¿Quién quedará 11° en la qualy?', points: 2 },
    { id: 'fixed-q17', text: '¿Quién quedará 17° en la qualy?', points: 2 },
    { id: 'fixed-p1', text: '¿Quién quedará 1° en la carrera?', points: 4 },
    { id: 'fixed-p2', text: '¿Quién quedará 2° en la carrera?', points: 3 },
    { id: 'fixed-p3', text: '¿Quién quedará 3° en la carrera?', points: 2 },
    { id: 'fixed-fl', text: '¿Quién tendrá la vuelta rápida?', points: 1 },
    { id: 'fixed-gain', text: '¿Qué piloto ganará más posiciones desde la largada hasta la 2da vuelta?', points: 1 },
    { id: 'fixed-lose', text: '¿Qué piloto perderá más posiciones desde la largada hasta la 2da vuelta?', points: 1 },
    { id: 'fixed-dotd', text: '¿Qué piloto obtendrá el Driver Of The Day?', points: 1 },
  ].map((q) => ({
    ...q,
    type: 'multiple',
    options: allDrivers,
    isFixed: true,
    group: 'drivers',
  }));

  const teamQuestions = [
    { id: 'fixed-pitstop', text: '¿Qué equipo hará el pitstop más rápido?', points: 1 },
    { id: 'fixed-team-pts', text: '¿Qué equipo hará más puntos entre sus dos pilotos?', points: 1 },
  ].map((q) => ({
    ...q,
    type: 'multiple',
    options: allTeams,
    isFixed: true,
    group: 'teams',
  }));

  const headToHeadQuestions = lineups.map((l) => ({
    id: `fixed-h2h-${l.team.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    text: `¿Qué piloto del equipo ${l.team} quedará por delante en la carrera?`,
    type: 'multiple',
    points: 1,
    options: [
      l.drivers[0],
      l.drivers[1],
      'Ambos abandonan (cuenta DNF, DNS y/o DSQ)',
    ],
    isFixed: true,
    group: 'h2h',
    team: l.team,
  }));

  const approxQuestions = [
    {
      id: 'fixed-dnf-count',
      text: '¿Cuántos abandonos habrán en la carrera? (Aproximación 1 al 22)',
      type: 'aproximacion',
      points: 1,
      options: NUMBERS_1_TO_22,
      isFixed: true,
      group: 'approx',
    },
    {
      id: 'fixed-lapped-count',
      text: '¿Cuántos pilotos quedarán doblados en la carrera? (Aproximación 1 al 22)',
      type: 'aproximacion',
      points: 1,
      options: NUMBERS_1_TO_22,
      isFixed: true,
      group: 'approx',
    },
  ];

  const polemanQuestion = {
    id: 'fixed-poleman-wins',
    text: '¿El poleman ganará la carrera?',
    type: 'multiple',
    points: 1,
    options: ['Sí', 'No'],
    isFixed: true,
    group: 'yesno',
  };

  return [
    ...driverQuestions,
    ...teamQuestions,
    ...headToHeadQuestions,
    ...approxQuestions,
    polemanQuestion,
  ].filter((q) => !isSafetyCarQuestion(q.text));
};

const DEFAULT_SPRINT_EXTRA_QUESTIONS = [
  {
    id: 'sprint-pole',
    text: '¿Quién obtendrá la pole position de la Carrera Sprint?',
    type: 'multiple',
    points: 1,
    options: F1_DRIVERS_2026,
    isFixed: true,
    isSprint: true,
  },
  {
    id: 'sprint-winner',
    text: '¿Quién ganara la Carrera Sprint?',
    type: 'multiple',
    points: 1,
    options: F1_DRIVERS_2026,
    isFixed: true,
    isSprint: true,
  },
  {
    id: 'sprint-p8',
    text: '¿Quién será el ultimo en puntuar en la Carrera Sprint? (8° puesto)',
    type: 'multiple',
    points: 1,
    options: F1_DRIVERS_2026,
    isFixed: true,
    isSprint: true,
  },
  {
    id: 'sprint-pitstops',
    text: '¿Cuántas paradas habrá en boxes? (No Stop and Go ni Abandonos)',
    type: 'aproximacion_text',
    points: 1,
    options: [],
    isFixed: true,
    isSprint: true,
  },
  {
    id: 'sprint-sc-vsc',
    text: '¿Habrá SC/VSC en la Carrera Sprint?',
    type: 'multiple',
    points: 1,
    options: ['Sí', 'No'],
    isFixed: true,
    isSprint: true,
  },
];

const getTeamMeta = (teamName) => {
  if (!teamName) return null;
  return F1_TEAMS.find((t) => t.name.toLowerCase() === teamName.toLowerCase()) || null;
};

const TeamBadge = ({ teamName, compact = false }) => {
  const meta = getTeamMeta(teamName);
  if (!meta) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${meta.bg} ${meta.border} ${meta.text}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />
      {meta.name}
    </span>
  );
};

const UserAvatar = ({ name, photoURL, size = 'md', className = '' }) => {
  const sizeClasses =
    size === 'lg'
      ? 'w-14 h-14 text-lg rounded-2xl'
      : size === 'sm'
      ? 'w-7 h-7 text-[10px] rounded-full'
      : 'w-10 h-10 text-xs rounded-full';

  const initials = (name || 'F1')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (photoURL) {
    return (
      <img
        src={photoURL}
        alt={name || 'Foto de perfil'}
        className={`${sizeClasses} object-cover border border-zinc-700 shrink-0 bg-zinc-900 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses} bg-[#e10600]/20 border border-[#e10600]/40 flex items-center justify-center text-white font-black uppercase shrink-0 ${className}`}
    >
      {initials}
    </div>
  );
};

const compressImageToBase64 = (file, maxSize = 220, quality = 0.78) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const SEED_RACES = [
  {
    id: 'gp-australia-2026',
    name: 'GP de Australia',
    circuit: 'Albert Park, Melbourne',
    date: '2026-03-15',
    status: 'Finalizado',
    hasSprint: false,
    questions: [
      {
        id: 'q-aus-1',
        text: '¿Quién gana la carrera?',
        type: 'multiple',
        points: 5,
        options: ['Lando Norris', 'Max Verstappen', 'Charles Leclerc', 'Oscar Piastri', 'Lewis Hamilton'],
        correctAnswer: 'Lando Norris',
      },
      {
        id: 'q-aus-2',
        text: '¿Quién se queda con la Pole Position?',
        type: 'multiple',
        points: 3,
        options: ['Lando Norris', 'Max Verstappen', 'Charles Leclerc', 'George Russell', 'Oscar Piastri'],
        correctAnswer: 'Lando Norris',
      },
      {
        id: 'q-aus-3',
        text: '¿En qué vuelta sale el primer Safety Car? (0 si no hay)',
        type: 'aproximacion',
        points: 3,
        options: [],
        correctAnswer: '34',
      },
      {
        id: 'q-aus-4',
        text: '¿Cuántos autos terminan la carrera?',
        type: 'aproximacion',
        points: 2,
        options: [],
        correctAnswer: '16',
      },
    ],
    createdAt: 1742000000000,
  },
  {
    id: 'gp-china-2026',
    name: 'GP de China',
    circuit: 'Circuito Internacional de Shanghái',
    date: '2026-03-22',
    status: 'Abierto',
    hasSprint: true,
    questions: [
      {
        id: 'q-chn-1',
        text: '¿Quién gana el GP de China?',
        type: 'multiple',
        points: 5,
        options: ['Max Verstappen', 'Lando Norris', 'Charles Leclerc', 'Lewis Hamilton', 'Oscar Piastri'],
        correctAnswer: '',
      },
      {
        id: 'q-chn-2',
        text: '¿Quién hace la vuelta rápida?',
        type: 'multiple',
        points: 2,
        options: ['Lando Norris', 'Max Verstappen', 'George Russell', 'Charles Leclerc', 'Kimi Antonelli'],
        correctAnswer: '',
      },
      {
        id: 'q-chn-3',
        text: '¿A cuántos segundos termina el 2° del ganador? (Aprox)',
        type: 'aproximacion',
        points: 3,
        options: [],
        correctAnswer: '',
      },
    ],
    createdAt: 1742600000000,
  },
];

const SEED_PREDICTIONS = [
  {
    id: 'gp-australia-2026__fran',
    raceId: 'gp-australia-2026',
    participant: 'Fran',
    userId: 'seed-fran',
    favoriteTeam: 'McLaren',
    favoriteDriver: 'Lando Norris',
    answers: {
      'q-aus-1': 'Lando Norris',
      'q-aus-2': 'Lando Norris',
      'q-aus-3': '32',
      'q-aus-4': '16',
    },
    sprintAnswers: {},
    manualPoints: {
      'q-aus-3': 3,
      'q-aus-4': 2,
    },
    submittedAt: 1741950000000,
  },
];

const normalizeId = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const calculateAnswerScore = (question, answerValue, manualPointsMap = {}) => {
  if (!question) return { points: 0, status: 'none' };

  const hasManual =
    manualPointsMap &&
    Object.prototype.hasOwnProperty.call(manualPointsMap, question.id) &&
    manualPointsMap[question.id] !== '' &&
    manualPointsMap[question.id] !== null &&
    manualPointsMap[question.id] !== undefined;

  if (question.type === 'aproximacion' || question.type === 'aproximacion_text') {
    const pts = hasManual ? Number(manualPointsMap[question.id]) : 0;
    if (!hasManual) return { points: 0, status: 'pending' };
    if (pts >= question.points) return { points: pts, status: 'exact' };
    if (pts > 0) return { points: pts, status: 'partial' };
    return { points: 0, status: 'wrong' };
  }

  if (hasManual) {
    const pts = Number(manualPointsMap[question.id]);
    if (pts >= question.points) return { points: pts, status: 'exact' };
    if (pts > 0) return { points: pts, status: 'partial' };
    return { points: 0, status: 'wrong' };
  }

  if (!question.correctAnswer) {
    return { points: 0, status: 'pending' };
  }

  if (
    answerValue &&
    answerValue.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase()
  ) {
    return { points: Number(question.points) || 0, status: 'exact' };
  }
  return { points: 0, status: 'wrong' };
};

const StatusBadge = ({ status }) => {
  if (status === 'Abierto') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Abierto
      </span>
    );
  }
  if (status === 'Cerrado') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
        <Clock className="w-3 h-3" />
        Cerrado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-700/40 text-zinc-300 border border-zinc-600/40">
      <Flag className="w-3 h-3 text-[#e10600]" />
      Finalizado
    </span>
  );
};

export default function App() {
  const [user, setUser] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [races, setRaces] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seedLoaded, setSeedLoaded] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    email: '',
    password: '',
    name: '',
    favoriteTeam: 'Ferrari',
    favoriteDriver: 'Franco Colapinto',
  });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [profileDraft, setProfileDraft] = useState({
    name: '',
    favoriteTeam: 'Ferrari',
    favoriteDriver: 'Franco Colapinto',
    photoURL: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [activeTab, setActiveTab] = useState('tabla');
  const [toast, setToast] = useState(null);

  const [selectedRaceIdForForm, setSelectedRaceIdForForm] = useState('');
  const [participantName, setParticipantName] = useState('');
  const [formAnswers, setFormAnswers] = useState({});
  const [sprintAnswersDraft, setSprintAnswersDraft] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedRaceIdForResults, setSelectedRaceIdForResults] = useState('');

  const [adminSubTab, setAdminSubTab] = useState('puntuar');
  const [selectedRaceIdForAdmin, setSelectedRaceIdForAdmin] = useState('');
  const [expandedRaceId, setExpandedRaceId] = useState('');

  const [newRace, setNewRace] = useState({
    name: '',
    circuit: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Abierto',
    hasSprint: false,
  });

  const [newQuestionDraft, setNewQuestionDraft] = useState({
    text: '',
    type: 'multiple',
    points: 3,
    optionsText: '',
    category: 'bonus',
  });

  const [teamLineups, setTeamLineups] = useState(DEFAULT_TEAM_LINEUPS_2026);
  const [fixedTemplate, setFixedTemplate] = useState(() =>
    buildBaseFixedQuestions(DEFAULT_TEAM_LINEUPS_2026)
  );
  const [sprintExtraTemplate, setSprintExtraTemplate] = useState(DEFAULT_SPRINT_EXTRA_QUESTIONS);
  const [sprintBonusDraft, setSprintBonusDraft] = useState({
    text: '',
    points: 1,
    isApprox: false,
    optionsText: '',
  });
  const [newFixedDraft, setNewFixedDraft] = useState({
    text: '',
    type: 'multiple',
    points: 3,
    optionsText: '',
  });
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3800);
  };

  // Plantilla Sprint completa: hereda todas las preguntas de carrera (sin Safety Car) + extras de Sprint
  const sprintFullTemplate = useMemo(() => {
    const baseWithoutSafetyCar = fixedTemplate.filter((q) => !isSafetyCarQuestion(q.text));
    return [...baseWithoutSafetyCar, ...sprintExtraTemplate];
  }, [fixedTemplate, sprintExtraTemplate]);

  const seedInitialData = async () => {
    try {
      for (const r of SEED_RACES) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', r.id), r);
      }
      for (const p of SEED_PREDICTIONS) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', p.id), p);
      }
    } catch (err) {
      console.error('Error cargando datos semilla:', err);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => setLoading(false), 5000);
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error al autenticar:', err);
        setLoading(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) setLoading(false);
    });
    return () => {
      clearTimeout(timeoutId);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    const racesRef = collection(db, 'artifacts', appId, 'public', 'data', 'races');
    const predsRef = collection(db, 'artifacts', appId, 'public', 'data', 'predictions');
    const profilesRef = collection(db, 'artifacts', appId, 'public', 'data', 'profiles');

    const unsubRaces = onSnapshot(
      racesRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setRaces(list);
        setLoading(false);

        if (list.length === 0 && !seedLoaded) {
          setSeedLoaded(true);
          seedInitialData();
        }
      },
      (err) => {
        console.error('Error leyendo carreras:', err);
        setLoading(false);
      }
    );

    const unsubPreds = onSnapshot(
      predsRef,
      (snapshot) => {
        setPredictions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error('Error leyendo predicciones:', err)
    );

    const unsubProfiles = onSnapshot(
      profilesRef,
      (snapshot) => {
        setProfiles(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error('Error leyendo perfiles:', err)
    );

    const templateRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions');
    const unsubTemplate = onSnapshot(
      templateRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data?.lineups)) setTeamLineups(data.lineups);
          if (Array.isArray(data?.questions)) {
            setFixedTemplate(data.questions.filter((q) => !isSafetyCarQuestion(q.text)));
          }
          if (Array.isArray(data?.sprintExtras) && data.sprintExtras.length > 0) {
            setSprintExtraTemplate(data.sprintExtras);
          }
        }
      },
      (err) => console.error('Error leyendo plantilla de preguntas fijas:', err)
    );

    return () => {
      unsubRaces();
      unsubPreds();
      unsubProfiles();
      unsubTemplate();
    };
  }, [user]);

  const currentProfile = useMemo(() => {
    if (!user) return null;
    return profiles.find((p) => p.id === user.uid) || null;
  }, [user, profiles]);

  const isRegisteredUser = Boolean(user && !user.isAnonymous);

  const isAdminUser = Boolean(
    isRegisteredUser &&
      user?.email &&
      ADMIN_EMAILS.map((e) => e.trim().toLowerCase()).includes(user.email.trim().toLowerCase())
  );

  useEffect(() => {
    if (activeTab === 'admin' && !isAdminUser) setActiveTab('tabla');
  }, [activeTab, isAdminUser]);

  useEffect(() => {
    if (currentProfile) {
      setProfileDraft({
        name: currentProfile.name || '',
        favoriteTeam: currentProfile.favoriteTeam || 'Ferrari',
        favoriteDriver: currentProfile.favoriteDriver || 'Franco Colapinto',
        photoURL: currentProfile.photoURL || '',
      });
      if (currentProfile.name && !participantName) {
        setParticipantName(currentProfile.name);
      }
    }
  }, [currentProfile]);

  useEffect(() => {
    if (!selectedRaceIdForForm) return;
    const myPred = predictions.find((p) => {
      if (p.raceId !== selectedRaceIdForForm) return false;
      if (isRegisteredUser && p.userId === user.uid) return true;
      if (
        participantName.trim() &&
        p.participant &&
        p.participant.trim().toLowerCase() === participantName.trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    });
    if (myPred) {
      setFormAnswers(myPred.answers || {});
      setSprintAnswersDraft(myPred.sprintAnswers || {});
    }
  }, [selectedRaceIdForForm, isRegisteredUser, user]);

  useEffect(() => {
    if (races.length === 0) return;
    if (!selectedRaceIdForForm) {
      const openRace = races.find((r) => r.status === 'Abierto') || races[races.length - 1];
      setSelectedRaceIdForForm(openRace.id);
    }
    if (!selectedRaceIdForResults) {
      const finishedRace = [...races].reverse().find((r) => r.status === 'Finalizado') || races[0];
      setSelectedRaceIdForResults(finishedRace.id);
    }
    if (!selectedRaceIdForAdmin) {
      setSelectedRaceIdForAdmin(races[races.length - 1].id);
    }
  }, [races]);

  const knownParticipants = useMemo(() => {
    const set = new Set();
    profiles.forEach((p) => p.name && set.add(p.name.trim()));
    predictions.forEach((p) => p.participant && set.add(p.participant.trim()));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [profiles, predictions]);

  const profileByName = useMemo(() => {
    const map = {};
    profiles.forEach((p) => {
      if (p.name) map[p.name.trim().toLowerCase()] = p;
    });
    return map;
  }, [profiles]);

  const profileByUid = useMemo(() => {
    const map = {};
    profiles.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [profiles]);

  const leaderboard = useMemo(() => {
    const stats = {};

    const ensureEntry = (name, extra = {}) => {
      const key = name.trim().toLowerCase();
      if (!stats[key]) {
        const matchedProfile =
          (extra.userId && profileByUid[extra.userId]) || profileByName[key] || null;
        stats[key] = {
          name: matchedProfile?.name || name.trim(),
          userId: extra.userId || matchedProfile?.id || null,
          favoriteTeam: matchedProfile?.favoriteTeam || extra.favoriteTeam || '',
          favoriteDriver: matchedProfile?.favoriteDriver || extra.favoriteDriver || '',
          photoURL: matchedProfile?.photoURL || extra.photoURL || '',
          totalPoints: 0,
          racePoints: {},
          racesPlayed: 0,
          wins: 0,
          podiums: 0,
          exactHits: 0,
        };
      }
      return key;
    };

    knownParticipants.forEach((name) => ensureEntry(name));

    races.forEach((race) => {
      const racePreds = predictions.filter((p) => p.raceId === race.id);
      if (racePreds.length === 0) return;

      const raceScores = [];

      racePreds.forEach((pred) => {
        const key = ensureEntry(pred.participant, {
          userId: pred.userId,
          favoriteTeam: pred.favoriteTeam,
          favoriteDriver: pred.favoriteDriver,
        });

        let raceTotal = 0;
        let exactCount = 0;

        (race.questions || []).forEach((q) => {
          const val = pred.answers ? pred.answers[q.id] : '';
          const res = calculateAnswerScore(q, val, pred.manualPoints);
          raceTotal += res.points;
          if (res.status === 'exact') exactCount += 1;
        });

        stats[key].racePoints[race.id] = raceTotal;
        stats[key].racesPlayed += 1;
        stats[key].totalPoints += raceTotal;
        stats[key].exactHits += exactCount;
        raceScores.push({ key, raceTotal });
      });

      if (race.status === 'Finalizado' && raceScores.length > 0) {
        raceScores.sort((a, b) => b.raceTotal - a.raceTotal);
        const topScore = raceScores[0].raceTotal;
        if (topScore > 0) {
          raceScores.forEach((entry, idx) => {
            if (entry.raceTotal === topScore) stats[entry.key].wins += 1;
            if (idx < 3 && entry.raceTotal > 0) stats[entry.key].podiums += 1;
          });
        }
      }
    });

    return Object.values(stats).sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.exactHits - a.exactHits;
    });
  }, [races, predictions, knownParticipants, profileByName, profileByUid]);

  const myStats = useMemo(() => {
    const nameKey = (currentProfile?.name || participantName || '').trim().toLowerCase();
    const entry = leaderboard.find(
      (r) =>
        (isRegisteredUser && r.userId === user?.uid) ||
        (nameKey && r.name.toLowerCase() === nameKey)
    );
    const rank = entry ? leaderboard.indexOf(entry) + 1 : null;
    return {
      rank,
      totalPoints: entry?.totalPoints || 0,
      racesPlayed: entry?.racesPlayed || 0,
      wins: entry?.wins || 0,
      exactHits: entry?.exactHits || 0,
    };
  }, [leaderboard, currentProfile, participantName, isRegisteredUser, user]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        if (!authForm.name.trim()) {
          setAuthError('Ingresá tu nombre o apodo visible.');
          setAuthBusy(false);
          return;
        }
        const cred = await createUserWithEmailAndPassword(
          auth,
          authForm.email.trim(),
          authForm.password
        );
        const profilePayload = {
          id: cred.user.uid,
          email: cred.user.email,
          name: authForm.name.trim(),
          favoriteTeam: authForm.favoriteTeam,
          favoriteDriver: authForm.favoriteDriver,
          updatedAt: Date.now(),
        };
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'profiles', cred.user.uid),
          profilePayload
        );
        setShowAuthModal(false);
        showToast(`¡Bienvenido, ${profilePayload.name}!`);
      } else {
        await signInWithEmailAndPassword(auth, authForm.email.trim(), authForm.password);
        setShowAuthModal(false);
        showToast('Sesión iniciada correctamente.');
      }
    } catch (err) {
      console.error('Auth error:', err);
      setAuthError('No se pudo completar la autenticación.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      setActiveTab('tabla');
      showToast('Sesión cerrada');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user || !isRegisteredUser) {
      setShowAuthModal(true);
      return;
    }
    if (!profileDraft.name.trim()) {
      showToast('El nombre no puede estar vacío', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'profiles', user.uid), {
        id: user.uid,
        email: user.email,
        name: profileDraft.name.trim(),
        favoriteTeam: profileDraft.favoriteTeam,
        favoriteDriver: profileDraft.favoriteDriver,
        photoURL: profileDraft.photoURL || '',
        updatedAt: Date.now(),
      });
      showToast('Perfil actualizado correctamente');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar el perfil', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressImageToBase64(file);
      setProfileDraft((prev) => ({ ...prev, photoURL: compressed }));
      showToast('Foto lista. Tocá "Guardar Cambios de Perfil".');
    } catch (err) {
      console.error(err);
    }
  };

  const handleFormRaceChange = (raceId) => {
    setSelectedRaceIdForForm(raceId);
    setFormAnswers({});
    setSprintAnswersDraft({});
  };

  const handleSubmitProde = async (e) => {
    e.preventDefault();
    if (!user) return;
    const race = races.find((r) => r.id === selectedRaceIdForForm);
    if (!race) return;

    const cleanName = (currentProfile?.name || participantName || '').trim();
    if (!cleanName) {
      showToast('Iniciá sesión o ingresá tu nombre para enviar el prode', 'error');
      return;
    }

    if (race.status !== 'Abierto') {
      showToast('Este GP ya no recibe pronósticos', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const predId = isRegisteredUser
        ? `${race.id}__${user.uid}`
        : `${race.id}__${normalizeId(cleanName)}`;
      const existingPred = predictions.find((p) => p.id === predId);

      const payload = {
        id: predId,
        raceId: race.id,
        userId: isRegisteredUser ? user.uid : null,
        participant: cleanName,
        favoriteTeam: currentProfile?.favoriteTeam || '',
        favoriteDriver: currentProfile?.favoriteDriver || '',
        answers: formAnswers,
        sprintAnswers: race.hasSprint ? sprintAnswersDraft : {},
        manualPoints: existingPred ? existingPred.manualPoints || {} : {},
        submittedAt: Date.now(),
      };

      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', predId), payload);
      showToast(`¡Prode de ${cleanName} guardado para ${race.name}!`);
      setSelectedRaceIdForResults(race.id);
      setActiveTab('resultados');
    } catch (err) {
      console.error('Error guardando prode:', err);
      showToast('Hubo un error al guardar tu prode', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateRace = async (e) => {
    e.preventDefault();
    if (!user || !newRace.name.trim()) {
      showToast('Poné un nombre para el Gran Premio', 'error');
      return;
    }
    const id = `${normalizeId(newRace.name)}-${Date.now().toString().slice(-4)}`;
    const baseQuestions = fixedTemplate.filter((q) => !isSafetyCarQuestion(q.text));
    const inheritedQuestions = baseQuestions.map((fq, idx) => ({
      id: `q-${Date.now()}-fixed-${idx}`,
      text: fq.text,
      type: fq.type || 'multiple',
      points: Number(fq.points) || 1,
      options: fq.options || [],
      isFixed: true,
      correctAnswer: '',
    }));

    const raceObj = {
      id,
      name: newRace.name.trim(),
      circuit: newRace.circuit.trim() || 'Circuito F1',
      date: newRace.date,
      status: newRace.status,
      hasSprint: Boolean(newRace.hasSprint),
      questions: inheritedQuestions,
      createdAt: Date.now(),
    };
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), raceObj);
      setNewRace({
        name: '',
        circuit: '',
        date: new Date().toISOString().split('T')[0],
        status: 'Abierto',
        hasSprint: false,
      });
      setExpandedRaceId(id);
      setSelectedRaceIdForAdmin(id);
      showToast(`${raceObj.name} creado`);
    } catch (err) {
      console.error(err);
      showToast('Error al crear la carrera', 'error');
    }
  };

  const handleAddFixedQuestion = async () => {
    if (!user || !newFixedDraft.text.trim() || isSafetyCarQuestion(newFixedDraft.text)) {
      showToast('Escribí una pregunta fija válida', 'error');
      return;
    }
    const opts =
      newFixedDraft.type === 'multiple'
        ? newFixedDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    const updated = [
      ...fixedTemplate,
      {
        id: `fixed-${Date.now()}`,
        text: newFixedDraft.text.trim(),
        type: newFixedDraft.type,
        points: Number(newFixedDraft.points) || 1,
        options: opts,
        isFixed: true,
      },
    ];
    setSavingTemplate(true);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'),
        { lineups: teamLineups, questions: updated, sprintExtras: sprintExtraTemplate, updatedAt: Date.now() },
        { merge: true }
      );
      setFixedTemplate(updated);
      setNewFixedDraft({ text: '', type: 'multiple', points: 3, optionsText: '' });
      showToast('Pregunta fija guardada en la plantilla');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteFixedQuestion = async (fixedId) => {
    if (!user) return;
    const updated = fixedTemplate.filter((q) => q.id !== fixedId);
    setSavingTemplate(true);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'),
        { lineups: teamLineups, questions: updated, sprintExtras: sprintExtraTemplate, updatedAt: Date.now() },
        { merge: true }
      );
      setFixedTemplate(updated);
      showToast('Pregunta fija quitada');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleUpdateLineupDriver = (teamName, slotIdx, newDriverName) => {
    setTeamLineups((prev) =>
      prev.map((l) => {
        if (l.team !== teamName) return l;
        const nextDrivers = [...l.drivers];
        nextDrivers[slotIdx] = newDriverName;
        return { ...l, drivers: nextDrivers };
      })
    );
  };

  const handleSaveLineupsToTemplate = async () => {
    if (!user) return;
    const updatedQuestions = buildBaseFixedQuestions(teamLineups);
    setSavingTemplate(true);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'),
        { lineups: teamLineups, questions: updatedQuestions, sprintExtras: sprintExtraTemplate, updatedAt: Date.now() },
        { merge: true }
      );
      setFixedTemplate(updatedQuestions);
      showToast('Alineación y preguntas fijas actualizadas');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleSaveSprintTemplateToFirestore = async () => {
    if (!user) return;
    setSavingTemplate(true);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'),
        { lineups: teamLineups, questions: fixedTemplate, sprintExtras: sprintExtraTemplate, updatedAt: Date.now() },
        { merge: true }
      );
      showToast('Plantilla Sprint guardada');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleSyncFixedToRace = async (race) => {
    if (!user) return;
    const bonusQuestions = (race.questions || []).filter((q) => !q.isFixed && !isSafetyCarQuestion(q.text));
    const existingFixedMap = new Map(
      (race.questions || [])
        .filter((q) => q.isFixed && !isSafetyCarQuestion(q.text))
        .map((q) => [q.text.trim().toLowerCase(), q])
    );

    const syncedFixed = fixedTemplate
      .filter((fq) => !isSafetyCarQuestion(fq.text))
      .map((fq, idx) => {
        const prev = existingFixedMap.get(fq.text.trim().toLowerCase());
        return {
          id: prev?.id || `q-${race.id}-fixed-${idx}`,
          text: fq.text,
          type: fq.type || 'multiple',
          points: Number(fq.points) || 1,
          options: fq.options || [],
          isFixed: true,
          correctAnswer: prev?.correctAnswer || '',
        };
      });

    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: [...syncedFixed, ...bonusQuestions],
    });
    showToast(`Preguntas fijas sincronizadas en ${race.name}`);
  };

  const handleUpdateRaceStatus = async (race, newStatus) => {
    if (!user) return;
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      status: newStatus,
    });
    showToast(`Estado de ${race.name}: ${newStatus}`);
  };

  const handleDeleteRace = async (race) => {
    if (!user) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id));
    setConfirmModal(null);
    showToast(`${race.name} eliminado`);
  };

  const handleAddQuestion = async (race) => {
    if (!user || !newQuestionDraft.text.trim()) return;
    const opts =
      newQuestionDraft.type === 'multiple'
        ? newQuestionDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    const newQ = {
      id: `q-${Date.now()}`,
      text: newQuestionDraft.text.trim(),
      type: newQuestionDraft.type,
      points: Number(newQuestionDraft.points) || 1,
      options: opts,
      isFixed: newQuestionDraft.category === 'fixed',
      correctAnswer: '',
    };
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: [...(race.questions || []), newQ],
    });
    setNewQuestionDraft({ text: '', type: 'multiple', points: 3, optionsText: '', category: 'bonus' });
    showToast('Pregunta agregada');
  };

  const handleDeleteQuestion = async (race, qId) => {
    if (!user) return;
    const updated = (race.questions || []).filter((q) => q.id !== qId);
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: updated,
    });
    showToast('Pregunta eliminada');
  };

  const handleSetCorrectAnswer = async (race, qId, answerValue) => {
    if (!user) return;
    const updatedQuestions = (race.questions || []).map((q) =>
      q.id === qId ? { ...q, correctAnswer: answerValue } : q
    );
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: updatedQuestions,
    });
    showToast('Respuesta oficial actualizada');
  };

  const handleSetManualPoints = async (pred, qId, ptsValue) => {
    if (!user) return;
    const parsed = ptsValue === '' ? '' : Math.max(0, Number(ptsValue));
    const newManual = { ...(pred.manualPoints || {}) };
    if (parsed === '') delete newManual[qId];
    else newManual[qId] = parsed;
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id), {
      ...pred,
      manualPoints: newManual,
    });
  };

  const handleResetAllData = async () => {
    if (!user) return;
    for (const race of races) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id));
    }
    await seedInitialData();
    setConfirmModal(null);
    showToast('Datos restaurados');
  };

  const activeFormRace = races.find((r) => r.id === selectedRaceIdForForm);
  const activeResultRace = races.find((r) => r.id === selectedRaceIdForResults);
  const activeAdminRace = races.find((r) => r.id === selectedRaceIdForAdmin);

  const sortedResultsForRace = useMemo(() => {
    if (!activeResultRace) return [];
    return predictions
      .filter((p) => p.raceId === activeResultRace.id)
      .map((pred) => {
        let total = 0;
        const details = {};
        (activeResultRace.questions || []).forEach((q) => {
          const val = pred.answers ? pred.answers[q.id] : '';
          const res = calculateAnswerScore(q, val, pred.manualPoints);
          total += res.points;
          details[q.id] = { value: val, ...res };
        });
        return { ...pred, totalRacePoints: total, details };
      })
      .sort((a, b) => b.totalRacePoints - a.totalRacePoints);
  }, [activeResultRace, predictions]);

  const adminRacePreds = useMemo(() => {
    if (!activeAdminRace) return [];
    return predictions
      .filter((p) => p.raceId === activeAdminRace.id)
      .sort((a, b) => a.participant.localeCompare(b.participant));
  }, [activeAdminRace, predictions]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0d10] text-white flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-full border-4 border-zinc-800 border-t-[#e10600] animate-spin mb-4" />
        <p className="text-zinc-400 text-sm tracking-widest uppercase font-semibold">
          Cargando telemetría del Prode...
        </p>
      </div>
    );
  }

  const visibleFixedQuestions = fixedTemplate.filter((q) => !isSafetyCarQuestion(q.text));

  return (
    <div className="min-h-screen bg-[#0b0d10] text-zinc-100 font-sans pb-16">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-red-950/95 border-red-500/40 text-red-100'
                : 'bg-zinc-900/95 border-emerald-500/40 text-emerald-100'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            {toast.message}
          </div>
        </div>
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#17171f] border border-zinc-700 rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-white mb-2">{confirmModal.title}</h3>
            <p className="text-sm text-zinc-400 mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg text-sm bg-zinc-800 text-zinc-300"
              >
                Cancelar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#e10600] text-white"
              >
                {confirmModal.confirmText || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#17171f] border border-zinc-700 rounded-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black uppercase text-white">
                {authMode === 'login' ? 'Iniciar Sesión' : 'Crear Perfil'}
              </h3>
              <button onClick={() => setShowAuthModal(false)} className="text-zinc-400">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <input
                  type="text"
                  required
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  placeholder="Nombre / Apodo"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              )}
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                placeholder="tu@email.com"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="password"
                required
                minLength={6}
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                placeholder="Contraseña"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 rounded-xl bg-[#e10600] text-white font-black text-xs uppercase"
              >
                {authBusy ? 'Procesando...' : authMode === 'login' ? 'Entrar' : 'Registrarme'}
              </button>
            </form>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0e0e12]/90 backdrop-blur-md border-b border-zinc-800">
        <div className="h-1 bg-[#e10600]" />
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-[#e10600] text-white font-black italic text-xl px-2.5 py-1 rounded-md">
              F1
            </div>
            <div>
              <h1 className="text-lg font-black uppercase text-white leading-none">
                Prode <span className="text-[#e10600]">Amigos</span>
              </h1>
              <p className="text-[11px] text-zinc-400 uppercase tracking-widest mt-0.5">
                F1UM CABA • 2026
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto">
            {[
              { id: 'tabla', label: 'Tabla General', icon: Trophy },
              { id: 'prode', label: 'Mis Prodes', icon: Send },
              { id: 'resultados', label: 'Respuestas', icon: Users },
              { id: 'perfil', label: currentProfile?.name || 'Mi Perfil', icon: UserCircle },
              ...(isAdminUser ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : []),
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap ${
                    activeTab === tab.id ? 'bg-[#e10600] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
            {isRegisteredUser ? (
              <button onClick={handleLogout} className="p-2 text-zinc-400 hover:text-red-400">
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
                className="px-3 py-2 rounded-lg bg-zinc-800 text-xs font-bold text-white"
              >
                Ingresar
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {activeTab === 'tabla' && (
          <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
              <h2 className="font-black uppercase text-white">Campeonato General</h2>
              <span className="text-xs text-zinc-400">{leaderboard.length} participantes</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-zinc-900 text-xs uppercase text-zinc-400 border-b border-zinc-800">
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Participante</th>
                    <th className="py-3 px-4 text-center">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {leaderboard.map((row, idx) => (
                    <tr key={row.name}>
                      <td className="py-3 px-4 font-black text-[#e10600]">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                        <UserAvatar name={row.name} photoURL={row.photoURL} size="sm" />
                        <span>{row.name}</span>
                        <TeamBadge teamName={row.favoriteTeam} compact />
                      </td>
                      <td className="py-3 px-4 text-center font-black">{row.totalPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'prode' && activeFormRace && (
          <form
            onSubmit={handleSubmitProde}
            className="max-w-3xl mx-auto bg-[#15181e] border border-zinc-800 rounded-2xl p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black uppercase text-white">Cargar Prode</h2>
              <select
                value={selectedRaceIdForForm}
                onChange={(e) => handleFormRaceChange(e.target.value)}
                className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 text-sm text-white"
              >
                {races.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.status})
                  </option>
                ))}
              </select>
            </div>

            {!isRegisteredUser && (
              <input
                type="text"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-white"
              />
            )}

            <div className="space-y-4">
              {(activeFormRace.questions || []).map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2.5">
                  <div className="flex justify-between gap-2 text-sm font-bold text-white">
                    <span>
                      #{idx + 1} {q.text}
                    </span>
                    <span className="text-xs text-zinc-400">{q.points} pts</span>
                  </div>
                  {q.type === 'multiple' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || []).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setFormAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className={`text-left px-3 py-2 rounded-lg border text-xs font-semibold ${
                            formAnswers[q.id] === opt
                              ? 'bg-[#e10600]/20 border-[#e10600] text-white'
                              : 'bg-zinc-950 border-zinc-700 text-zinc-300'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={formAnswers[q.id] || ''}
                      onChange={(e) => setFormAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Escribí tu estimación..."
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  )}
                </div>
              ))}
            </div>

            {activeFormRace.hasSprint && (
              <div className="pt-5 border-t border-sky-500/40 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                    Sprint
                  </span>
                  <h3 className="text-sm font-black uppercase text-sky-300">
                    Prode Sprint (Plantilla Carrera + Extras Sprint)
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sprintFullTemplate.map((sq, idx) => {
                    const isApproxText = sq.type === 'aproximacion_text';
                    const opts =
                      sq.options && sq.options.length
                        ? sq.options
                        : sq.type === 'multiple'
                        ? F1_DRIVERS_2026
                        : [];
                    return (
                      <div
                        key={sq.id}
                        className="p-3.5 rounded-xl bg-zinc-900/80 border border-sky-500/40 space-y-2"
                      >
                        <p className="text-xs font-bold text-white">
                          S{idx + 1} {sq.text}{' '}
                          <span className="text-sky-300">({sq.points} pts)</span>
                        </p>
                        {isApproxText ? (
                          <input
                            type="text"
                            value={sprintAnswersDraft[sq.id] || ''}
                            onChange={(e) =>
                              setSprintAnswersDraft((prev) => ({ ...prev, [sq.id]: e.target.value }))
                            }
                            placeholder="Escribí tu respuesta..."
                            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                          />
                        ) : (
                          <select
                            value={sprintAnswersDraft[sq.id] || ''}
                            onChange={(e) =>
                              setSprintAnswersDraft((prev) => ({ ...prev, [sq.id]: e.target.value }))
                            }
                            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                          >
                            <option value="">Seleccionar opción...</option>
                            {opts.map((opt) => (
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#e10600] text-white font-black uppercase text-sm"
            >
              {isSubmitting ? 'Guardando...' : 'Enviar mi Prode'}
            </button>
          </form>
        )}

        {activeTab === 'resultados' && activeResultRace && (
          <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-black uppercase text-white">{activeResultRace.name}</h2>
              <select
                value={selectedRaceIdForResults}
                onChange={(e) => setSelectedRaceIdForResults(e.target.value)}
                className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
              >
                {races.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-zinc-900 text-xs uppercase text-zinc-400 border-b border-zinc-800">
                    <th className="py-3 px-4">Participante</th>
                    <th className="py-3 px-4 text-center">Pts GP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {sortedResultsForRace.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 px-4 font-bold text-white">{row.participant}</td>
                      <td className="py-3 px-4 text-center font-black text-[#ff4d47]">
                        {row.totalRacePoints}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'perfil' && (
          <div className="max-w-xl mx-auto bg-[#17171f] border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-black uppercase text-white">Mi Perfil F1</h2>
            {!isRegisteredUser ? (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#e10600] text-white text-sm font-bold"
              >
                Iniciar sesión o registrarme
              </button>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex items-center gap-3">
                  <UserAvatar name={profileDraft.name} photoURL={profileDraft.photoURL} size="lg" />
                  <label className="text-xs font-bold text-[#e10600] cursor-pointer">
                    Cambiar foto
                    <input type="file" accept="image/*" onChange={handlePhotoFileChange} className="hidden" />
                  </label>
                </div>
                <input
                  type="text"
                  value={profileDraft.name}
                  onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={profileDraft.favoriteTeam}
                    onChange={(e) => setProfileDraft({ ...profileDraft, favoriteTeam: e.target.value })}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    {F1_TEAMS.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={profileDraft.favoriteDriver}
                    onChange={(e) => setProfileDraft({ ...profileDraft, favoriteDriver: e.target.value })}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    {F1_DRIVERS_2026.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full py-3 rounded-xl bg-[#e10600] text-white font-black text-sm uppercase"
                >
                  Guardar Cambios de Perfil
                </button>
              </form>
            )}
          </div>
        )}

        {activeTab === 'admin' && isAdminUser && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black uppercase text-white">Panel Admin</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setAdminSubTab('puntuar')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold ${
                    adminSubTab === 'puntuar' ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                  }`}
                >
                  Puntuar Carrera
                </button>
                <button
                  onClick={() => setAdminSubTab('carreras')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold ${
                    adminSubTab === 'carreras' ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                  }`}
                >
                  Plantillas y Carreras
                </button>
              </div>
            </div>

            {adminSubTab === 'puntuar' && activeAdminRace && (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <select
                    value={selectedRaceIdForAdmin}
                    onChange={(e) => setSelectedRaceIdForAdmin(e.target.value)}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 text-sm text-white"
                  >
                    {races.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.status})
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    {['Abierto', 'Cerrado', 'Finalizado'].map((st) => (
                      <button
                        key={st}
                        onClick={() => handleUpdateRaceStatus(activeAdminRace, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          activeAdminRace.status === st ? 'bg-[#e10600] text-white' : 'bg-zinc-900 text-zinc-400'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(activeAdminRace.questions || []).map((q, idx) => (
                    <div key={q.id} className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2">
                      <p className="text-xs font-bold text-white">
                        #{idx + 1} {q.text}
                      </p>
                      {q.type === 'multiple' ? (
                        <select
                          value={q.correctAnswer || ''}
                          onChange={(e) => handleSetCorrectAnswer(activeAdminRace, q.id, e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                        >
                          <option value="">-- Sin definir --</option>
                          {(q.options || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          defaultValue={q.correctAnswer || ''}
                          onBlur={(e) => handleSetCorrectAnswer(activeAdminRace, q.id, e.target.value)}
                          placeholder="Valor real"
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminSubTab === 'carreras' && (
              <div className="space-y-6">
                {/* PLANTILLA CARRERA (SIN SAFETY CAR) */}
                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black uppercase text-white">
                        Plantilla Carrera (sin ¿Habrá Safety Car?)
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {visibleFixedQuestions.length} preguntas fijas activas.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {visibleFixedQuestions.map((fq, idx) => (
                      <div
                        key={fq.id}
                        className="flex items-start justify-between gap-2 p-3 rounded-xl bg-zinc-900/80 border border-zinc-800"
                      >
                        <div>
                          <p className="text-xs font-bold text-white">
                            F{idx + 1} {fq.text}
                          </p>
                          <p className="text-[11px] text-zinc-400">{fq.points} pts</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteFixedQuestion(fq.id)}
                          className="text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* PLANTILLA SPRINT: HEREDA CARRERA + EXTRAS RESPONDIBLES */}
                <div className="bg-[#15181e] border border-sky-500/40 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-sky-400 text-zinc-950 text-[10px] font-black uppercase">
                        Sprint
                      </span>
                      <div>
                        <h3 className="text-sm font-black uppercase text-sky-300">
                          Plantilla Sprint (hereda Carrera + preguntas Sprint respondibles)
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Todas las preguntas tienen opciones o campo de respuesta listo para usar.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={savingTemplate}
                      onClick={handleSaveSprintTemplateToFirestore}
                      className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-black"
                    >
                      Guardar Plantilla Sprint
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sprintFullTemplate.map((sq, idx) => {
                      const isApproxText = sq.type === 'aproximacion_text';
                      const opts =
                        sq.options && sq.options.length
                          ? sq.options
                          : sq.type === 'multiple'
                          ? F1_DRIVERS_2026
                          : [];
                      return (
                        <div
                          key={sq.id}
                          className="p-3.5 rounded-xl bg-zinc-900/80 border border-sky-500/40 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-white">
                              S{idx + 1} {sq.text}
                            </p>
                            <span className="text-[11px] font-bold text-sky-300 shrink-0">
                              {sq.points} pts
                            </span>
                          </div>
                          {isApproxText ? (
                            <input
                              type="text"
                              value={sprintAnswersDraft[sq.id] || ''}
                              onChange={(e) =>
                                setSprintAnswersDraft((prev) => ({ ...prev, [sq.id]: e.target.value }))
                              }
                              placeholder="Escribí tu respuesta..."
                              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                          ) : (
                            <select
                              value={sprintAnswersDraft[sq.id] || ''}
                              onChange={(e) =>
                                setSprintAnswersDraft((prev) => ({ ...prev, [sq.id]: e.target.value }))
                              }
                              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                            >
                              <option value="">Seleccionar opción...</option>
                              {opts.map((opt) => (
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

                  <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-dashed border-sky-400/60 space-y-2.5">
                    <h4 className="text-xs font-black uppercase text-sky-300">
                      Agregar pregunta bonus de Sprint
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        value={sprintBonusDraft.text}
                        onChange={(e) => setSprintBonusDraft((p) => ({ ...p, text: e.target.value }))}
                        placeholder="Ej: ¿Quién hará la vuelta rápida en la Sprint?"
                        className="sm:col-span-6 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="number"
                        min="1"
                        value={sprintBonusDraft.points}
                        onChange={(e) =>
                          setSprintBonusDraft((p) => ({ ...p, points: Number(e.target.value) || 1 }))
                        }
                        className="sm:col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                      />
                      <label className="sm:col-span-4 flex items-center gap-2 text-xs font-bold text-amber-300 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2">
                        <input
                          type="checkbox"
                          checked={sprintBonusDraft.isApprox}
                          onChange={(e) =>
                            setSprintBonusDraft((p) => ({ ...p, isApprox: e.target.checked }))
                          }
                        />
                        Aproximación
                      </label>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={sprintBonusDraft.optionsText}
                        onChange={(e) =>
                          setSprintBonusDraft((p) => ({ ...p, optionsText: e.target.value }))
                        }
                        placeholder="Opciones separadas por coma (vacío = texto libre)"
                        className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const clean = sprintBonusDraft.text.trim();
                          if (!clean) return;
                          const opts = sprintBonusDraft.optionsText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          setSprintExtraTemplate((prev) => [
                            ...prev,
                            {
                              id: `sprint-bonus-${Date.now()}`,
                              text: clean,
                              type: sprintBonusDraft.isApprox
                                ? opts.length
                                  ? 'aproximacion'
                                  : 'aproximacion_text'
                                : opts.length
                                ? 'multiple'
                                : 'aproximacion_text',
                              points: Number(sprintBonusDraft.points) || 1,
                              options: opts,
                              isBonus: true,
                              isSprint: true,
                            },
                          ]);
                          setSprintBonusDraft({ text: '', points: 1, isApprox: false, optionsText: '' });
                          showToast('Bonus Sprint agregado');
                        }}
                        className="px-4 py-2 rounded-lg bg-sky-400 text-zinc-950 font-black text-xs"
                      >
                        Agregar Bonus Sprint
                      </button>
                    </div>
                  </div>
                </div>

                {/* CREAR NUEVO GP */}
                <form
                  onSubmit={handleCreateRace}
                  className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
                >
                  <input
                    type="text"
                    value={newRace.name}
                    onChange={(e) => setNewRace({ ...newRace, name: e.target.value })}
                    placeholder="Nombre GP"
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={newRace.circuit}
                    onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                    placeholder="Circuito"
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="date"
                    value={newRace.date}
                    onChange={(e) => setNewRace({ ...newRace, date: e.target.value })}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                  <label className="flex items-center gap-2 text-xs font-bold text-sky-300 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2">
                    <input
                      type="checkbox"
                      checked={newRace.hasSprint}
                      onChange={(e) => setNewRace({ ...newRace, hasSprint: e.target.checked })}
                    />
                    Formato Sprint
                  </label>
                  <button
                    type="submit"
                    className="bg-[#e10600] text-white font-bold text-sm rounded-xl px-4 py-2"
                  >
                    Agregar GP
                  </button>
                </form>

                {/* CARRERAS EXISTENTES */}
                <div className="space-y-3">
                  {races.map((race) => {
                    const isExpanded = expandedRaceId === race.id;
                    return (
                      <div key={race.id} className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden">
                        <div
                          onClick={() => setExpandedRaceId(isExpanded ? '' : race.id)}
                          className="p-4 flex items-center justify-between cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <StatusBadge status={race.status} />
                            <div>
                              <h4 className="font-black text-white">{race.name}</h4>
                              <p className="text-xs text-zinc-400">
                                {race.circuit} • {race.date}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSyncFixedToRace(race);
                              }}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-800 text-zinc-200"
                            >
                              Sincronizar fijas
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmModal({
                                  title: `¿Eliminar ${race.name}?`,
                                  message: 'Se borrará el GP.',
                                  confirmText: 'Eliminar',
                                  onConfirm: () => handleDeleteRace(race),
                                });
                              }}
                              className="p-2 text-zinc-400 hover:text-red-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </div>
                        </div>
                        {isExpanded && (
                          <div className="p-4 border-t border-zinc-800 space-y-2">
                            {(race.questions || []).map((q, idx) => (
                              <div key={q.id} className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900 text-xs">
                                <span>
                                  #{idx + 1} {q.text} ({q.points} pts)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteQuestion(race, q.id)}
                                  className="text-zinc-500 hover:text-red-400"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
