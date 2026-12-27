import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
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
  Calendar,
  Award,
  ChevronDown,
  ChevronUp,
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
  Camera,
} from 'lucide-react';

// --- CONFIGURACIÓN E INICIALIZACIÓN DE FIREBASE ---
const envFirebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env?.VITE_FIREBASE_APP_ID,
};

const firebaseConfig = envFirebaseConfig.apiKey
  ? envFirebaseConfig
  : typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : {
      apiKey: 'demo-key',
      authDomain: 'demo.firebaseapp.com',
      projectId: 'demo-project',
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'prode-f1-default';

// Reemplazá este mail por el tuyo real (en minúsculas) para ser el único Admin
const ADMIN_EMAILS = ['daniloydante11@gmail.com'];

// --- EQUIPOS Y PILOTOS F1 2026 CON COLORES OFICIALES ---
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

// Plantilla base de Carrera (sin pregunta de Safety Car)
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
    section: 'race',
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
    section: 'race',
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
    section: 'race',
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
      section: 'race',
    },
    {
      id: 'fixed-lapped-count',
      text: '¿Cuántos pilotos quedarán doblados en la carrera? (Aproximación 1 al 22)',
      type: 'aproximacion',
      points: 1,
      options: NUMBERS_1_TO_22,
      isFixed: true,
      group: 'approx',
      section: 'race',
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
    section: 'race',
  };

  return [
    ...driverQuestions,
    ...teamQuestions,
    ...headToHeadQuestions,
    ...approxQuestions,
    polemanQuestion,
  ];
};

// Preguntas extra exclusivas de Sprint
const buildSprintExtraQuestions = (lineups = DEFAULT_TEAM_LINEUPS_2026) => {
  const allDrivers = lineups.flatMap((l) => l.drivers);
  return [
    {
      id: 'sprint-pole',
      text: '¿Quién obtendrá la pole position de la Carrera Sprint?',
      type: 'multiple',
      points: 1,
      options: allDrivers,
      isFixed: true,
      section: 'sprint',
    },
    {
      id: 'sprint-winner',
      text: '¿Quién ganará la Carrera Sprint?',
      type: 'multiple',
      points: 1,
      options: allDrivers,
      isFixed: true,
      section: 'sprint',
    },
    {
      id: 'sprint-p8',
      text: '¿Quién será el último en puntuar en la Carrera Sprint? (8° puesto)',
      type: 'multiple',
      points: 1,
      options: allDrivers,
      isFixed: true,
      section: 'sprint',
    },
    {
      id: 'sprint-pitstops',
      text: '¿Cuántas paradas habrá en boxes? (No Stop and Go ni Abandonos)',
      type: 'aproximacion',
      points: 1,
      options: [],
      isFixed: true,
      section: 'sprint',
    },
    {
      id: 'sprint-sc-vsc',
      text: '¿Habrá SC/VSC en la Carrera Sprint?',
      type: 'multiple',
      points: 1,
      options: ['Sí', 'No'],
      isFixed: true,
      section: 'sprint',
    },
  ];
};

