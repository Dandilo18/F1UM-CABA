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
  writeBatch as fsWriteBatch,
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
const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : {
        apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || 'demo-key',
        authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
        projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || 'demo-project',
        storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || '',
        appId: import.meta.env?.VITE_FIREBASE_APP_ID || '',
      };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'prode-f1-default';

// Único administrador autorizado (en minúsculas)
const ADMIN_EMAILS = ['daniloydante11@gmail.com'];

// --- BANDERAS REALES (SVG/IMG SIN LETRAS TIPO "BH") ---
const COUNTRY_FLAG_OPTIONS = [
  { code: 'BH', label: 'Baréin' },
  { code: 'SA', label: 'Arabia Saudita' },
  { code: 'AU', label: 'Australia' },
  { code: 'JP', label: 'Japón' },
  { code: 'CN', label: 'China' },
  { code: 'US', label: 'Estados Unidos' },
  { code: 'CA', label: 'Canadá' },
  { code: 'MC', label: 'Mónaco' },
  { code: 'PT', label: 'Portugal' },
  { code: 'GB', label: 'Reino Unido' },
  { code: 'AT', label: 'Austria' },
  { code: 'BE', label: 'Bélgica' },
  { code: 'HU', label: 'Hungría' },
  { code: 'IT', label: 'Italia' },
  { code: 'ES', label: 'España' },
  { code: 'AZ', label: 'Azerbaiyán' },
  { code: 'TR', label: 'Turquía' },
  { code: 'SG', label: 'Singapur' },
  { code: 'MX', label: 'México' },
  { code: 'BR', label: 'Brasil' },
  { code: 'QA', label: 'Catar' },
  { code: 'AE', label: 'Emiratos Árabes Unidos' },
  { code: 'NL', label: 'Países Bajos' },
  { code: 'AR', label: 'Argentina' },
];

const GP_PRESETS_2027 = [
  { name: 'GP de Baréin', circuit: 'Sakhir', flag: 'BH' },
  { name: 'GP de Arabia Saudita', circuit: 'Yeda', flag: 'SA' },
  { name: 'GP de Australia', circuit: 'Melbourne', flag: 'AU' },
  { name: 'GP de Japón', circuit: 'Suzuka', flag: 'JP' },
  { name: 'GP de China', circuit: 'Shanghái', flag: 'CN' },
  { name: 'GP de Estados Unidos (Miami)', circuit: 'Miami', flag: 'US' },
  { name: 'GP de Canadá', circuit: 'Montreal', flag: 'CA' },
  { name: 'GP de Mónaco', circuit: 'Montecarlo', flag: 'MC' },
  { name: 'GP de Portugal', circuit: 'Portimão', flag: 'PT' },
  { name: 'GP de Reino Unido', circuit: 'Silverstone', flag: 'GB' },
  { name: 'GP de Austria', circuit: 'Spielberg', flag: 'AT' },
  { name: 'GP de Bélgica', circuit: 'Spa-Francorchamps', flag: 'BE' },
  { name: 'GP de Hungría', circuit: 'Budapest', flag: 'HU' },
  { name: 'GP de Italia', circuit: 'Monza', flag: 'IT' },
  { name: 'GP de España', circuit: 'Madrid', flag: 'ES' },
  { name: 'GP de Azerbaiyán', circuit: 'Bakú', flag: 'AZ' },
  { name: 'GP de Turquía', circuit: 'Estambul', flag: 'TR' },
  { name: 'GP de Singapur', circuit: 'Marina Bay', flag: 'SG' },
  { name: 'GP de Estados Unidos (Austin)', circuit: 'Austin', flag: 'US' },
  { name: 'GP de México', circuit: 'Ciudad de México', flag: 'MX' },
  { name: 'GP de Brasil', circuit: 'São Paulo', flag: 'BR' },
  { name: 'GP de Estados Unidos (Las Vegas)', circuit: 'Las Vegas', flag: 'US' },
  { name: 'GP de Catar', circuit: 'Lusail', flag: 'QA' },
  { name: 'GP de Emiratos Árabes Unidos', circuit: 'Abu Dabi', flag: 'AE' },
];

