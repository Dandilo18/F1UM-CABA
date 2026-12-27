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
  writeBatch,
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

// Lista de los 24 Grandes Premios y circuitos solicitados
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

// --- EQUIPOS Y PILOTOS F1 2026 ---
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

  if (!question.correctAnswer) return { points: 0, status: 'pending' };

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

  const [adminSubTab, setAdminSubTab] = useState('puntuar');
  const [selectedRaceIdForAdmin, setSelectedRaceIdForAdmin] = useState('');
  const [expandedRaceId, setExpandedRaceId] = useState('');
  const [expandedCalendarRaceId, setExpandedCalendarRaceId] = useState('');

  // Crear nuevo GP (arranca vacío, con selector rápido de los 24 países)
  const [newRace, setNewRace] = useState({
    presetKey: '',
    name: '',
    circuit: '',
    flag: 'BH',
    date: '2027-03-14',
    weekendLabel: '',
    hasSprint: false,
    status: 'Abierto',
  });

  // Editor de sesiones/fechas/sprint para el GP seleccionado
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

  useEffect(() => {
    if (!user) return;

    const racesRef = collection(db, 'artifacts', appId, 'public', 'data', 'races');
    const predsRef = collection(db, 'artifacts', appId, 'public', 'data', 'predictions');
    const profilesRef = collection(db, 'artifacts', appId, 'public', 'data', 'profiles');

    const unsubRaces = onSnapshot(
      racesRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.round || a.createdAt || 0) - (b.round || b.createdAt || 0));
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
      (snapshot) => setPredictions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Error leyendo predicciones:', err)
    );

    const unsubProfiles = onSnapshot(
      profilesRef,
      (snapshot) => setProfiles(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Error leyendo perfiles:', err)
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
      (err) => console.error('Error leyendo plantilla:', err)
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
      if (currentProfile.name && !participantName) setParticipantName(currentProfile.name);
    }
  }, [currentProfile]);

  useEffect(() => {
    if (races.length === 0) return;
    if (!selectedRaceIdForForm) setSelectedRaceIdForForm(races[0].id);
    if (!selectedRaceIdForResults) setSelectedRaceIdForResults(races[0].id);
    if (!selectedRaceIdForAdmin) setSelectedRaceIdForAdmin(races[0].id);
    if (!scheduleRaceId) setScheduleRaceId(races[0].id);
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
          const res = calculateAnswerScore(q, pred.answers?.[q.id] || '', pred.manualPoints);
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
          raceScores.forEach((entry) => {
            if (entry.raceTotal === topScore) stats[entry.key].wins += 1;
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
    return {
      rank: entry ? leaderboard.indexOf(entry) + 1 : null,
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
        const cred = await createUserWithEmailAndPassword(auth, authForm.email.trim(), authForm.password);
        const profilePayload = {
          id: cred.user.uid,
          email: cred.user.email,
          name: authForm.name.trim(),
          favoriteTeam: authForm.favoriteTeam,
          favoriteDriver: authForm.favoriteDriver,
          updatedAt: Date.now(),
        };
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'profiles', cred.user.uid), profilePayload);
        setShowAuthModal(false);
        showToast(`¡Bienvenido, ${profilePayload.name}!`);
      } else {
        await signInWithEmailAndPassword(auth, authForm.email.trim(), authForm.password);
        setShowAuthModal(false);
        showToast('Sesión iniciada correctamente.');
      }
    } catch (err) {
      console.error(err);
      setAuthError('No se pudo completar la autenticación. Revisá email y contraseña.');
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
    if (!user || !isRegisteredUser) return;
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
      showToast('Perfil actualizado');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar perfil', 'error');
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
      showToast('Foto lista. Tocá Guardar Cambios.');
    } catch (err) {
      console.error(err);
      showToast('Error al procesar imagen', 'error');
    }
  };

  const handleSubmitProde = async (e) => {
    e.preventDefault();
    if (!user) return;
    const race = races.find((r) => r.id === selectedRaceIdForForm);
    if (!race) return;
    const cleanName = (currentProfile?.name || participantName || '').trim();
    if (!cleanName) {
      showToast('Ingresá tu nombre o iniciá sesión', 'error');
      return;
    }
    if (race.status !== 'Abierto') {
      showToast('Este GP ya no recibe pronósticos', 'error');
      return;
    }
    const unanswered = (race.questions || []).filter(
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

      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', predId), {
        id: predId,
        raceId: race.id,
        userId: isRegisteredUser ? user.uid : null,
        participant: cleanName,
        favoriteTeam: currentProfile?.favoriteTeam || '',
        favoriteDriver: currentProfile?.favoriteDriver || '',
        answers: formAnswers,
        manualPoints: existingPred ? existingPred.manualPoints || {} : {},
        submittedAt: Date.now(),
      });
      showToast(`¡Prode de ${cleanName} guardado!`);
      setSelectedRaceIdForResults(race.id);
      setActiveTab('resultados');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar prode', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- ADMIN: BORRAR TODAS LAS CARRERAS ---
  const handleClearAllRaces = async () => {
    if (!isAdminUser) return;
    try {
      const batch = writeBatch(db);
      races.forEach((r) => {
        batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'races', r.id));
      });
      await batch.commit();
      setScheduleRaceId('');
      setSelectedRaceIdForForm('');
      setSelectedRaceIdForResults('');
      setSelectedRaceIdForAdmin('');
      setConfirmModal(null);
      showToast('Se borraron todas las carreras. Ya podés cargarlas vos.');
    } catch (err) {
      console.error(err);
      showToast('Error al borrar carreras', 'error');
    }
  };

  // --- ADMIN: CREAR GP ---
  const handleCreateRace = async (e) => {
    e.preventDefault();
    if (!isAdminUser || !newRace.name.trim()) return;
    const id = `${normalizeId(newRace.name)}-${Date.now().toString().slice(-4)}`;
    const inheritedFixed = fixedTemplate.map((fq, idx) => ({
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
      round: races.length + 1,
      name: newRace.name.trim(),
      circuit: newRace.circuit.trim() || 'Circuito F1',
      flag: normalizeCountryCode(newRace.flag) || 'BH',
      date: newRace.date,
      weekendLabel: newRace.weekendLabel.trim() || newRace.date,
      hasSprint: Boolean(newRace.hasSprint),
      status: newRace.status,
      sessions: [],
      questions: inheritedFixed,
      createdAt: Date.now(),
    };

    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), raceObj);
      setNewRace({
        presetKey: '',
        name: '',
        circuit: '',
        flag: 'BH',
        date: '2027-03-28',
        weekendLabel: '',
        hasSprint: false,
        status: 'Abierto',
      });
      setScheduleRaceId(id);
      setSelectedRaceIdForForm(id);
      setSelectedRaceIdForResults(id);
      setSelectedRaceIdForAdmin(id);
      showToast(`${raceObj.name} creado. Ya podés cargar fechas y sesiones.`);
    } catch (err) {
      console.error(err);
      showToast('Error al crear GP', 'error');
    }
  };

  // --- ADMIN: SESIONES, FECHAS Y SPRINT ---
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

  const handleUpdateRaceStatus = async (race, newStatus) => {
    if (!isAdminUser) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        ...race,
        status: newStatus,
      });
      showToast(`Estado de ${race.name}: ${newStatus}`);
    } catch (err) {
      console.error(err);
      showToast('Error al actualizar estado', 'error');
    }
  };

  const handleDeleteRace = async (race) => {
    if (!isAdminUser) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id));
      for (const pred of predictions.filter((p) => p.raceId === race.id)) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id));
      }
      setConfirmModal(null);
      showToast(`${race.name} eliminado`);
    } catch (err) {
      console.error(err);
      showToast('Error al eliminar GP', 'error');
    }
  };

  const handleAddFixedQuestion = async () => {
    if (!isAdminUser || !newFixedDraft.text.trim()) return;
    const opts =
      newFixedDraft.type === 'multiple'
        ? newFixedDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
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
        lineups: teamLineups,
        questions: updated,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updated);
      setNewFixedDraft({ text: '', type: 'multiple', points: 3, optionsText: '' });
      showToast('Pregunta fija guardada');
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
        lineups: teamLineups,
        questions: updated,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updated);
      showToast('Pregunta fija eliminada');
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
    const extraCustomFixed = fixedTemplate.filter((q) => !q.id.startsWith('fixed-'));
    const updatedQuestions = [...buildBaseFixedQuestions(teamLineups), ...extraCustomFixed];
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        lineups: teamLineups,
        questions: updatedQuestions,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updatedQuestions);
      showToast('Grilla actualizada');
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
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: [...syncedFixed, ...bonusQuestions],
    });
    showToast(`Preguntas fijas sincronizadas en ${race.name}`);
  };

  const handleAddQuestion = async (race) => {
    if (!isAdminUser || !newQuestionDraft.text.trim()) return;
    const opts =
      newQuestionDraft.type === 'multiple'
        ? newQuestionDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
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
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: [...(race.questions || []), newQ],
    });
    setNewQuestionDraft({ text: '', type: 'multiple', points: 3, optionsText: '', category: 'bonus' });
    showToast('Pregunta agregada');
  };

  const handleDeleteQuestion = async (race, qId) => {
    if (!isAdminUser) return;
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: (race.questions || []).filter((q) => q.id !== qId),
    });
    showToast('Pregunta eliminada');
  };

  const handleSetCorrectAnswer = async (race, qId, answerValue) => {
    if (!isAdminUser) return;
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: (race.questions || []).map((q) =>
        q.id === qId ? { ...q, correctAnswer: answerValue } : q
      ),
    });
    showToast('Respuesta oficial actualizada');
  };

  const handleSetManualPoints = async (pred, qId, ptsValue) => {
    if (!isAdminUser) return;
    const newManual = { ...(pred.manualPoints || {}) };
    if (ptsValue === '') delete newManual[qId];
    else newManual[qId] = Math.max(0, Number(ptsValue));
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id), {
      ...pred,
      manualPoints: newManual,
    });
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
          const res = calculateAnswerScore(q, pred.answers?.[q.id] || '', pred.manualPoints);
          total += res.points;
          details[q.id] = { value: pred.answers?.[q.id] || '', ...res };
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
          Cargando F1UM CABA...
        </p>
      </div>
    );
  }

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
                className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700"
              >
                Cancelar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#e10600] hover:bg-red-700"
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
              <h3 className="text-lg font-black uppercase italic text-white">
                {authMode === 'login' ? 'Iniciar Sesión' : 'Crear Perfil'}
              </h3>
              <button onClick={() => setShowAuthModal(false)} className="text-zinc-400 hover:text-white">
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
                className={`flex-1 py-2 rounded-lg text-xs font-bold ${
                  authMode === 'login' ? 'bg-[#e10600] text-white' : 'text-zinc-400'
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
                className={`flex-1 py-2 rounded-lg text-xs font-bold ${
                  authMode === 'register' ? 'bg-[#e10600] text-white' : 'text-zinc-400'
                }`}
              >
                Registrarme
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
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
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="tu@email.com"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="Contraseña"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white"
                />
              </div>
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 rounded-xl bg-[#e10600] hover:bg-red-700 text-white font-black uppercase text-xs"
              >
                {authBusy ? 'Procesando...' : authMode === 'login' ? 'Entrar' : 'Crear Perfil'}
              </button>
            </form>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0e0e12]/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="h-1 bg-gradient-to-r from-[#e10600] via-red-500 to-zinc-900" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3.5 gap-3">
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
                <h1 className="text-lg sm:text-xl font-black uppercase leading-none text-white">
                  F1UM <span className="text-[#e10600]">CABA</span>
                </h1>
                <p className="text-[11px] text-zinc-400 uppercase tracking-widest font-semibold mt-0.5">
                  Prode F1 • {races.length} GP cargados
                </p>
              </div>
            </div>

            <nav className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: 'tabla', label: 'Tabla General', icon: Trophy },
                { id: 'calendario', label: 'Calendario', icon: Calendar },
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
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                      active
                        ? 'bg-[#e10600] text-white'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/70'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}

              {isRegisteredUser ? (
                <button
                  onClick={handleLogout}
                  title="Cerrar sesión"
                  className="p-2 ml-1 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800/70"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="ml-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white border border-zinc-700"
                >
                  Ingresar
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* TABLA GENERAL */}
        {activeTab === 'tabla' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase italic text-white">
                  Campeonato General
                </h2>
                <p className="text-sm text-zinc-400 mt-1">
                  Puntaje acumulado automático carrera a carrera.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('prode')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e10600] hover:bg-red-700 text-white font-bold text-sm"
              >
                <Send className="w-4 h-4" />
                Mis Prodes
              </button>
            </div>

            <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
              {leaderboard.length === 0 ? (
                <div className="p-10 text-center text-zinc-400">
                  Todavía no hay prodes cargados.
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
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 text-sm">
                      {leaderboard.map((row, idx) => (
                        <tr key={row.name} className="hover:bg-zinc-800/40">
                          <td className="py-3.5 px-4 text-center font-black italic">P{idx + 1}</td>
                          <td className="py-3.5 px-4 font-bold text-white">
                            <div className="flex items-center gap-2.5">
                              <UserAvatar name={row.name} photoURL={row.photoURL} size="sm" />
                              <div>
                                <div>{row.name}</div>
                                <TeamBadge teamName={row.favoriteTeam} compact />
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-center font-black italic text-[#ff4d47]">
                            {row.totalPoints}
                          </td>
                          <td className="py-3.5 px-4 text-center text-zinc-300 hidden sm:table-cell">
                            {row.wins}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CALENDARIO DESPLEGABLE */}
        {activeTab === 'calendario' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase italic text-white">
                Calendario
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Tocá cualquier Gran Premio para desplegar sus sesiones, días y horarios.
              </p>
            </div>

            {races.length === 0 ? (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-8 text-center text-zinc-400">
                Todavía no hay carreras cargadas. {isAdminUser ? 'Andá a Admin → Carreras y Sesiones para crearlas.' : ''}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {races.map((r, i) => {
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
                                Ronda {i + 1}
                              </span>
                              <h3 className="text-base font-black text-white leading-tight">{r.name}</h3>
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
                              <p className="text-xs text-zinc-500 italic">
                                Sin sesiones cargadas todavía.
                              </p>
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
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        {isOpen ? 'Ocultar sesiones' : 'Ver sesiones y horarios'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MIS PRODES */}
        {activeTab === 'prode' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black uppercase italic text-white">Mis Prodes</h2>
            {!activeFormRace ? (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-8 text-center text-zinc-400">
                No hay carreras disponibles para pronosticar.
              </div>
            ) : (
              <form
                onSubmit={handleSubmitProde}
                className="bg-[#15181e] border border-zinc-800 rounded-2xl p-6 space-y-5"
              >
                <select
                  value={selectedRaceIdForForm}
                  onChange={(e) => {
                    setSelectedRaceIdForForm(e.target.value);
                    setFormAnswers({});
                  }}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white font-semibold"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} — {r.status}
                    </option>
                  ))}
                </select>

                {!(isRegisteredUser && currentProfile) && (
                  <input
                    type="text"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    placeholder="Tu nombre"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white"
                  />
                )}

                <div className="space-y-4">
                  {(activeFormRace.questions || []).map((q, idx) => (
                    <div key={q.id} className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-white">
                          #{idx + 1} {q.text}
                        </span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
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
                                onClick={() => setFormAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                                className={`text-left px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-between ${
                                  selected
                                    ? 'bg-[#e10600]/20 border-[#e10600] text-white'
                                    : 'bg-zinc-900 border-zinc-700 text-zinc-300'
                                }`}
                              >
                                <span>{opt}</span>
                                {selected && <Check className="w-4 h-4 text-[#e10600]" />}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={formAnswers[q.id] || ''}
                          onChange={(e) => setFormAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder="Tu aproximación..."
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={activeFormRace.status !== 'Abierto' || isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#e10600] hover:bg-red-700 text-white font-black uppercase text-sm disabled:opacity-40"
                >
                  {isSubmitting ? 'Guardando...' : 'Enviar mi Prode'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* RESPUESTAS */}
        {activeTab === 'resultados' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <h2 className="text-2xl sm:text-3xl font-black uppercase italic text-white">Respuestas</h2>
              {races.length > 0 && (
                <select
                  value={selectedRaceIdForResults}
                  onChange={(e) => setSelectedRaceIdForResults(e.target.value)}
                  className="bg-[#15181e] border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm font-semibold"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.status})
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-x-auto">
              {sortedResultsForRace.length === 0 ? (
                <div className="p-8 text-center text-zinc-400">Sin respuestas para este GP.</div>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-zinc-900/80 text-[11px] uppercase text-zinc-400 border-b border-zinc-800">
                      <th className="py-3 px-4">Participante</th>
                      <th className="py-3 px-4 text-center">Pts GP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {sortedResultsForRace.map((row) => (
                      <tr key={row.id}>
                        <td className="py-3 px-4 font-bold text-white">{row.participant}</td>
                        <td className="py-3 px-4 text-center font-black italic text-[#ff4d47]">
                          {row.totalRacePoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* MI PERFIL */}
        {activeTab === 'perfil' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black uppercase italic text-white">Mi Perfil F1</h2>
            {!isRegisteredUser ? (
              <div className="bg-[#17171f] border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
                <p className="text-zinc-300">Iniciá sesión para editar tu perfil.</p>
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#e10600] text-white font-bold text-sm"
                >
                  Ingresar
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="bg-[#17171f] border border-zinc-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <UserAvatar name={profileDraft.name || user.email} photoURL={profileDraft.photoURL} size="lg" />
                    <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#e10600] text-white flex items-center justify-center cursor-pointer">
                      <Camera className="w-3.5 h-3.5" />
                      <input type="file" accept="image/*" onChange={handlePhotoFileChange} className="hidden" />
                    </label>
                  </div>
                  <div>
                    <p className="font-black text-white">{profileDraft.name}</p>
                    <p className="text-xs text-zinc-400">{user.email}</p>
                  </div>
                </div>
                <input
                  type="text"
                  value={profileDraft.name}
                  onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={profileDraft.favoriteTeam}
                    onChange={(e) => setProfileDraft({ ...profileDraft, favoriteTeam: e.target.value })}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-white"
                  >
                    {F1_TEAMS.map((t) => (
                      <option key={t.id} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                  <select
                    value={profileDraft.favoriteDriver}
                    onChange={(e) => setProfileDraft({ ...profileDraft, favoriteDriver: e.target.value })}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-white"
                  >
                    {F1_DRIVERS_2026.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3 pt-2 text-center">
                  <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
                    <div className="text-xs text-zinc-400">Pos</div>
                    <div className="text-xl font-black text-amber-400">{myStats.rank ? `P${myStats.rank}` : '—'}</div>
                  </div>
                  <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
                    <div className="text-xs text-zinc-400">Puntos</div>
                    <div className="text-xl font-black text-white">{myStats.totalPoints}</div>
                  </div>
                  <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
                    <div className="text-xs text-zinc-400">Aciertos</div>
                    <div className="text-xl font-black text-emerald-400">{myStats.exactHits}</div>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full py-3 rounded-xl bg-[#e10600] text-white font-black uppercase text-sm"
                >
                  {savingProfile ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* PANEL ADMIN */}
        {activeTab === 'admin' && isAdminUser && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase italic text-white flex items-center gap-2">
                  Panel Admin <Unlock className="w-5 h-5 text-emerald-400" />
                </h2>
                <p className="text-xs text-zinc-400">Exclusivo: {user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfirmModal({
                    title: '¿Borrar todas las carreras?',
                    message: 'Se eliminarán todos los GP y sus prodes asociados para empezar vacío.',
                    confirmText: 'Sí, borrar todo',
                    onConfirm: handleClearAllRaces,
                  })
                }
                className="px-4 py-2 rounded-lg bg-red-950 hover:bg-red-900 border border-red-700 text-xs font-bold text-red-200"
              >
                Borrar todas las carreras
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
              <button
                onClick={() => setAdminSubTab('puntuar')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold ${
                  adminSubTab === 'puntuar' ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                <Award className="w-4 h-4" />
                Puntuar Carrera
              </button>
              <button
                onClick={() => setAdminSubTab('carreras')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold ${
                  adminSubTab === 'carreras' ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Carreras y Sesiones
              </button>
            </div>

            {adminSubTab === 'puntuar' && activeAdminRace && (
              <div className="space-y-5">
                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
                  <select
                    value={selectedRaceIdForAdmin}
                    onChange={(e) => setSelectedRaceIdForAdmin(e.target.value)}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-white font-semibold"
                  >
                    {races.map((r) => (
                      <option key={r.id} value={r.id}>{r.name} ({r.status})</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    {['Abierto', 'Cerrado', 'Finalizado'].map((st) => (
                      <button
                        key={st}
                        onClick={() => handleUpdateRaceStatus(activeAdminRace, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          activeAdminRace.status === st
                            ? 'bg-[#e10600] border-[#e10600] text-white'
                            : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(activeAdminRace.questions || []).map((q, idx) => (
                    <div key={q.id} className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2">
                      <div className="text-xs font-bold text-white">#{idx + 1} {q.text} ({q.points} pts)</div>
                      {q.type === 'multiple' ? (
                        <select
                          value={q.correctAnswer || ''}
                          onChange={(e) => handleSetCorrectAnswer(activeAdminRace, q.id, e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                        >
                          <option value="">-- Sin definir --</option>
                          {(q.options || []).map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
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

                {adminRacePreds.length > 0 && (
                  <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
                          <th className="py-3 px-4">Participante</th>
                          {(activeAdminRace.questions || []).map((q, i) => (
                            <th key={q.id} className="py-3 px-3">#{i + 1} ({q.points}p)</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                        {adminRacePreds.map((pred) => (
                          <tr key={pred.id}>
                            <td className="py-3 px-4 font-bold text-white">{pred.participant}</td>
                            {(activeAdminRace.questions || []).map((q) => (
                              <td key={q.id} className="py-3 px-3">
                                <div className="text-zinc-300 mb-1">{pred.answers?.[q.id] || '—'}</div>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.5"
                                  value={pred.manualPoints?.[q.id] ?? ''}
                                  onChange={(e) => handleSetManualPoints(pred, q.id, e.target.value)}
                                  className="w-16 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-white"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {adminSubTab === 'carreras' && (
              <div className="space-y-6">
                {/* CREAR NUEVO GP CON SELECTOR DE 24 PAÍSES */}
                <form onSubmit={handleCreateRace} className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#e10600]" />
                      Crear Nuevo GP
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
                        } else {
                          setNewRace({ ...newRace, presetKey: '' });
                        }
                      }}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white min-w-[240px]"
                    >
                      <option value="">Elegir de los 24 GP...</option>
                      {GP_PRESETS_2027.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name} ({p.circuit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                    <input
                      type="text"
                      required
                      value={newRace.name}
                      onChange={(e) => setNewRace({ ...newRace, name: e.target.value })}
                      placeholder="Nombre GP"
                      className="lg:col-span-2 bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      value={newRace.circuit}
                      onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                      placeholder="Circuito"
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      type="date"
                      value={newRace.date}
                      onChange={(e) => setNewRace({ ...newRace, date: e.target.value })}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                    <label className="flex items-center gap-2 text-xs text-zinc-300 px-2">
                      <input
                        type="checkbox"
                        checked={newRace.hasSprint}
                        onChange={(e) => setNewRace({ ...newRace, hasSprint: e.target.checked })}
                      />
                      Sprint
                    </label>
                    <button
                      type="submit"
                      className="bg-[#e10600] hover:bg-red-700 text-white font-bold text-sm rounded-xl px-4 py-2.5"
                    >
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
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400 mb-1">Fecha oficial</label>
                        <input
                          type="date"
                          value={scheduleDraft.date}
                          onChange={(e) => setScheduleDraft({ ...scheduleDraft, date: e.target.value })}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400 mb-1">Rango del finde</label>
                        <input
                          type="text"
                          value={scheduleDraft.weekendLabel}
                          onChange={(e) => setScheduleDraft({ ...scheduleDraft, weekendLabel: e.target.value })}
                          placeholder="Ej: 12 al 14 de marzo"
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400 mb-1">Bandera (sin letras)</label>
                        <div className="flex items-center gap-2">
                          <CountryFlag code={scheduleDraft.flag} className="w-7 h-5" />
                          <select
                            value={normalizeCountryCode(scheduleDraft.flag) || 'BH'}
                            onChange={(e) => setScheduleDraft({ ...scheduleDraft, flag: e.target.value })}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                          >
                            {COUNTRY_FLAG_OPTIONS.map((opt) => (
                              <option key={opt.code} value={opt.code}>{opt.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2 text-xs font-bold text-amber-300">
                          <input
                            type="checkbox"
                            checked={scheduleDraft.hasSprint}
                            onChange={(e) => setScheduleDraft({ ...scheduleDraft, hasSprint: e.target.checked })}
                          />
                          Fin de semana Sprint
                        </label>
                      </div>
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
                        onChange={(e) => setNewSessionDraft({ ...newSessionDraft, day: e.target.value })}
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        {['Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newSessionDraft.name}
                        onChange={(e) => setNewSessionDraft({ ...newSessionDraft, name: e.target.value })}
                        placeholder="Ej: Clasificación / Sprint / Carrera"
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={newSessionDraft.time}
                        onChange={(e) => setNewSessionDraft({ ...newSessionDraft, time: e.target.value })}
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

                {/* PLANTILLA FIJA Y GRILLA */}
                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-black uppercase text-white">
                    Preguntas Fijas de Temporada ({fixedTemplate.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {fixedTemplate.map((fq, idx) => (
                      <div
                        key={fq.id}
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs"
                      >
                        <span className="font-bold text-white truncate">
                          F{idx + 1}. {fq.text} ({fq.points}p)
                        </span>
                        <button
                          type="button"
                          disabled={savingTemplate}
                          onClick={() => handleDeleteFixedQuestion(fq.id)}
                          className="text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={newFixedDraft.text}
                      onChange={(e) => setNewFixedDraft({ ...newFixedDraft, text: e.target.value })}
                      placeholder="Nueva pregunta fija..."
                      className="sm:col-span-2 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      min="1"
                      value={newFixedDraft.points}
                      onChange={(e) => setNewFixedDraft({ ...newFixedDraft, points: e.target.value })}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddFixedQuestion}
                      className="bg-zinc-100 text-zinc-950 font-bold text-xs rounded-xl px-3 py-2"
                    >
                      + Fija
                    </button>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300">Grilla de Pilotos</span>
                      <button
                        type="button"
                        onClick={handleSaveLineupsToTemplate}
                        className="px-3 py-1.5 rounded-lg bg-[#e10600] text-white text-xs font-bold"
                      >
                        Guardar grilla
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {teamLineups.map((l) => (
                        <div key={l.team} className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1.5">
                          <div className="text-[11px] font-bold text-zinc-400">{l.team}</div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              value={l.drivers[0]}
                              onChange={(e) => handleUpdateLineupDriver(l.team, 0, e.target.value)}
                              className="bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                            />
                            <input
                              type="text"
                              value={l.drivers[1]}
                              onChange={(e) => handleUpdateLineupDriver(l.team, 1, e.target.value)}
                              className="bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* LISTA DE CARRERAS PARA EDITAR PREGUNTAS O BORRAR */}
                <div className="space-y-3">
                  {races.map((race) => {
                    const isExp = expandedRaceId === race.id;
                    return (
                      <div key={race.id} className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden">
                        <div
                          onClick={() => setExpandedRaceId(isExp ? '' : race.id)}
                          className="p-4 flex items-center justify-between cursor-pointer hover:bg-zinc-800/30"
                        >
                          <div className="flex items-center gap-3">
                            <CountryFlag code={race.flag} className="w-6 h-4" />
                            <div>
                              <div className="font-bold text-white">{race.name}</div>
                              <div className="text-xs text-zinc-400">
                                {race.circuit} • {race.date} {race.hasSprint ? '• Sprint' : ''}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmModal({
                                  title: `¿Eliminar ${race.name}?`,
                                  message: 'Se borrará el GP y sus prodes.',
                                  confirmText: 'Eliminar',
                                  onConfirm: () => handleDeleteRace(race),
                                });
                              }}
                              className="p-1.5 text-zinc-500 hover:text-red-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            {isExp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </div>
                        </div>

                        {isExp && (
                          <div className="p-4 pt-0 border-t border-zinc-800 space-y-3 mt-2">
                            <div className="flex justify-end pt-2">
                              <button
                                type="button"
                                onClick={() => handleSyncFixedToRace(race)}
                                className="px-3 py-1.5 rounded-lg bg-zinc-800 text-xs font-bold text-zinc-200 flex items-center gap-1.5"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Sincronizar fijas
                              </button>
                            </div>
                            {(race.questions || []).map((q, idx) => (
                              <div key={q.id} className="flex items-center justify-between bg-zinc-900 rounded-xl px-3 py-2 text-xs">
                                <span className="text-white">#{idx + 1} {q.text} ({q.points}p)</span>
                                <button onClick={() => handleDeleteQuestion(race, q.id)} className="text-zinc-500 hover:text-red-400">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2">
                              <input
                                type="text"
                                value={newQuestionDraft.text}
                                onChange={(e) => setNewQuestionDraft({ ...newQuestionDraft, text: e.target.value })}
                                placeholder="Pregunta bonus..."
                                className="sm:col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                              />
                              <input
                                type="number"
                                min="1"
                                value={newQuestionDraft.points}
                                onChange={(e) => setNewQuestionDraft({ ...newQuestionDraft, points: e.target.value })}
                                className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddQuestion(race)}
                                className="bg-zinc-100 text-zinc-950 font-bold text-xs rounded-lg px-3 py-2"
                              >
                                + Pregunta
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