// Plantilla Sprint: hereda TODAS las preguntas de plantilla carrera + extras de Sprint
const buildSprintTemplateQuestions = (lineups = DEFAULT_TEAM_LINEUPS_2026) => [
  ...buildBaseFixedQuestions(lineups),
  ...buildSprintExtraQuestions(lineups),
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
    format: 'race',
    status: 'Finalizado',
    questions: [
      {
        id: 'q-aus-1',
        text: '¿Quién gana la carrera?',
        type: 'multiple',
        points: 5,
        options: ['Lando Norris', 'Max Verstappen', 'Charles Leclerc', 'Oscar Piastri', 'Lewis Hamilton'],
        correctAnswer: 'Lando Norris',
        isFixed: true,
        section: 'race',
      },
      {
        id: 'q-aus-2',
        text: '¿Quién se queda con la Pole Position?',
        type: 'multiple',
        points: 3,
        options: ['Lando Norris', 'Max Verstappen', 'Charles Leclerc', 'George Russell', 'Oscar Piastri'],
        correctAnswer: 'Lando Norris',
        isFixed: true,
        section: 'race',
      },
      {
        id: 'q-aus-3',
        text: '¿Cuántos autos terminan la carrera?',
        type: 'aproximacion',
        points: 2,
        options: [],
        correctAnswer: '16',
        isFixed: true,
        section: 'race',
      },
    ],
    createdAt: 1742000000000,
  },
  {
    id: 'gp-china-2026',
    name: 'GP de China',
    circuit: 'Circuito Internacional de Shanghái',
    date: '2026-03-22',
    format: 'sprint',
    status: 'Abierto',
    questions: [
      {
        id: 'q-chn-1',
        text: '¿Quién gana el GP de China?',
        type: 'multiple',
        points: 5,
        options: ['Max Verstappen', 'Lando Norris', 'Charles Leclerc', 'Lewis Hamilton', 'Oscar Piastri'],
        correctAnswer: '',
        isFixed: true,
        section: 'race',
      },
      {
        id: 'q-chn-2',
        text: '¿Quién hace la vuelta rápida?',
        type: 'multiple',
        points: 2,
        options: ['Lando Norris', 'Max Verstappen', 'George Russell', 'Charles Leclerc', 'Kimi Antonelli'],
        correctAnswer: '',
        isFixed: true,
        section: 'race',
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
      'q-aus-3': '16',
    },
    manualPoints: {
      'q-aus-3': 2,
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

  if (question.type === 'aproximacion') {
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedRaceIdForResults, setSelectedRaceIdForResults] = useState('');

  const [adminSubTab, setAdminSubTab] = useState('puntuar'); // 'puntuar' | 'carreras' | 'plantilla_carrera' | 'plantilla_sprint'
  const [selectedRaceIdForAdmin, setSelectedRaceIdForAdmin] = useState('');
  const [expandedRaceId, setExpandedRaceId] = useState('');

  const [newRace, setNewRace] = useState({
    name: '',
    circuit: '',
    date: new Date().toISOString().split('T')[0],
    format: 'race',
    status: 'Abierto',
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
  const [sprintExtraTemplate, setSprintExtraTemplate] = useState(() =>
    buildSprintExtraQuestions(DEFAULT_TEAM_LINEUPS_2026)
  );
  const [newFixedDraft, setNewFixedDraft] = useState({
    text: '',
    type: 'multiple',
    points: 3,
    optionsText: '',
  });
  const [newSprintBonusDraft, setNewSprintBonusDraft] = useState({
    text: '',
    type: 'multiple',
    points: 2,
    optionsText: '',
  });
  const [savingTemplate, setSavingTemplate] = useState(false);

  const [confirmModal, setConfirmModal] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3800);
  };

  // --- CARGA DE DATOS SEMILLA ---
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

  // --- 1. INICIALIZAR AUTENTICACIÓN FIREBASE PRIMERO ---
  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error al autenticar:', err);
        if (active) setLoading(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      if (!currentUser) {
        setLoading(false);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // --- 2. SUSCRIPCIONES A FIRESTORE ---
  useEffect(() => {
    if (!user) return;

    const fallbackTimer = setTimeout(() => {
      setLoading(false);
    }, 4500);

    const racesRef = collection(db, 'artifacts', appId, 'public', 'data', 'races');
    const predsRef = collection(db, 'artifacts', appId, 'public', 'data', 'predictions');
    const profilesRef = collection(db, 'artifacts', appId, 'public', 'data', 'profiles');

    const unsubRaces = onSnapshot(
      racesRef,
      (snapshot) => {
        clearTimeout(fallbackTimer);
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
        clearTimeout(fallbackTimer);
        console.error('Error leyendo carreras:', err);
        setLoading(false);
      }
    );

    const unsubPreds = onSnapshot(
      predsRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPredictions(list);
      },
      (err) => {
        console.error('Error leyendo predicciones:', err);
      }
    );

    const unsubProfiles = onSnapshot(
      profilesRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProfiles(list);
      },
      (err) => {
        console.error('Error leyendo perfiles:', err);
      }
    );

    const templateRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions');
    const unsubTemplate = onSnapshot(
      templateRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data?.lineups)) {
            setTeamLineups(data.lineups);
          }
          if (Array.isArray(data?.questions)) {
            setFixedTemplate(data.questions);
          }
          if (Array.isArray(data?.sprintExtraQuestions)) {
            setSprintExtraTemplate(data.sprintExtraQuestions);
          }
        }
      },
      (err) => {
        console.error('Error leyendo plantilla de preguntas fijas:', err);
      }
    );

    return () => {
      clearTimeout(fallbackTimer);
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
    if (activeTab === 'admin' && !isAdminUser) {
      setActiveTab('tabla');
    }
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
    if (myPred && myPred.answers) {
      setFormAnswers(myPred.answers);
    }
  }, [selectedRaceIdForForm, isRegisteredUser, user]);

  useEffect(() => {
    if (races.length === 0) return;
    if (!selectedRaceIdForForm) {
      const openRace = races.find((r) => r.status === 'Abierto') || races[races.length - 1];
      setSelectedRaceIdForForm(openRace.id);
    }
    if (!selectedRaceIdForResults) {
      const finishedRace =
        [...races].reverse().find((r) => r.status === 'Finalizado') || races[0];
      setSelectedRaceIdForResults(finishedRace.id);
    }
    if (!selectedRaceIdForAdmin) {
      setSelectedRaceIdForAdmin(races[races.length - 1].id);
    }
  }, [races]);

  const knownParticipants = useMemo(() => {
    const set = new Set();
    profiles.forEach((p) => {
      if (p.name) set.add(p.name.trim());
    });
    predictions.forEach((p) => {
      if (p.participant) set.add(p.participant.trim());
    });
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
      } else {
        const matchedProfile =
          (extra.userId && profileByUid[extra.userId]) || profileByName[key] || null;
        if (matchedProfile) {
          stats[key].name = matchedProfile.name || stats[key].name;
          stats[key].favoriteTeam = matchedProfile.favoriteTeam || stats[key].favoriteTeam;
          stats[key].favoriteDriver = matchedProfile.favoriteDriver || stats[key].favoriteDriver;
          stats[key].photoURL = matchedProfile.photoURL || stats[key].photoURL;
        }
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
            if (entry.raceTotal === topScore) {
              stats[entry.key].wins += 1;
            }
            if (idx < 3 && entry.raceTotal > 0) {
              stats[entry.key].podiums += 1;
            }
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
        showToast(`¡Bienvenido, ${profilePayload.name}! Tu perfil ya está activo.`);
      } else {
        await signInWithEmailAndPassword(auth, authForm.email.trim(), authForm.password);
        setShowAuthModal(false);
        showToast('Sesión iniciada correctamente.');
      }
    } catch (err) {
      console.error('Auth error:', err);
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setAuthError('Ese email ya está registrado. Probá iniciar sesión.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setAuthError('Email o contraseña incorrectos.');
      } else if (code === 'auth/weak-password') {
        setAuthError('La contraseña debe tener al menos 6 caracteres.');
      } else {
        setAuthError('No se pudo completar la operación. Revisá los datos e intentá de nuevo.');
      }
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
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Seleccioná un archivo de imagen válido', 'error');
      return;
    }
    try {
      const compressed = await compressImageToBase64(file);
      setProfileDraft((prev) => ({ ...prev, photoURL: compressed }));
      showToast('Foto lista. Tocá "Guardar Cambios" para aplicarla.');
    } catch (err) {
      console.error(err);
      showToast('No se pudo procesar la imagen', 'error');
    }
  };

  const handleFormRaceChange = (raceId) => {
    setSelectedRaceIdForForm(raceId);
    setFormAnswers({});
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

    const questions = race.questions || [];
    const unanswered = questions.filter(
      (q) => !formAnswers[q.id] || String(formAnswers[q.id]).trim() === ''
    );

    if (unanswered.length > 0) {
      showToast(`Te faltan responder ${unanswered.length} pregunta(s)`, 'error');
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
    const isSprint = newRace.format === 'sprint';
    const templateQuestions = isSprint
      ? [...fixedTemplate, ...sprintExtraTemplate]
      : fixedTemplate;

    const inheritedQuestions = templateQuestions.map((fq, idx) => ({
      id: `q-${Date.now()}-tpl-${idx}`,
      text: fq.text,
      type: fq.type || 'multiple',
      points: Number(fq.points) || 1,
      options: fq.options || [],
      isFixed: true,
      section: fq.section || 'race',
      correctAnswer: '',
    }));

    const raceObj = {
      id,
      name: newRace.name.trim(),
      circuit: newRace.circuit.trim() || 'Circuito F1',
      date: newRace.date,
      format: isSprint ? 'sprint' : 'race',
      status: newRace.status,
      questions: inheritedQuestions,
      createdAt: Date.now(),
    };
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), raceObj);
      setNewRace({
        name: '',
        circuit: '',
        date: new Date().toISOString().split('T')[0],
        format: 'race',
        status: 'Abierto',
      });
      setExpandedRaceId(id);
      setSelectedRaceIdForAdmin(id);
      showToast(`${raceObj.name} creado con ${inheritedQuestions.length} preguntas`);
    } catch (err) {
      console.error(err);
      showToast('Error al crear la carrera', 'error');
    }
  };

  const saveConfigTemplate = async (nextLineups, nextFixed, nextSprintExtra) => {
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
      lineups: nextLineups,
      questions: nextFixed,
      sprintExtraQuestions: nextSprintExtra,
      updatedAt: Date.now(),
    });
  };

  const handleAddFixedQuestion = async () => {
    if (!user || !newFixedDraft.text.trim()) {
      showToast('Escribí el texto de la pregunta fija', 'error');
      return;
    }
    const opts =
      newFixedDraft.type === 'multiple'
        ? newFixedDraft.optionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    if (newFixedDraft.type === 'multiple' && opts.length < 2) {
      showToast('Agregá al menos 2 opciones separadas por coma', 'error');
      return;
    }

    const updated = [
      ...fixedTemplate,
      {
        id: `fixed-${Date.now()}`,
        text: newFixedDraft.text.trim(),
        type: newFixedDraft.type,
        points: Number(newFixedDraft.points) || 1,
        options: opts,
        isFixed: true,
        section: 'race',
      },
    ];
    setSavingTemplate(true);
    try {
      await saveConfigTemplate(teamLineups, updated, sprintExtraTemplate);
      setFixedTemplate(updated);
      setNewFixedDraft({ text: '', type: 'multiple', points: 3, optionsText: '' });
      showToast('Pregunta fija guardada en Plantilla Carrera (y heredada en Sprint)');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar pregunta fija', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteFixedQuestion = async (fixedId) => {
    if (!user) return;
    const updated = fixedTemplate.filter((q) => q.id !== fixedId);
    setSavingTemplate(true);
    try {
      await saveConfigTemplate(teamLineups, updated, sprintExtraTemplate);
      setFixedTemplate(updated);
      showToast('Pregunta fija quitada de la plantilla');
    } catch (err) {
      console.error(err);
      showToast('Error al quitar pregunta fija', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleAddSprintExtraQuestion = async () => {
    if (!user || !newSprintBonusDraft.text.trim()) {
      showToast('Escribí el texto de la pregunta extra de Sprint', 'error');
      return;
    }
    const opts =
      newSprintBonusDraft.type === 'multiple'
        ? newSprintBonusDraft.optionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    if (newSprintBonusDraft.type === 'multiple' && opts.length < 2) {
      showToast('Agregá al menos 2 opciones separadas por coma', 'error');
      return;
    }

    const updated = [
      ...sprintExtraTemplate,
      {
        id: `sprint-extra-${Date.now()}`,
        text: newSprintBonusDraft.text.trim(),
        type: newSprintBonusDraft.type,
        points: Number(newSprintBonusDraft.points) || 1,
        options: opts,
        isFixed: false,
        section: 'sprint',
      },
    ];
    setSavingTemplate(true);
    try {
      await saveConfigTemplate(teamLineups, fixedTemplate, updated);
      setSprintExtraTemplate(updated);
      setNewSprintBonusDraft({ text: '', type: 'multiple', points: 2, optionsText: '' });
      showToast('Pregunta extra agregada a Plantilla Sprint');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar pregunta de Sprint', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteSprintExtraQuestion = async (qId) => {
    if (!user) return;
    const updated = sprintExtraTemplate.filter((q) => q.id !== qId);
    setSavingTemplate(true);
    try {
      await saveConfigTemplate(teamLineups, fixedTemplate, updated);
      setSprintExtraTemplate(updated);
      showToast('Pregunta extra de Sprint eliminada');
    } catch (err) {
      console.error(err);
      showToast('Error al eliminar pregunta de Sprint', 'error');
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
    const baseIds = new Set(buildBaseFixedQuestions(DEFAULT_TEAM_LINEUPS_2026).map((q) => q.id));
    const extraCustomFixed = fixedTemplate.filter((q) => !baseIds.has(q.id));
    const updatedQuestions = [...buildBaseFixedQuestions(teamLineups), ...extraCustomFixed];

    const sprintDefaultIds = new Set(
      buildSprintExtraQuestions(DEFAULT_TEAM_LINEUPS_2026).map((q) => q.id)
    );
    const extraCustomSprint = sprintExtraTemplate.filter((q) => !sprintDefaultIds.has(q.id));
    const allDrivers = teamLineups.flatMap((l) => l.drivers);
    const rebuiltSprintDefaults = buildSprintExtraQuestions(teamLineups).map((q) =>
      q.type === 'multiple' && q.options.length > 2 ? { ...q, options: allDrivers } : q
    );
    const updatedSprintExtra = [...rebuiltSprintDefaults, ...extraCustomSprint];

    setSavingTemplate(true);
    try {
      await saveConfigTemplate(teamLineups, updatedQuestions, updatedSprintExtra);
      setFixedTemplate(updatedQuestions);
      setSprintExtraTemplate(updatedSprintExtra);
      showToast('Alineación y plantillas actualizadas');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar cambios de pilotos', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleSyncFixedToRace = async (race) => {
    if (!user) return;
    const isSprint = race.format === 'sprint';
    const targetTemplate = isSprint
      ? [...fixedTemplate, ...sprintExtraTemplate]
      : fixedTemplate;
    const bonusQuestions = (race.questions || []).filter((q) => !q.isFixed);
    const existingMap = new Map(
      (race.questions || []).map((q) => [q.text.trim().toLowerCase(), q])
    );

    const synced = targetTemplate.map((fq, idx) => {
      const prev = existingMap.get(fq.text.trim().toLowerCase());
      return {
        id: prev?.id || `q-${race.id}-tpl-${idx}`,
        text: fq.text,
        type: fq.type || 'multiple',
        points: Number(fq.points) || 1,
        options: fq.options || [],
        isFixed: true,
        section: fq.section || 'race',
        correctAnswer: prev?.correctAnswer || '',
      };
    });

    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        ...race,
        questions: [...synced, ...bonusQuestions],
      });
      showToast(`Preguntas sincronizadas en ${race.name}`);
    } catch (err) {
      console.error(err);
      showToast('Error al sincronizar preguntas', 'error');
    }
  };

  const handleUpdateRaceStatus = async (race, newStatus) => {
    if (!user) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        ...race,
        status: newStatus,
      });
      showToast(`Estado de ${race.name} cambiado a ${newStatus}`);
    } catch (err) {
      console.error(err);
      showToast('Error al actualizar el estado', 'error');
    }
  };

  const handleDeleteRace = async (race) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id));
      const associated = predictions.filter((p) => p.raceId === race.id);
      for (const pred of associated) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id));
      }
      setConfirmModal(null);
      showToast(`${race.name} eliminado`);
    } catch (err) {
      console.error(err);
      showToast('Error al eliminar la carrera', 'error');
    }
  };

  const handleAddQuestion = async (race) => {
    if (!user || !newQuestionDraft.text.trim()) {
      showToast('Escribí el texto de la pregunta', 'error');
      return;
    }

    const opts =
      newQuestionDraft.type === 'multiple'
        ? newQuestionDraft.optionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

    if (newQuestionDraft.type === 'multiple' && opts.length < 2) {
      showToast('Agregá al menos 2 opciones separadas por coma', 'error');
      return;
    }

    const newQ = {
      id: `q-${Date.now()}`,
      text: newQuestionDraft.text.trim(),
      type: newQuestionDraft.type,
      points: Number(newQuestionDraft.points) || 1,
      options: opts,
      isFixed: newQuestionDraft.category === 'fixed',
      section: 'race',
      correctAnswer: '',
    };

    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        ...race,
        questions: [...(race.questions || []), newQ],
      });
      setNewQuestionDraft({
        text: '',
        type: 'multiple',
        points: 3,
        optionsText: '',
        category: 'bonus',
      });
      showToast(
        newQ.isFixed ? 'Pregunta fija agregada a la carrera' : 'Pregunta bonus agregada'
      );
    } catch (err) {
      console.error(err);
      showToast('Error al agregar pregunta', 'error');
    }
  };

  const handleDeleteQuestion = async (race, qId) => {
    if (!user) return;
    const updated = (race.questions || []).filter((q) => q.id !== qId);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        ...race,
        questions: updated,
      });
      showToast('Pregunta eliminada');
    } catch (err) {
      console.error(err);
      showToast('Error al eliminar pregunta', 'error');
    }
  };

  const handleSetCorrectAnswer = async (race, qId, answerValue) => {
    if (!user) return;
    const updatedQuestions = (race.questions || []).map((q) =>
      q.id === qId ? { ...q, correctAnswer: answerValue } : q
    );
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        ...race,
        questions: updatedQuestions,
      });
      showToast('Respuesta oficial actualizada');
    } catch (err) {
      console.error(err);
      showToast('Error al actualizar respuesta', 'error');
    }
  };

  const handleSetManualPoints = async (pred, qId, ptsValue) => {
    if (!user) return;
    const parsed = ptsValue === '' ? '' : Math.max(0, Number(ptsValue));
    const newManual = { ...(pred.manualPoints || {}) };
    if (parsed === '') {
      delete newManual[qId];
    } else {
      newManual[qId] = parsed;
    }
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id), {
        ...pred,
        manualPoints: newManual,
      });
    } catch (err) {
      console.error(err);
      showToast('Error al guardar puntaje', 'error');
    }
  };

  const handleResetAllData = async () => {
    if (!user) return;
    try {
      for (const race of races) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id));
      }
      for (const pred of predictions) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id));
      }
      await seedInitialData();
      setConfirmModal(null);
      showToast('Se restauraron los datos de ejemplo');
    } catch (err) {
      console.error(err);
      showToast('Error al restaurar datos', 'error');
    }
  };

  const activeFormRace = races.find((r) => r.id === selectedRaceIdForForm);
  const activeResultRace = races.find((r) => r.id === selectedRaceIdForResults);
  const activeAdminRace = races.find((r) => r.id === selectedRaceIdForAdmin);

  const sprintTemplateCombined = useMemo(
    () => [...fixedTemplate, ...sprintExtraTemplate],
    [fixedTemplate, sprintExtraTemplate]
  );

  const sortedResultsForRace = useMemo(() => {
    if (!activeResultRace) return [];
    const racePreds = predictions.filter((p) => p.raceId === activeResultRace.id);

    return racePreds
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

  return (
    <div className="min-h-screen bg-[#0b0d10] text-zinc-100 font-sans selection:bg-[#e10600] selection:text-white pb-16">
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
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            {toast.message}
          </div>
        </div>
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#17171f] border border-zinc-700/80 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">{confirmModal.title}</h3>
            <p className="text-sm text-zinc-400 mb-6">{confirmModal.message}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 transition"
              >
                Cancelar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#e10600] hover:bg-red-700 transition"
              >
                {confirmModal.confirmText || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#17171f] border border-zinc-700/80 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="bg-[#e10600] text-white font-black italic text-sm px-2 py-0.5 rounded">
                  F1
                </div>
                <h3 className="text-lg font-black uppercase italic text-white">
                  {authMode === 'login' ? 'Iniciar Sesión' : 'Crear Perfil'}
                </h3>
              </div>
              <button
                onClick={() => setShowAuthModal(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-1 p-1 rounded-xl bg-zinc-900 border border-zinc-800 mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                  authMode === 'login'
                    ? 'bg-[#e10600] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Ya tengo cuenta
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                  authMode === 'register'
                    ? 'bg-[#e10600] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Registrarme
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'register' && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Nombre / Apodo
                  </label>
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="Ej: Franco, Cami..."
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    placeholder="tu@email.com"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Contraseña
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                  />
                </div>
              </div>

              {authMode === 'register' && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Equipo Favorito
                    </label>
                    <select
                      value={authForm.favoriteTeam}
                      onChange={(e) =>
                        setAuthForm({ ...authForm, favoriteTeam: e.target.value })
                      }
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#e10600]"
                    >
                      {F1_TEAMS.map((t) => (
                        <option key={t.id} value={t.name}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Piloto Favorito
                    </label>
                    <select
                      value={authForm.favoriteDriver}
                      onChange={(e) =>
                        setAuthForm({ ...authForm, favoriteDriver: e.target.value })
                      }
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#e10600]"
                    >
                      {F1_DRIVERS_2026.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {authError && (
                <p className="text-xs text-red-400 font-medium bg-red-950/50 border border-red-500/30 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 rounded-xl bg-[#e10600] hover:bg-red-700 text-white font-black uppercase tracking-wider text-xs transition shadow-lg shadow-red-900/30 disabled:opacity-50"
              >
                {authBusy
                  ? 'Procesando...'
                  : authMode === 'login'
                  ? 'Entrar a mi cuenta'
                  : 'Crear mi perfil F1'}
              </button>
            </form>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0e0e12]/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="h-1 bg-gradient-to-r from-[#e10600] via-red-500 to-zinc-900" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3.5 gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-[#e10600] text-white font-black italic text-xl px-2.5 py-1 rounded-md tracking-tighter shadow-lg shadow-red-900/30">
                  F1
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-black tracking-tight uppercase leading-none text-white">
                    Prode <span className="text-[#e10600]">Amigos</span>
                  </h1>
                  <p className="text-[11px] text-zinc-400 uppercase tracking-widest font-semibold mt-0.5">
                    Temporada 2026 • Tabla en vivo
                  </p>
                </div>
              </div>

              {!isRegisteredUser && (
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 text-xs font-bold text-white border border-zinc-700"
                >
                  <UserCircle className="w-4 h-4 text-[#e10600]" />
                  Ingresar
                </button>
              )}
            </div>

            <nav className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
              {[
                { id: 'tabla', label: 'Tabla General', icon: Trophy },
                { id: 'prode', label: 'Mis Prodes', icon: Send },
                { id: 'resultados', label: 'Respuestas', icon: Users },
                { id: 'perfil', label: isRegisteredUser ? (currentProfile?.name || 'Mi Perfil') : 'Mi Perfil', icon: UserCircle },
                ...(isAdminUser ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : []),
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                      active
                        ? 'bg-[#e10600] text-white shadow-lg shadow-red-900/30'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/70'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="max-w-[110px] truncate">{tab.label}</span>
                  </button>
                );
              })}

              {isRegisteredUser ? (
                <button
                  onClick={handleLogout}
                  title="Cerrar sesión"
                  className="hidden sm:inline-flex items-center justify-center p-2 ml-1 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800/70 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 ml-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white border border-zinc-700 transition"
                >
                  Ingresar
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {activeTab === 'tabla' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tight text-white">
                  Campeonato General
                </h2>
                <p className="text-sm text-zinc-400 mt-1">
                  Puntaje acumulado automático carrera a carrera. {races.length} GP registrados.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('prode')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#e10600] hover:bg-red-700 text-white font-bold text-sm transition shadow-lg shadow-red-900/25"
              >
                <Send className="w-4 h-4" />
                Mis Prodes
              </button>
            </div>

            {leaderboard.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:items-end md:pb-4">
                {leaderboard.slice(0, 3).map((player, index) => {
                  const isFirst = index === 0;
                  const isSecond = index === 1;
                  const styles = isFirst
                    ? 'border-amber-400/50 bg-gradient-to-br from-amber-500/15 via-[#15181e] to-[#15181e] shadow-amber-900/10 md:order-2 md:-translate-y-4 md:pb-8'
                    : isSecond
                    ? 'border-zinc-300/40 bg-gradient-to-br from-zinc-300/10 via-[#15181e] to-[#15181e] md:order-1 md:-translate-y-1 md:pb-6'
                    : 'border-orange-600/40 bg-gradient-to-br from-orange-700/15 via-[#15181e] to-[#15181e] md:order-3 md:translate-y-3';
                  const badgeColor = isFirst
                    ? 'bg-amber-400 text-zinc-950'
                    : isSecond
                    ? 'bg-zinc-200 text-zinc-950'
                    : 'bg-orange-500 text-zinc-950';

                  return (
                    <div
                      key={player.name}
                      className={`relative rounded-2xl border p-5 shadow-xl overflow-hidden ${styles}`}
                    >
                      <div className="flex items-start justify-between">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-black text-sm italic ${badgeColor}`}
                        >
                          P{index + 1}
                        </span>
                        <Trophy
                          className={`w-6 h-6 ${
                            isFirst
                              ? 'text-amber-400'
                              : isSecond
                              ? 'text-zinc-300'
                              : 'text-orange-500'
                          }`}
                        />
                      </div>
                      <div className="mt-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={player.name} photoURL={player.photoURL} size="md" />
                          <h3 className="text-xl font-black text-white truncate">{player.name}</h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          <TeamBadge teamName={player.favoriteTeam} compact />
                          {player.favoriteDriver && (
                            <span className="text-[10px] text-zinc-400 font-medium">
                              {player.favoriteDriver}
                            </span>
                          )}
                        </div>
                        <div className="flex items-baseline gap-2 mt-2.5">
                          <span className="text-3xl font-black italic text-white">
                            {player.totalPoints}
                          </span>
                          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                            pts
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                        <span>
                          Victorias GP: <strong className="text-zinc-200">{player.wins}</strong>
                        </span>
                        <span>
                          Aciertos plenos: <strong className="text-zinc-200">{player.exactHits}</strong>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="font-bold uppercase tracking-wider text-xs text-zinc-300 flex items-center gap-2">
                  <Flag className="w-4 h-4 text-[#e10600]" />
                  Posiciones Completas
                </h3>
                <span className="text-xs text-zinc-500">{leaderboard.length} participantes</span>
              </div>

              {leaderboard.length === 0 ? (
                <div className="p-10 text-center text-zinc-400">
                  Todavía no hay prodes cargados. ¡Sé el primero en enviar el tuyo!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-900/70 text-[11px] uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
                        <th className="py-3 px-4 w-16 text-center">Pos</th>
                        <th className="py-3 px-4">Participante</th>
                        <th className="py-3 px-4 text-center">Puntos</th>
                        <th className="py-3 px-4 text-center hidden sm:table-cell">GP Ganados</th>
                        {races.map((r) => (
                          <th
                            key={r.id}
                            className="py-3 px-3 text-center whitespace-nowrap max-w-[120px] truncate"
                            title={r.name}
                          >
                            {r.name.replace(/^GP de\s+/i, '')}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 text-sm">
                      {leaderboard.map((row, idx) => (
                        <tr key={row.name} className="hover:bg-zinc-800/40 transition-colors">
                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-md font-black italic text-xs ${
                                idx === 0
                                  ? 'bg-amber-400 text-zinc-950'
                                  : idx === 1
                                  ? 'bg-zinc-200 text-zinc-950'
                                  : idx === 2
                                  ? 'bg-orange-500 text-zinc-950'
                                  : 'bg-zinc-800 text-zinc-300'
                              }`}
                            >
                              {idx + 1}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <UserAvatar name={row.name} photoURL={row.photoURL} size="sm" />
                              <div className="flex flex-col">
                                <span>{row.name}</span>
                                {(row.favoriteTeam || row.favoriteDriver) && (
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <TeamBadge teamName={row.favoriteTeam} compact />
                                    {row.favoriteDriver && (
                                      <span className="text-[10px] text-zinc-500 font-medium">
                                        {row.favoriteDriver}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="inline-block px-3 py-1 rounded-lg bg-[#e10600]/15 text-[#ff4d47] border border-[#e10600]/30 font-black italic">
                              {row.totalPoints}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center text-zinc-300 font-semibold hidden sm:table-cell">
                            {row.wins}
                          </td>
                          {races.map((r) => {
                            const pts = row.racePoints[r.id];
                            return (
                              <td
                                key={r.id}
                                className="py-3.5 px-3 text-center font-medium text-zinc-300"
                              >
                                {pts !== undefined ? (
                                  <span
                                    className={
                                      pts > 0 ? 'text-white font-semibold' : 'text-zinc-500'
                                    }
                                  >
                                    {pts}
                                  </span>
                                ) : (
                                  <span className="text-zinc-600">—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'prode' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tight text-white">
                Mis Prodes
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Elegí el Gran Premio abierto y completá tus pronósticos antes de la clasificación.
              </p>
            </div>

            {races.length === 0 ? (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-8 text-center text-zinc-400">
                Todavía no hay carreras cargadas. El administrador debe crear la primera fecha.
              </div>
            ) : (
              <form
                onSubmit={handleSubmitProde}
                className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-6 shadow-2xl"
              >
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                    Gran Premio
                  </label>
                  <select
                    value={selectedRaceIdForForm}
                    onChange={(e) => handleFormRaceChange(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-[#e10600]"
                  >
                    {races.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} — {r.status}
                      </option>
                    ))}
                  </select>
                </div>

                {activeFormRace && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800">
                      <div>
                        <p className="text-sm font-bold text-white">{activeFormRace.circuit}</p>
                        <p className="text-xs text-zinc-400">{activeFormRace.date}</p>
                      </div>
                      <StatusBadge status={activeFormRace.status} />
                    </div>

                    {isRegisteredUser && currentProfile ? (
                      <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-700/80 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={currentProfile.name}
                            photoURL={currentProfile.photoURL}
                            size="md"
                          />
                          <div>
                            <p className="text-sm font-black text-white flex items-center gap-2">
                              {currentProfile.name}
                              <TeamBadge teamName={currentProfile.favoriteTeam} compact />
                            </p>
                            <p className="text-xs text-zinc-400">
                              Pronóstico vinculado a tu perfil • {currentProfile.favoriteDriver}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('perfil')}
                          className="text-xs font-bold text-zinc-300 hover:text-white underline"
                        >
                          Editar perfil
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                            Tu nombre
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode('register');
                              setShowAuthModal(true);
                            }}
                            className="text-[11px] font-bold text-[#e10600] hover:underline"
                          >
                            Crear perfil con email →
                          </button>
                        </div>
                        <input
                          type="text"
                          list="participants-list"
                          value={participantName}
                          onChange={(e) => setParticipantName(e.target.value)}
                          placeholder="Ej: Fran, Cami, Nico..."
                          disabled={activeFormRace.status !== 'Abierto'}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#e10600] disabled:opacity-50"
                        />
                        <datalist id="participants-list">
                          {knownParticipants.map((p) => (
                            <option key={p} value={p} />
                          ))}
                        </datalist>
                      </div>
                    )}

                    <div className="space-y-5 pt-2 border-t border-zinc-800">
                      {(activeFormRace.questions || []).map((q, idx) => (
                        <div
                          key={q.id}
                          className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <label className="font-bold text-white text-sm sm:text-base">
                              <span className="text-[#e10600] mr-1.5">#{idx + 1}</span>
                              {q.text}
                              <span
                                className={`ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider align-middle border ${
                                  q.section === 'sprint'
                                    ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                                    : q.isFixed
                                    ? 'bg-zinc-800 text-zinc-200 border-zinc-600'
                                    : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                }`}
                              >
                                {q.section === 'sprint' ? 'Sprint' : q.isFixed ? 'Fija' : 'Bonus GP'}
                              </span>
                            </label>
                            <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                              {q.points} pts
                            </span>
                          </div>

                          {q.type === 'multiple' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {(q.options || []).map((opt) => {
                                const selected = formAnswers[q.id] === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    disabled={activeFormRace.status !== 'Abierto'}
                                    onClick={() =>
                                      setFormAnswers((prev) => ({ ...prev, [q.id]: opt }))
                                    }
                                    className={`text-left px-3.5 py-2.5 rounded-lg border text-sm font-medium transition flex items-center justify-between ${
                                      selected
                                        ? 'bg-[#e10600]/20 border-[#e10600] text-white shadow-inner'
                                        : 'bg-zinc-900 border-zinc-700/80 text-zinc-300 hover:border-zinc-500'
                                    } disabled:opacity-50`}
                                  >
                                    <span>{opt}</span>
                                    {selected && <Check className="w-4 h-4 text-[#e10600]" />}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center gap-1.5 text-[11px] text-amber-400 font-semibold uppercase tracking-wider mb-1.5">
                                <Sparkles className="w-3.5 h-3.5" />
                                Pregunta de aproximación
                              </div>
                              <input
                                type="text"
                                value={formAnswers[q.id] || ''}
                                onChange={(e) =>
                                  setFormAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                                }
                                placeholder="Escribí tu estimación..."
                                disabled={activeFormRace.status !== 'Abierto'}
                                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#e10600] disabled:opacity-50"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={activeFormRace.status !== 'Abierto' || isSubmitting}
                      className="w-full py-3.5 rounded-xl bg-[#e10600] hover:bg-red-700 text-white font-black uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-red-900/30 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                      {isSubmitting ? 'Guardando...' : 'Enviar mi Prode'}
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
        )}

        {activeTab === 'resultados' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tight text-white">
                  Respuestas y Resultados
                </h2>
                <p className="text-sm text-zinc-400 mt-1">
                  Mirá qué puso cada uno y cuántos puntos se llevó en la fecha.
                </p>
              </div>
              <div className="w-full sm:w-72">
                <select
                  value={selectedRaceIdForResults}
                  onChange={(e) => setSelectedRaceIdForResults(e.target.value)}
                  className="w-full bg-[#15181e] border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm font-semibold focus:outline-none focus:border-[#e10600]"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.status})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeResultRace && (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
                {sortedResultsForRace.length === 0 ? (
                  <div className="p-10 text-center text-zinc-400">
                    Nadie cargó pronósticos para este Gran Premio todavía.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-zinc-900/80 text-[11px] uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
                          <th className="py-3.5 px-4 sticky left-0 bg-zinc-900/95 z-10">
                            Participante
                          </th>
                          <th className="py-3.5 px-4 text-center">Pts GP</th>
                          {(activeResultRace.questions || []).map((q, idx) => (
                            <th key={q.id} className="py-3.5 px-4 min-w-[160px]" title={q.text}>
                              <span className="text-[#e10600] mr-1">#{idx + 1}</span>
                              <span className="line-clamp-1">{q.text}</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/70 text-sm">
                        {sortedResultsForRace.map((row, idx) => (
                          <tr key={row.id} className="hover:bg-zinc-800/30 transition">
                            <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap sticky left-0 bg-[#15181e]">
                              <div className="flex items-center gap-2.5">
                                <span className="text-zinc-500 text-xs font-semibold w-4">
                                  {idx + 1}.
                                </span>
                                <UserAvatar
                                  name={row.participant}
                                  photoURL={
                                    (row.userId && profileByUid[row.userId]?.photoURL) ||
                                    profileByName[row.participant?.trim().toLowerCase()]
                                      ?.photoURL ||
                                    ''
                                  }
                                  size="sm"
                                />
                                <span>{row.participant}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className="inline-block px-3 py-1 rounded-lg bg-[#e10600]/15 text-[#ff4d47] border border-[#e10600]/30 font-black italic">
                                {row.totalRacePoints}
                              </span>
                            </td>
                            {(activeResultRace.questions || []).map((q) => {
                              const info = row.details[q.id] || {
                                value: '',
                                points: 0,
                                status: 'none',
                              };
                              return (
                                <td key={q.id} className="py-3.5 px-4 align-top">
                                  <div className="text-zinc-200 font-medium text-xs sm:text-sm">
                                    {info.value || <span className="text-zinc-500">—</span>}
                                  </div>
                                  <div className="mt-1">
                                    {info.status === 'exact' && (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                                        <CheckCircle2 className="w-3 h-3" />+{info.points} pts
                                      </span>
                                    )}
                                    {info.status === 'partial' && (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded">
                                        <Sparkles className="w-3 h-3" />+{info.points} pts
                                      </span>
                                    )}
                                    {info.status === 'wrong' && (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-zinc-500 bg-zinc-800/70 px-1.5 py-0.5 rounded">
                                        <XCircle className="w-3 h-3" />0 pts
                                      </span>
                                    )}
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'perfil' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tight text-white">
                Mi Perfil F1
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Personalizá tu piloto y equipo favorito y revisá tus estadísticas en el torneo.
              </p>
            </div>

            {!isRegisteredUser ? (
              <div className="bg-[#17171f] border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
                <h3 className="text-xl font-black text-white">
                  Creá tu perfil para guardar tu escudería y estadísticas
                </h3>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setAuthMode('register');
                      setShowAuthModal(true);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#e10600] hover:bg-red-700 text-white font-bold text-sm transition"
                  >
                    Registrarme
                  </button>
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setShowAuthModal(true);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-sm border border-zinc-700 transition"
                  >
                    Ya tengo cuenta
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#17171f] border border-zinc-800 rounded-2xl p-4 text-center">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold">
                      Posición
                    </p>
                    <p className="text-2xl font-black italic text-amber-400 mt-1">
                      {myStats.rank ? `P${myStats.rank}` : '—'}
                    </p>
                  </div>
                  <div className="bg-[#17171f] border border-zinc-800 rounded-2xl p-4 text-center">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold">
                      Puntos Totales
                    </p>
                    <p className="text-2xl font-black italic text-white mt-1">
                      {myStats.totalPoints}
                    </p>
                  </div>
                  <div className="bg-[#17171f] border border-zinc-800 rounded-2xl p-4 text-center">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold">
                      Carreras Jugadas
                    </p>
                    <p className="text-2xl font-black italic text-white mt-1">
                      {myStats.racesPlayed}
                    </p>
                  </div>
                  <div className="bg-[#17171f] border border-zinc-800 rounded-2xl p-4 text-center">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold">
                      Aciertos Exactos
                    </p>
                    <p className="text-2xl font-black italic text-emerald-400 mt-1">
                      {myStats.exactHits}
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleSaveProfile}
                  className="bg-[#17171f] border border-zinc-800 rounded-2xl p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                    <div className="flex items-center gap-3.5">
                      <div className="relative">
                        <UserAvatar
                          name={profileDraft.name || user.email}
                          photoURL={profileDraft.photoURL}
                          size="lg"
                        />
                        <label
                          title="Cambiar foto de perfil"
                          className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#e10600] hover:bg-red-700 border-2 border-[#17171f] text-white flex items-center justify-center cursor-pointer transition shadow-lg"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <div>
                        <p className="font-black text-white">{profileDraft.name || 'Sin nombre'}</p>
                        <p className="text-xs text-zinc-400">{user.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-300 bg-red-950/40 hover:bg-red-900/40 border border-red-500/30 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Cerrar sesión
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                      Nombre / Apodo visible
                    </label>
                    <input
                      type="text"
                      value={profileDraft.name}
                      onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#e10600]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                        Equipo Favorito
                      </label>
                      <select
                        value={profileDraft.favoriteTeam}
                        onChange={(e) =>
                          setProfileDraft({ ...profileDraft, favoriteTeam: e.target.value })
                        }
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#e10600]"
                      >
                        {F1_TEAMS.map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                        Piloto Favorito
                      </label>
                      <select
                        value={profileDraft.favoriteDriver}
                        onChange={(e) =>
                          setProfileDraft({ ...profileDraft, favoriteDriver: e.target.value })
                        }
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#e10600]"
                      >
                        {F1_DRIVERS_2026.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="w-full py-3 rounded-xl bg-[#e10600] hover:bg-red-700 text-white font-black uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {savingProfile ? 'Guardando...' : 'Guardar Cambios de Perfil'}
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {activeTab === 'admin' && isAdminUser && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tight text-white flex items-center gap-2">
                  Panel Admin
                  <Unlock className="w-5 h-5 text-emerald-400" />
                </h2>
                <p className="text-sm text-zinc-400 mt-1">
                  Acceso exclusivo para <strong className="text-zinc-200">{user?.email}</strong>.
                </p>
              </div>

              <button
                onClick={() =>
                  setConfirmModal({
                    title: '¿Restaurar datos de ejemplo?',
                    message:
                      'Esto va a borrar todas las carreras y prodes actuales y volver a cargar datos de muestra.',
                    confirmText: 'Sí, restaurar',
                    onConfirm: handleResetAllData,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar demo
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto border-b border-zinc-800 pb-3">
              {[
                { id: 'puntuar', label: 'Puntuar Carrera', icon: Award },
                { id: 'carreras', label: 'Carreras', icon: SlidersHorizontal },
                { id: 'plantilla_carrera', label: 'Plantilla Carrera', icon: Flag },
                { id: 'plantilla_sprint', label: 'Plantilla Sprint', icon: Sparkles },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setAdminSubTab(t.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition ${
                      adminSubTab === t.id
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {adminSubTab === 'puntuar' && (
              <div className="space-y-6">
                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Seleccioná el GP a corregir
                    </label>
                    <select
                      value={selectedRaceIdForAdmin}
                      onChange={(e) => setSelectedRaceIdForAdmin(e.target.value)}
                      className="w-full sm:w-80 bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-white font-semibold focus:outline-none focus:border-[#e10600]"
                    >
                      {races.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeAdminRace && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400 font-semibold mr-1">Estado:</span>
                      {['Abierto', 'Cerrado', 'Finalizado'].map((st) => (
                        <button
                          key={st}
                          onClick={() => handleUpdateRaceStatus(activeAdminRace, st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                            activeAdminRace.status === st
                              ? 'bg-[#e10600] border-[#e10600] text-white'
                              : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {activeAdminRace && (
                  <div className="space-y-6">
                    <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
                      <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        1. Respuestas Oficiales del GP
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(activeAdminRace.questions || []).map((q, idx) => (
                          <div
                            key={q.id}
                            className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-bold text-white">
                                #{idx + 1} {q.text}
                              </span>
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                                {q.points} pts
                              </span>
                            </div>

                            {q.type === 'multiple' ? (
                              <select
                                value={q.correctAnswer || ''}
                                onChange={(e) =>
                                  handleSetCorrectAnswer(activeAdminRace, q.id, e.target.value)
                                }
                                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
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
                                onBlur={(e) =>
                                  handleSetCorrectAnswer(activeAdminRace, q.id, e.target.value)
                                }
                                placeholder="Valor real (solo referencia)"
                                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden">
                      <div className="p-5 border-b border-zinc-800">
                        <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-400" />
                          2. Puntuar Aproximaciones o Ajustes Manuales
                        </h3>
                      </div>

                      {adminRacePreds.length === 0 ? (
                        <div className="p-8 text-center text-zinc-500 text-sm">
                          Aún no hay respuestas enviadas para este GP.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-zinc-900/80 text-[11px] uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
                                <th className="py-3 px-4">Participante</th>
                                {(activeAdminRace.questions || []).map((q, idx) => (
                                  <th key={q.id} className="py-3 px-4 min-w-[170px]">
                                    <span className="text-[#e10600] mr-1">#{idx + 1}</span>
                                    {q.type === 'aproximacion' ? '⭐ Aprox' : 'Exacta'} ({q.points}p)
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/70 text-sm">
                              {adminRacePreds.map((pred) => (
                                <tr key={pred.id} className="hover:bg-zinc-800/30">
                                  <td className="py-3 px-4 font-bold text-white whitespace-nowrap">
                                    {pred.participant}
                                  </td>
                                  {(activeAdminRace.questions || []).map((q) => {
                                    const ans = pred.answers ? pred.answers[q.id] : '';
                                    const manualVal =
                                      pred.manualPoints &&
                                      pred.manualPoints[q.id] !== undefined
                                        ? pred.manualPoints[q.id]
                                        : '';
                                    return (
                                      <td key={q.id} className="py-3 px-4">
                                        <div className="text-xs text-zinc-300 font-medium mb-1.5">
                                          {ans || '—'}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="number"
                                            min="0"
                                            step="0.5"
                                            value={manualVal}
                                            onChange={(e) =>
                                              handleSetManualPoints(pred, q.id, e.target.value)
                                            }
                                            placeholder={
                                              q.type === 'aproximacion' ? 'Pts' : 'Auto'
                                            }
                                            className="w-16 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                                          />
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleSetManualPoints(pred, q.id, q.points)
                                            }
                                            className="px-2 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold"
                                          >
                                            +{q.points}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleSetManualPoints(pred, q.id, 0)
                                            }
                                            className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-[10px] font-bold"
                                          >
                                            0
                                          </button>
                                        </div>
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {adminSubTab === 'plantilla_carrera' && (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black uppercase tracking-wider text-white flex items-center gap-2">
                      <Flag className="w-4 h-4 text-[#e10600]" />
                      Plantilla Carrera (sin pregunta de Safety Car)
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Estas preguntas base se usan en carreras normales y también se heredan en la Plantilla Sprint.
                    </p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {fixedTemplate.length} preguntas
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {fixedTemplate.map((fq, idx) => (
                    <div
                      key={fq.id}
                      className="flex items-start justify-between gap-3 p-3 rounded-xl bg-zinc-900/80 border border-zinc-800"
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-white truncate">
                          <span className="text-[#e10600] mr-1.5">F{idx + 1}</span>
                          {fq.text}
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          {fq.type === 'multiple' ? 'Opción exacta' : 'Aproximación'} •{' '}
                          <strong className="text-zinc-200">{fq.points} pts</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={savingTemplate}
                        onClick={() => handleDeleteFixedQuestion(fq.id)}
                        className="p-1.5 text-zinc-500 hover:text-red-400 transition shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-zinc-950/60 border border-dashed border-zinc-700 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={newFixedDraft.text}
                      onChange={(e) =>
                        setNewFixedDraft({ ...newFixedDraft, text: e.target.value })
                      }
                      placeholder="Nueva pregunta fija para Plantilla Carrera..."
                      className="sm:col-span-6 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                    <select
                      value={newFixedDraft.type}
                      onChange={(e) =>
                        setNewFixedDraft({ ...newFixedDraft, type: e.target.value })
                      }
                      className="sm:col-span-4 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    >
                      <option value="multiple">Opción exacta</option>
                      <option value="aproximacion">Aproximación</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={newFixedDraft.points}
                      onChange={(e) =>
                        setNewFixedDraft({ ...newFixedDraft, points: e.target.value })
                      }
                      placeholder="Pts"
                      className="sm:col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                  </div>
                  {newFixedDraft.type === 'multiple' && (
                    <input
                      type="text"
                      value={newFixedDraft.optionsText}
                      onChange={(e) =>
                        setNewFixedDraft({ ...newFixedDraft, optionsText: e.target.value })
                      }
                      placeholder="Opciones separadas por coma"
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                  )}
                  <button
                    type="button"
                    disabled={savingTemplate}
                    onClick={handleAddFixedQuestion}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-bold text-xs transition disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar a Plantilla Carrera
                  </button>
                </div>
              </div>
            )}

            {adminSubTab === 'plantilla_sprint' && (
              <div className="space-y-6">
                <div className="bg-[#15181e] border border-sky-500/30 rounded-2xl p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black uppercase tracking-wider text-white">
                          Plantilla Sprint
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">
                          Extra sobre Plantilla Carrera
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Incluye las {fixedTemplate.length} preguntas de Plantilla Carrera más{' '}
                        {sprintExtraTemplate.length} preguntas extra de Sprint (total:{' '}
                        {sprintTemplateCombined.length}).
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">
                      Base heredada de Plantilla Carrera ({fixedTemplate.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {fixedTemplate.map((fq, idx) => (
                        <div
                          key={fq.id}
                          className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-300 flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            <strong className="text-zinc-500 mr-1.5">C{idx + 1}</strong>
                            {fq.text}
                          </span>
                          <span className="text-[10px] font-bold text-zinc-400 shrink-0">
                            {fq.points}p
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-zinc-800">
                    <h4 className="text-xs font-black uppercase tracking-wider text-sky-300 flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/40 text-[10px]">
                        SPRINT
                      </span>
                      Preguntas extra de Sprint ({sprintExtraTemplate.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {sprintExtraTemplate.map((sq, idx) => (
                        <div
                          key={sq.id}
                          className="flex items-start justify-between gap-3 p-3 rounded-xl bg-sky-950/25 border border-sky-500/30"
                        >
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-white">
                              <span className="text-sky-400 mr-1.5">S{idx + 1}</span>
                              {sq.text}
                            </p>
                            <p className="text-[11px] text-sky-200/70 mt-0.5">
                              {sq.type === 'multiple' ? 'Opción exacta' : 'Aproximación'} •{' '}
                              <strong>{sq.points} pts</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={savingTemplate}
                            onClick={() => handleDeleteSprintExtraQuestion(sq.id)}
                            className="p-1.5 text-zinc-400 hover:text-red-400 transition shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-zinc-950/60 border border-dashed border-sky-500/40 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        value={newSprintBonusDraft.text}
                        onChange={(e) =>
                          setNewSprintBonusDraft({ ...newSprintBonusDraft, text: e.target.value })
                        }
                        placeholder="Nueva pregunta bonus / extra para Sprint..."
                        className="sm:col-span-6 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                      />
                      <select
                        value={newSprintBonusDraft.type}
                        onChange={(e) =>
                          setNewSprintBonusDraft({ ...newSprintBonusDraft, type: e.target.value })
                        }
                        className="sm:col-span-4 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                      >
                        <option value="multiple">Opción exacta</option>
                        <option value="aproximacion">Aproximación</option>
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={newSprintBonusDraft.points}
                        onChange={(e) =>
                          setNewSprintBonusDraft({ ...newSprintBonusDraft, points: e.target.value })
                        }
                        placeholder="Pts"
                        className="sm:col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                      />
                    </div>
                    {newSprintBonusDraft.type === 'multiple' && (
                      <input
                        type="text"
                        value={newSprintBonusDraft.optionsText}
                        onChange={(e) =>
                          setNewSprintBonusDraft({
                            ...newSprintBonusDraft,
                            optionsText: e.target.value,
                          })
                        }
                        placeholder="Opciones separadas por coma"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                      />
                    )}
                    <button
                      type="button"
                      disabled={savingTemplate}
                      onClick={handleAddSprintExtraQuestion}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-zinc-950 font-bold text-xs transition disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Agregar extra a Plantilla Sprint
                    </button>
                  </div>
                </div>
              </div>
            )}

            {adminSubTab === 'carreras' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateRace}
                  className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4"
                >
                  <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#e10600]" />
                    Crear Nuevo Gran Premio
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <input
                      type="text"
                      value={newRace.name}
                      onChange={(e) => setNewRace({ ...newRace, name: e.target.value })}
                      placeholder="Ej: GP de Japón"
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                    <input
                      type="text"
                      value={newRace.circuit}
                      onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                      placeholder="Circuito (ej: Suzuka)"
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                    <input
                      type="date"
                      value={newRace.date}
                      onChange={(e) => setNewRace({ ...newRace, date: e.target.value })}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                    <select
                      value={newRace.format}
                      onChange={(e) => setNewRace({ ...newRace, format: e.target.value })}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    >
                      <option value="race">Carrera normal</option>
                      <option value="sprint">Fin de semana Sprint</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-[#e10600] hover:bg-red-700 text-white font-bold text-sm rounded-xl px-4 py-2.5 transition flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Agregar GP
                    </button>
                  </div>
                </form>

                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-white">
                      Grilla de Pilotos por Equipo (cambios a mitad de año)
                    </h4>
                    <button
                      type="button"
                      disabled={savingTemplate}
                      onClick={handleSaveLineupsToTemplate}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#e10600] hover:bg-red-700 text-white font-bold text-xs transition disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Guardar grilla y actualizar plantillas
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {teamLineups.map((l) => (
                      <div
                        key={l.team}
                        className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2"
                      >
                        <div className="text-[11px] font-black uppercase tracking-wider text-zinc-300">
                          {l.team}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={l.drivers[0]}
                            onChange={(e) =>
                              handleUpdateLineupDriver(l.team, 0, e.target.value)
                            }
                            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#e10600]"
                          />
                          <input
                            type="text"
                            value={l.drivers[1]}
                            onChange={(e) =>
                              handleUpdateLineupDriver(l.team, 1, e.target.value)
                            }
                            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#e10600]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {races.map((race) => {
                    const isExpanded = expandedRaceId === race.id;
                    return (
                      <div
                        key={race.id}
                        className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden"
                      >
                        <div
                          onClick={() => setExpandedRaceId(isExpanded ? '' : race.id)}
                          className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-zinc-800/30 transition"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <StatusBadge status={race.status} />
                            <div className="truncate">
                              <h4 className="font-black text-white truncate flex items-center gap-2">
                                <span>{race.name}</span>
                                {race.format === 'sprint' && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">
                                    Sprint
                                  </span>
                                )}
                              </h4>
                              <p className="text-xs text-zinc-400">
                                {race.circuit} • {race.date} • {(race.questions || []).length}{' '}
                                preguntas
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmModal({
                                  title: `¿Eliminar ${race.name}?`,
                                  message:
                                    'Se borrará el Gran Premio junto con todos los prodes enviados para esa fecha.',
                                  confirmText: 'Eliminar GP',
                                  onConfirm: () => handleDeleteRace(race),
                                });
                              }}
                              className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/40 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            {isExpanded ? (
                              <ChevronUp className="w-5 h-5 text-zinc-400" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-zinc-400" />
                            )}
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="p-5 pt-0 border-t border-zinc-800 space-y-5 mt-2">
                            <div className="pt-4 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                Preguntas de este GP
                              </span>
                              <button
                                type="button"
                                onClick={() => handleSyncFixedToRace(race)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Sincronizar plantilla ({race.format === 'sprint' ? 'Sprint' : 'Carrera'})
                              </button>
                            </div>

                            <div className="space-y-2.5">
                              {(race.questions || []).map((q, idx) => (
                                <div
                                  key={q.id}
                                  className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800"
                                >
                                  <div>
                                    <p className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                                      <span>
                                        #{idx + 1} {q.text}
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                          q.section === 'sprint'
                                            ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                                            : q.isFixed
                                            ? 'bg-zinc-800 text-zinc-300 border-zinc-600'
                                            : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                        }`}
                                      >
                                        {q.section === 'sprint'
                                          ? 'Sprint'
                                          : q.isFixed
                                          ? 'Fija'
                                          : 'Bonus GP'}
                                      </span>
                                    </p>
                                    <p className="text-xs text-zinc-400 mt-0.5">
                                      {q.points} pts
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => handleDeleteQuestion(race, q.id)}
                                    className="p-1.5 text-zinc-500 hover:text-red-400 transition"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>

                            <div className="p-4 rounded-xl bg-zinc-950/60 border border-dashed border-zinc-700 space-y-3">
                              <h5 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                                Agregar pregunta bonus (o fija) a {race.name}
                              </h5>
                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <input
                                  type="text"
                                  value={newQuestionDraft.text}
                                  onChange={(e) =>
                                    setNewQuestionDraft({
                                      ...newQuestionDraft,
                                      text: e.target.value,
                                    })
                                  }
                                  placeholder="Ej: ¿Habrá lluvia en algún momento?"
                                  className="sm:col-span-5 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                                />
                                <select
                                  value={newQuestionDraft.category}
                                  onChange={(e) =>
                                    setNewQuestionDraft({
                                      ...newQuestionDraft,
                                      category: e.target.value,
                                    })
                                  }
                                  className="sm:col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                                >
                                  <option value="bonus">Bonus GP</option>
                                  <option value="fixed">Fija</option>
                                </select>
                                <select
                                  value={newQuestionDraft.type}
                                  onChange={(e) =>
                                    setNewQuestionDraft({
                                      ...newQuestionDraft,
                                      type: e.target.value,
                                    })
                                  }
                                  className="sm:col-span-3 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                                >
                                  <option value="multiple">Opción exacta</option>
                                  <option value="aproximacion">Aproximación</option>
                                </select>
                                <input
                                  type="number"
                                  min="1"
                                  value={newQuestionDraft.points}
                                  onChange={(e) =>
                                    setNewQuestionDraft({
                                      ...newQuestionDraft,
                                      points: e.target.value,
                                    })
                                  }
                                  placeholder="Pts"
                                  className="sm:col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                                />
                              </div>

                              {newQuestionDraft.type === 'multiple' && (
                                <input
                                  type="text"
                                  value={newQuestionDraft.optionsText}
                                  onChange={(e) =>
                                    setNewQuestionDraft({
                                      ...newQuestionDraft,
                                      optionsText: e.target.value,
                                    })
                                  }
                                  placeholder="Opciones separadas por coma"
                                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                                />
                              )}

                              <button
                                onClick={() => handleAddQuestion(race)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-bold text-xs transition"
                              >
                                <Save className="w-3.5 h-3.5" />
                                Guardar pregunta
                              </button>
                            </div>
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