const normalizeCountryCode = (codeOrName) => {
  if (!codeOrName) return '';
  const cleaned = String(codeOrName).trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(cleaned)) return cleaned;
  const map = {
    BAREIN: 'BH',
    BAHREIN: 'BH',
    'ARABIA SAUDITA': 'SA',
    AUSTRALIA: 'AU',
    JAPON: 'JP',
    CHINA: 'CN',
    'ESTADOS UNIDOS': 'US',
    CANADA: 'CA',
    MONACO: 'MC',
    PORTUGAL: 'PT',
    'REINO UNIDO': 'GB',
    AUSTRIA: 'AT',
    BELGICA: 'BE',
    HUNGRIA: 'HU',
    ITALIA: 'IT',
    ESPANA: 'ES',
    AZERBAIYAN: 'AZ',
    TURQUIA: 'TR',
    SINGAPUR: 'SG',
    MEXICO: 'MX',
    BRASIL: 'BR',
    CATAR: 'QA',
    QATAR: 'QA',
    'EMIRATOS ARABES UNIDOS': 'AE',
    'ABU DABI': 'AE',
    ARGENTINA: 'AR',
  };
  return map[cleaned] || '';
};

const CountryFlag = ({ code, label = '', className = 'w-6 h-4' }) => {
  const [failed, setFailed] = useState(false);
  const iso = normalizeCountryCode(code);

  if (!iso || failed) {
    return (
      <span
        className="inline-flex items-center justify-center text-sm leading-none select-none"
        title={label || 'Bandera'}
      >
        🏁
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w40/${iso.toLowerCase()}.png`}
      alt={label || iso}
      title={label || iso}
      onError={() => setFailed(true)}
      className={`${className} rounded-[3px] object-cover border border-white/15 shrink-0 bg-zinc-900`}
    />
  );
};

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
    options: [l.drivers[0], l.drivers[1], 'Ambos abandonan (cuenta DNF, DNS y/o DSQ)'],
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
  ];
};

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
  // --- ESTADOS DE AUTENTICACIÓN Y DATOS ---
  const [user, setUser] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [races, setRaces] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- CALENDARIO DESPLEGABLE Y EDITOR DE SESIONES ---
  const [expandedCalendarRaceId, setExpandedCalendarRaceId] = useState('');
  const [scheduleRaceId, setScheduleRaceId] = useState('');
  const [scheduleDraft, setScheduleDraft] = useState({
    date: '',
    flag: 'BH',
    weekendLabel: '',
    hasSprint: false,
    sessions: [],
  });
  const [newSessionDraft, setNewSessionDraft] = useState({
    name: '',
    day: 'Viernes',
    time: '',
  });

  // --- MODAL DE AUTENTICACIÓN ---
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

  // --- EDITOR DE MI PERFIL ---
  const [profileDraft, setProfileDraft] = useState({
    name: '',
    favoriteTeam: 'Ferrari',
    favoriteDriver: 'Franco Colapinto',
    photoURL: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // --- NAVEGACIÓN Y UI ---
  const [activeTab, setActiveTab] = useState('tabla');
  const [toast, setToast] = useState(null);

  // --- FORMULARIO PRODE ---
  const [selectedRaceIdForForm, setSelectedRaceIdForForm] = useState('');
  const [participantName, setParticipantName] = useState('');
  const [formAnswers, setFormAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- RESPUESTAS Y RESULTADOS ---
  const [selectedRaceIdForResults, setSelectedRaceIdForResults] = useState('');

  // --- PANEL ADMIN ---
  const [adminSubTab, setAdminSubTab] = useState('puntuar');
  const [selectedRaceIdForAdmin, setSelectedRaceIdForAdmin] = useState('');
  const [expandedRaceId, setExpandedRaceId] = useState('');

  const [newRace, setNewRace] = useState({
    presetKey: '',
    name: '',
    circuit: '',
    flag: 'BH',
    date: new Date().toISOString().split('T')[0],
    weekendLabel: '',
    hasSprint: false,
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

  // --- 1. AUTENTICACIÓN FIREBASE ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error al autenticar:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // --- 2. SUSCRIPCIONES A FIRESTORE ---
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
      },
      (err) => {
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
          if (Array.isArray(data?.lineups)) setTeamLineups(data.lineups);
          if (Array.isArray(data?.questions)) setFixedTemplate(data.questions);
        }
      },
      (err) => {
        console.error('Error leyendo plantilla de preguntas fijas:', err);
      }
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
    if (!scheduleRaceId) {
      setScheduleRaceId(races[0].id);
    }
  }, [races]);

  useEffect(() => {
    const target = races.find((r) => r.id === scheduleRaceId);
    if (target) {
      setScheduleDraft({
        date: target.date || '',
        flag: target.flag || 'BH',
        weekendLabel: target.weekendLabel || '',
        hasSprint: Boolean(target.hasSprint),
        sessions: Array.isArray(target.sessions) ? target.sessions : [],
      });
    }
  }, [scheduleRaceId, races]);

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

  // --- ACCIONES DEL ADMIN ---
  const handleCreateRace = async (e) => {
    e.preventDefault();
    if (!isAdminUser || !newRace.name.trim()) {
      showToast('Poné un nombre para el Gran Premio', 'error');
      return;
    }
    const id = `${normalizeId(newRace.name)}-${Date.now().toString().slice(-4)}`;
    const inheritedFixedQuestions = fixedTemplate.map((fq, idx) => ({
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
      flag: normalizeCountryCode(newRace.flag) || 'BH',
      date: newRace.date,
      weekendLabel: newRace.weekendLabel.trim() || newRace.date,
      hasSprint: Boolean(newRace.hasSprint),
      sessions: [],
      status: newRace.status,
      questions: inheritedFixedQuestions,
      createdAt: Date.now(),
    };
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), raceObj);
      setNewRace({
        presetKey: '',
        name: '',
        circuit: '',
        flag: 'BH',
        date: new Date().toISOString().split('T')[0],
        weekendLabel: '',
        hasSprint: false,
        status: 'Abierto',
      });
      setExpandedRaceId(id);
      setSelectedRaceIdForAdmin(id);
      setScheduleRaceId(id);
      showToast(`${raceObj.name} creado con ${inheritedFixedQuestions.length} preguntas fijas`);
    } catch (err) {
      console.error(err);
      showToast('Error al crear la carrera', 'error');
    }
  };

  const handleClearAllRaces = async () => {
    if (!isAdminUser) return;
    try {
      const batch = fsWriteBatch(db);
      races.forEach((r) => {
        batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'races', r.id));
      });
      await batch.commit();
      setScheduleRaceId('');
      setSelectedRaceIdForAdmin('');
      setConfirmModal(null);
      showToast('Se borraron todas las carreras. Ya podés cargarlas vos.');
    } catch (err) {
      console.error(err);
      showToast('Error al borrar carreras', 'error');
    }
  };

  const handleAddSessionToDraft = () => {
    if (!newSessionDraft.name.trim() || !newSessionDraft.time.trim()) {
      showToast('Completá el nombre y el horario de la sesión', 'error');
      return;
    }
    setScheduleDraft((prev) => ({
      ...prev,
      sessions: [
        ...prev.sessions,
        {
          id: `s-${Date.now()}`,
          name: newSessionDraft.name.trim(),
          day: newSessionDraft.day,
          time: newSessionDraft.time.trim(),
        },
      ],
    }));
    setNewSessionDraft({ name: '', day: 'Viernes', time: '' });
  };

  const handleRemoveSessionFromDraft = (sessionId) => {
    setScheduleDraft((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  };

  const handleSaveRaceSchedule = async () => {
    if (!isAdminUser || !scheduleRaceId) return;
    const target = races.find((r) => r.id === scheduleRaceId);
    if (!target) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', target.id), {
        ...target,
        date: scheduleDraft.date,
        flag: normalizeCountryCode(scheduleDraft.flag) || 'BH',
        weekendLabel: scheduleDraft.weekendLabel.trim() || scheduleDraft.date,
        hasSprint: Boolean(scheduleDraft.hasSprint),
        sessions: scheduleDraft.sessions,
      });
      showToast(`Fecha, Sprint y sesiones guardados en ${target.name}`);
    } catch (err) {
      console.error(err);
      showToast('Error al guardar sesiones', 'error');
    }
  };

  const handleAddFixedQuestion = async () => {
    if (!isAdminUser || !newFixedDraft.text.trim()) {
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
      },
    ];
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        questions: updated,
        lineups: teamLineups,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updated);
      setNewFixedDraft({ text: '', type: 'multiple', points: 3, optionsText: '' });
      showToast('Pregunta fija guardada en la plantilla');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar pregunta fija', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteFixedQuestion = async (fixedId) => {
    if (!isAdminUser) return;
    const updated = fixedTemplate.filter((q) => q.id !== fixedId);
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        questions: updated,
        lineups: teamLineups,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updated);
      showToast('Pregunta fija quitada de la plantilla');
    } catch (err) {
      console.error(err);
      showToast('Error al quitar pregunta fija', 'error');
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
    if (!isAdminUser) return;
    const extraCustomFixed = fixedTemplate.filter(
      (q) =>
        !q.id.startsWith('fixed-pole') &&
        !q.id.startsWith('fixed-q11') &&
        !q.id.startsWith('fixed-q17') &&
        !q.id.startsWith('fixed-p1') &&
        !q.id.startsWith('fixed-p2') &&
        !q.id.startsWith('fixed-p3') &&
        !q.id.startsWith('fixed-fl') &&
        !q.id.startsWith('fixed-gain') &&
        !q.id.startsWith('fixed-lose') &&
        !q.id.startsWith('fixed-dotd') &&
        !q.id.startsWith('fixed-pitstop') &&
        !q.id.startsWith('fixed-team-pts') &&
        !q.id.startsWith('fixed-h2h-') &&
        !q.id.startsWith('fixed-dnf-count') &&
        !q.id.startsWith('fixed-lapped-count')
    );
    const updatedQuestions = [...buildBaseFixedQuestions(teamLineups), ...extraCustomFixed];
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        lineups: teamLineups,
        questions: updatedQuestions,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updatedQuestions);
      showToast('Alineación y preguntas fijas actualizadas');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar cambios de pilotos', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleSyncFixedToRace = async (race) => {
    if (!isAdminUser) return;
    const bonusQuestions = (race.questions || []).filter((q) => !q.isFixed);
    const existingFixedMap = new Map(
      (race.questions || []).filter((q) => q.isFixed).map((q) => [q.text.trim().toLowerCase(), q])
    );

    const syncedFixed = fixedTemplate.map((fq, idx) => {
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

    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        ...race,
        questions: [...syncedFixed, ...bonusQuestions],
      });
      showToast(`Preguntas fijas sincronizadas en ${race.name}`);
    } catch (err) {
      console.error(err);
      showToast('Error al sincronizar preguntas fijas', 'error');
    }
  };

  const handleUpdateRaceStatus = async (race, newStatus) => {
    if (!isAdminUser) return;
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
    if (!isAdminUser) return;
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
    if (!isAdminUser || !newQuestionDraft.text.trim()) {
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
      showToast(newQ.isFixed ? 'Pregunta fija agregada a la carrera' : 'Pregunta bonus agregada');
    } catch (err) {
      console.error(err);
      showToast('Error al agregar pregunta', 'error');
    }
  };

  const handleDeleteQuestion = async (race, qId) => {
    if (!isAdminUser) return;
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
    if (!isAdminUser) return;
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
    if (!isAdminUser) return;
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

  const activeFormRace = races.find((r) => r.id === selectedRaceIdForForm);
  const activeResultRace = races.find((r) => r.id === selectedRaceIdForResults);
  const activeAdminRace = races.find((r) => r.id === selectedRaceIdForAdmin);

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
          Cargando telemetría de F1UM CABA...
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
                  authMode === 'login' ? 'bg-[#e10600] text-white' : 'text-zinc-400 hover:text-white'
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
                    placeholder="Tu nombre"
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
                      onChange={(e) => setAuthForm({ ...authForm, favoriteTeam: e.target.value })}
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
                      onChange={(e) => setAuthForm({ ...authForm, favoriteDriver: e.target.value })}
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
                {authBusy ? 'Procesando...' : authMode === 'login' ? 'Entrar a mi cuenta' : 'Crear mi perfil F1'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* HEADER F1UM CABA */}
      <header className="sticky top-0 z-40 bg-[#0e0e12]/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="h-1 bg-gradient-to-r from-[#e10600] via-red-500 to-zinc-900" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3.5 gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/f1-logo.jpg"
                  alt="F1UM CABA"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-9 h-9 rounded-lg object-cover border border-zinc-700"
                />
                <div>
                  <h1 className="text-lg sm:text-xl font-black tracking-tight uppercase leading-none text-white">
                    F1UM <span className="text-[#e10600]">CABA</span>
                  </h1>
                  <p className="text-[11px] text-zinc-400 uppercase tracking-widest font-semibold mt-0.5">
                    Temporada 2026 • {races.length} GP cargados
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
                { id: 'calendario', label: 'Calendario', icon: Calendar },
                { id: 'prode', label: 'Mis Prodes', icon: Send },
                { id: 'resultados', label: 'Respuestas', icon: Users },
                {
                  id: 'perfil',
                  label: isRegisteredUser ? currentProfile?.name || 'Mi Perfil' : 'Mi Perfil',
                  icon: UserCircle,
                },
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
        {/* ================= VISTA 1: TABLA GENERAL ================= */}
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
                          Aciertos plenos:{' '}
                          <strong className="text-zinc-200">{player.exactHits}</strong>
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
                                    className={pts > 0 ? 'text-white font-semibold' : 'text-zinc-500'}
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

        {/* ================= VISTA 1.5: CALENDARIO DESPLEGABLE ================= */}
        {activeTab === 'calendario' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tight text-white">
                Calendario
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Tocá un Gran Premio para desplegar sus sesiones, días y horarios.
              </p>
            </div>
            {races.length === 0 ? (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-8 text-center text-zinc-400">
                Todavía no hay carreras cargadas.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {races.map((r, idx) => {
                  const isOpen = expandedCalendarRaceId === r.id;
                  return (
                    <div
                      key={r.id}
                      className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <CountryFlag code={r.flag} label={r.name} className="w-7 h-5" />
                            <div>
                              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
                                Ronda {idx + 1}
                              </span>
                              <h3 className="text-base font-black text-white leading-tight">
                                {r.name}
                              </h3>
                              <p className="text-xs text-zinc-400">{r.circuit}</p>
                            </div>
                          </div>
                          <StatusBadge status={r.status} />
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                          <span className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800">
                            {r.weekendLabel || r.date}
                          </span>
                          {r.hasSprint && (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 font-bold text-[11px]">
                              Sprint
                            </span>
                          )}
                        </div>
                        {isOpen && (
                          <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2">
                            {(r.sessions || []).length === 0 ? (
                              <p className="text-xs text-zinc-500 italic">Sin sesiones cargadas.</p>
                            ) : (
                              (r.sessions || []).map((s) => (
                                <div
                                  key={s.id}
                                  className="flex items-center justify-between text-xs bg-zinc-900/70 border border-zinc-800 rounded-lg px-3 py-2"
                                >
                                  <span className="font-semibold text-white">
                                    {s.day} • {s.name}
                                  </span>
                                  <span className="text-amber-300 font-bold">{s.time}</span>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedCalendarRaceId(isOpen ? '' : r.id)}
                        className="w-full py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5"
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                        {isOpen ? 'Ocultar sesiones' : 'Ver sesiones y horarios'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= VISTA 2: MIS PRODES ================= */}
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
                      <div className="flex items-center gap-2.5">
                        <CountryFlag code={activeFormRace.flag} className="w-6 h-4" />
                        <div>
                          <p className="text-sm font-bold text-white">{activeFormRace.circuit}</p>
                          <p className="text-xs text-zinc-400">
                            {activeFormRace.weekendLabel || activeFormRace.date}
                          </p>
                        </div>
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
                          placeholder="Tu nombre"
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
                                  q.isFixed
                                    ? 'bg-zinc-800 text-zinc-200 border-zinc-600'
                                    : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                }`}
                              >
                                {q.isFixed ? 'Fija' : 'Bonus GP'}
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

        {/* ================= VISTA 3: RESPUESTAS Y RESULTADOS ================= */}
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
              <>
                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5">
                      <CountryFlag code={activeResultRace.flag} className="w-7 h-5" />
                      <div>
                        <h3 className="text-lg font-black text-white">{activeResultRace.name}</h3>
                        <p className="text-xs text-zinc-400">{activeResultRace.circuit}</p>
                      </div>
                    </div>
                    <StatusBadge status={activeResultRace.status} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {(activeResultRace.questions || []).map((q, idx) => (
                      <div
                        key={q.id}
                        className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800"
                      >
                        <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                          <span className="font-bold">Pregunta #{idx + 1}</span>
                          <span className="text-zinc-300 font-semibold">{q.points} pts</span>
                        </div>
                        <p className="text-xs font-medium text-zinc-200 line-clamp-2 mb-2">
                          {q.text}
                        </p>
                        <div className="text-xs">
                          <span className="text-zinc-500">Oficial: </span>
                          {q.correctAnswer ? (
                            <span className="font-bold text-emerald-400">{q.correctAnswer}</span>
                          ) : (
                            <span className="italic text-zinc-500">Pendiente</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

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
                              <th
                                key={q.id}
                                className="py-3.5 px-4 min-w-[160px]"
                                title={q.text}
                              >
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
                                  <div className="flex flex-col">
                                    <span>{row.participant}</span>
                                    <div className="mt-0.5">
                                      <TeamBadge
                                        teamName={
                                          (row.userId && profileByUid[row.userId]?.favoriteTeam) ||
                                          profileByName[row.participant?.trim().toLowerCase()]
                                            ?.favoriteTeam ||
                                          row.favoriteTeam
                                        }
                                        compact
                                      />
                                    </div>
                                  </div>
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
                                      {info.status === 'pending' && (
                                        <span className="text-[10px] text-zinc-500 italic">
                                          Pendiente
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
              </>
            )}
          </div>
        )}

        {/* ================= VISTA 4: MI PERFIL ================= */}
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
                <div className="w-14 h-14 rounded-2xl bg-[#e10600]/15 border border-[#e10600]/30 text-[#e10600] flex items-center justify-center mx-auto">
                  <UserCircle className="w-8 h-8" />
                </div>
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
                      <div className="mt-2">
                        <TeamBadge teamName={profileDraft.favoriteTeam} />
                      </div>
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

        {/* ================= VISTA 5: PANEL ADMIN ================= */}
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
            </div>

            <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
              <button
                onClick={() => setAdminSubTab('puntuar')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition ${
                  adminSubTab === 'puntuar'
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Award className="w-4 h-4" />
                Puntuar Carrera
              </button>
              <button
                onClick={() => setAdminSubTab('carreras')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition ${
                  adminSubTab === 'carreras'
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Gestionar Carreras y Sesiones
              </button>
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
                                      pred.manualPoints && pred.manualPoints[q.id] !== undefined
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
                                            placeholder={q.type === 'aproximacion' ? 'Pts' : 'Auto'}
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
                                            onClick={() => handleSetManualPoints(pred, q.id, 0)}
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

            {adminSubTab === 'carreras' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#15181e] border border-zinc-800 rounded-2xl p-4">
                  <div className="text-xs text-zinc-400">
                    Podés vaciar todas las carreras de Firestore para empezar desde cero.
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmModal({
                        title: '¿Borrar todas las carreras?',
                        message:
                          'Se eliminarán todos los Grandes Premios cargados en Firestore. Esta acción no se puede deshacer.',
                        confirmText: 'Borrar todas',
                        onConfirm: handleClearAllRaces,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-200 bg-red-950 hover:bg-red-900 border border-red-700 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Borrar todas las carreras
                  </button>
                </div>

                {/* CREAR NUEVA CARRERA CON PRESETS DE 24 GP */}
                <form
                  onSubmit={handleCreateRace}
                  className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#e10600]" />
                      Crear Nuevo Gran Premio
                    </h3>
                    <select
                      value={newRace.presetKey}
                      onChange={(e) => {
                        const found = GP_PRESETS_2027.find((p) => p.name === e.target.value);
                        if (found) {
                          setNewRace({
                            ...newRace,
                            presetKey: found.name,
                            name: found.name,
                            circuit: found.circuit,
                            flag: found.flag,
                          });
                        }
                      }}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="">Elegir de los 24 GP...</option>
                      {GP_PRESETS_2027.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name} ({p.circuit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <input
                      type="text"
                      value={newRace.name}
                      onChange={(e) => setNewRace({ ...newRace, name: e.target.value })}
                      placeholder="Ej: GP de Baréin"
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                    <input
                      type="text"
                      value={newRace.circuit}
                      onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                      placeholder="Circuito (ej: Sakhir)"
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                    <input
                      type="date"
                      value={newRace.date}
                      onChange={(e) => setNewRace({ ...newRace, date: e.target.value })}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#e10600]"
                    />
                    <label className="flex items-center gap-2 text-xs font-bold text-amber-300 px-2">
                      <input
                        type="checkbox"
                        checked={newRace.hasSprint}
                        onChange={(e) => setNewRace({ ...newRace, hasSprint: e.target.checked })}
                      />
                      Sprint
                    </label>
                    <button
                      type="submit"
                      className="bg-[#e10600] hover:bg-red-700 text-white font-bold text-sm rounded-xl px-4 py-2.5 transition flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Agregar GP
                    </button>
                  </div>
                </form>

                {/* EDITOR DE FECHA, BANDERA, SPRINT Y SESIONES */}
                {races.length > 0 && (
                  <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-400" />
                        Fechas, Bandera, Sprint y Sesiones
                      </h3>
                      <select
                        value={scheduleRaceId}
                        onChange={(e) => setScheduleRaceId(e.target.value)}
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-white font-semibold"
                      >
                        {races.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        type="date"
                        value={scheduleDraft.date}
                        onChange={(e) => setScheduleDraft({ ...scheduleDraft, date: e.target.value })}
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                      />
                      <input
                        type="text"
                        value={scheduleDraft.weekendLabel}
                        onChange={(e) =>
                          setScheduleDraft({ ...scheduleDraft, weekendLabel: e.target.value })
                        }
                        placeholder="Ej: 12 al 14 de marzo"
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                      />
                      <div className="flex items-center gap-2">
                        <CountryFlag code={scheduleDraft.flag} className="w-7 h-5" />
                        <select
                          value={normalizeCountryCode(scheduleDraft.flag) || 'BH'}
                          onChange={(e) =>
                            setScheduleDraft({ ...scheduleDraft, flag: e.target.value })
                          }
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                        >
                          {COUNTRY_FLAG_OPTIONS.map((opt) => (
                            <option key={opt.code} value={opt.code}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <label className="flex items-center gap-2 text-xs font-bold text-amber-300 px-2">
                        <input
                          type="checkbox"
                          checked={scheduleDraft.hasSprint}
                          onChange={(e) =>
                            setScheduleDraft({ ...scheduleDraft, hasSprint: e.target.checked })
                          }
                        />
                        Fin de semana Sprint
                      </label>
                    </div>

                    <div className="space-y-2">
                      {scheduleDraft.sessions.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs"
                        >
                          <span className="font-bold text-white">
                            {s.day} • {s.name} — <span className="text-amber-300">{s.time}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSessionFromDraft(s.id)}
                            className="text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                      <select
                        value={newSessionDraft.day}
                        onChange={(e) =>
                          setNewSessionDraft({ ...newSessionDraft, day: e.target.value })
                        }
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        {['Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newSessionDraft.name}
                        onChange={(e) =>
                          setNewSessionDraft({ ...newSessionDraft, name: e.target.value })
                        }
                        placeholder="Ej: Clasificación / Sprint / Carrera"
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={newSessionDraft.time}
                        onChange={(e) =>
                          setNewSessionDraft({ ...newSessionDraft, time: e.target.value })
                        }
                        placeholder="Ej: 12:00 ARG"
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={handleAddSessionToDraft}
                        className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl px-3 py-2"
                      >
                        + Agregar sesión
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveRaceSchedule}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs uppercase"
                    >
                      <Save className="w-4 h-4" />
                      Guardar Fecha, Sprint y Sesiones
                    </button>
                  </div>
                )}

                {/* PLANTILLA DE PREGUNTAS FIJAS */}
                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                        <Flag className="w-4 h-4 text-[#e10600]" />
                        Preguntas Fijas de Temporada
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Cada Gran Premio nuevo hereda estas preguntas automáticamente.
                      </p>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                      {fixedTemplate.length} fijas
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

                  <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-dashed border-zinc-700 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        value={newFixedDraft.text}
                        onChange={(e) => setNewFixedDraft({ ...newFixedDraft, text: e.target.value })}
                        placeholder="Nueva pregunta fija"
                        className="sm:col-span-6 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e10600]"
                      />
                      <select
                        value={newFixedDraft.type}
                        onChange={(e) => setNewFixedDraft({ ...newFixedDraft, type: e.target.value })}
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
                      Agregar a plantilla fija
                    </button>
                  </div>

                  <div className="pt-4 border-t border-zinc-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-white">
                          Grilla de Pilotos por Equipo
                        </h4>
                      </div>
                      <button
                        type="button"
                        disabled={savingTemplate}
                        onClick={handleSaveLineupsToTemplate}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#e10600] hover:bg-red-700 text-white font-bold text-xs transition disabled:opacity-50"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Guardar grilla y actualizar fijas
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
                              onChange={(e) => handleUpdateLineupDriver(l.team, 0, e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#e10600]"
                            />
                            <input
                              type="text"
                              value={l.drivers[1]}
                              onChange={(e) => handleUpdateLineupDriver(l.team, 1, e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#e10600]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* LISTA DE CARRERAS */}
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
                            <CountryFlag code={race.flag} className="w-6 h-4" />
                            <StatusBadge status={race.status} />
                            <div className="truncate">
                              <h4 className="font-black text-white truncate">{race.name}</h4>
                              <p className="text-xs text-zinc-400">
                                {race.circuit} • {race.weekendLabel || race.date} •{' '}
                                {(race.questions || []).length} preguntas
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
                                Sincronizar fijas de temporada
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
                                          q.isFixed
                                            ? 'bg-zinc-800 text-zinc-300 border-zinc-600'
                                            : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                        }`}
                                      >
                                        {q.isFixed ? 'Fija' : 'Bonus GP'}
                                      </span>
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
                                  placeholder="Ej: ¿Habrá lluvia?"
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
