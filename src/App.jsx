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

// GP de Bahréin base (12 al 14 de marzo, formato Sprint)
const BAHRAIN_SEED_RACE = {
  id: 'gp-bahrein-2026',
  name: 'GP de Bahréin',
  circuit: 'Sakhir',
  flag: 'BH',
  date: '2026-03-14',
  weekendLabel: '12 al 14 de marzo',
  hasSprint: true,
  status: 'Abierto',
  sessions: [
    { id: 's-fp1', day: 'Jueves', name: 'Práctica Libre 1', time: '09:30 ARG' },
    { id: 's-sq', day: 'Viernes', name: 'Clasificación Sprint', time: '12:30 ARG' },
    { id: 's-sprint', day: 'Sábado', name: 'Carrera Sprint', time: '10:00 ARG' },
    { id: 's-qualy', day: 'Sábado', name: 'Clasificación', time: '14:00 ARG' },
    { id: 's-race', day: 'Domingo', name: 'Carrera', time: '13:00 ARG' },
  ],
  questions: buildBaseFixedQuestions(DEFAULT_TEAM_LINEUPS_2026).map((q, idx) => ({
    id: `q-bh-fixed-${idx}`,
    text: q.text,
    type: q.type,
    points: q.points,
    options: q.options,
    isFixed: true,
    correctAnswer: '',
  })),
  createdAt: 1741800000000,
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

  if (hasManual) {
    const pts = Number(manualPointsMap[question.id]);
    if (pts >= question.points) return { points: pts, status: 'exact' };
    if (pts > 0) return { points: pts, status: 'partial' };
    return { points: 0, status: 'wrong' };
  }

  if (question.type === 'aproximacion') return { points: 0, status: 'pending' };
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

  const [expandedCalendarRaceId, setExpandedCalendarRaceId] = useState(BAHRAIN_SEED_RACE.id);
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

  const [newRace, setNewRace] = useState({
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
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setRaces(list);
        setLoading(false);
      },
      (err) => {
        console.error('Error leyendo carreras:', err);
        setLoading(false);
      }
    );

    const unsubPreds = onSnapshot(predsRef, (snapshot) => {
      setPredictions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubProfiles = onSnapshot(profilesRef, (snapshot) => {
      setProfiles(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const templateRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions');
    const unsubTemplate = onSnapshot(templateRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data?.lineups)) setTeamLineups(data.lineups);
        if (Array.isArray(data?.questions)) setFixedTemplate(data.questions);
      }
    });

    return () => {
      unsubRaces();
      unsubPreds();
      unsubProfiles();
      unsubTemplate();
    };
  }, [user]);

  const displayedRaces = useMemo(() => {
    if (races.length > 0) return races;
    return [BAHRAIN_SEED_RACE];
  }, [races]);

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
    if (displayedRaces.length === 0) return;
    if (!selectedRaceIdForForm) setSelectedRaceIdForForm(displayedRaces[0].id);
    if (!selectedRaceIdForResults) setSelectedRaceIdForResults(displayedRaces[0].id);
    if (!selectedRaceIdForAdmin) setSelectedRaceIdForAdmin(displayedRaces[0].id);
    if (!scheduleRaceId && races.length > 0) setScheduleRaceId(races[0].id);
  }, [displayedRaces, races]);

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

    displayedRaces.forEach((race) => {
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
  }, [displayedRaces, predictions, knownParticipants, profileByName, profileByUid]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(
          auth,
          authForm.email.trim(),
          authForm.password
        );
        const profilePayload = {
          id: cred.user.uid,
          email: cred.user.email,
          name: authForm.name.trim() || 'Piloto F1',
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
        showToast('Sesión iniciada.');
      }
    } catch (err) {
      setAuthError('Revisá tu email y contraseña.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    await signInAnonymously(auth);
    setActiveTab('tabla');
    showToast('Sesión cerrada');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!isRegisteredUser) return;
    setSavingProfile(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'profiles', user.uid), {
        id: user.uid,
        email: user.email,
        name: profileDraft.name.trim() || 'Piloto F1',
        favoriteTeam: profileDraft.favoriteTeam,
        favoriteDriver: profileDraft.favoriteDriver,
        photoURL: profileDraft.photoURL || '',
        updatedAt: Date.now(),
      });
      showToast('Perfil guardado');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageToBase64(file);
    setProfileDraft((prev) => ({ ...prev, photoURL: compressed }));
  };

  const handleSubmitProde = async (e) => {
    e.preventDefault();
    const race = displayedRaces.find((r) => r.id === selectedRaceIdForForm);
    if (!race || race.status !== 'Abierto') return;
    const cleanName = (currentProfile?.name || participantName || '').trim();
    if (!cleanName) {
      showToast('Ingresá tu nombre', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const predId = isRegisteredUser
        ? `${race.id}__${user.uid}`
        : `${race.id}__${normalizeId(cleanName)}`;
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', predId), {
        id: predId,
        raceId: race.id,
        userId: isRegisteredUser ? user.uid : null,
        participant: cleanName,
        favoriteTeam: currentProfile?.favoriteTeam || '',
        favoriteDriver: currentProfile?.favoriteDriver || '',
        answers: formAnswers,
        manualPoints: {},
        submittedAt: Date.now(),
      });
      showToast(`Prode guardado para ${race.name}`);
      setActiveTab('resultados');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeepOnlyBahrain = async () => {
    if (!isAdminUser) return;
    try {
      const batch = fsWriteBatch(db);
      races.forEach((r) => {
        if (r.id !== BAHRAIN_SEED_RACE.id) {
          batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'races', r.id));
        }
      });
      batch.set(
        doc(db, 'artifacts', appId, 'public', 'data', 'races', BAHRAIN_SEED_RACE.id),
        BAHRAIN_SEED_RACE
      );
      await batch.commit();
      setScheduleRaceId(BAHRAIN_SEED_RACE.id);
      setSelectedRaceIdForAdmin(BAHRAIN_SEED_RACE.id);
      setConfirmModal(null);
      showToast('En Firestore quedó solo el GP de Bahréin (Sprint)');
    } catch (err) {
      console.error(err);
      showToast('Error al dejar solo Bahréin', 'error');
    }
  };

  const handleCreateRace = async (e) => {
    e.preventDefault();
    if (!isAdminUser || !newRace.name.trim()) return;
    const id = `${normalizeId(newRace.name)}-${Date.now().toString().slice(-4)}`;
    const raceObj = {
      id,
      name: newRace.name.trim(),
      circuit: newRace.circuit.trim() || 'Circuito F1',
      flag: normalizeCountryCode(newRace.flag) || 'BH',
      date: newRace.date,
      weekendLabel: newRace.weekendLabel.trim() || newRace.date,
      hasSprint: Boolean(newRace.hasSprint),
      status: newRace.status,
      sessions: [],
      questions: fixedTemplate.map((fq, idx) => ({
        id: `q-${Date.now()}-fixed-${idx}`,
        text: fq.text,
        type: fq.type || 'multiple',
        points: Number(fq.points) || 1,
        options: fq.options || [],
        isFixed: true,
        correctAnswer: '',
      })),
      createdAt: Date.now(),
    };
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), raceObj);
    setNewRace({
      name: '',
      circuit: '',
      flag: 'BH',
      date: new Date().toISOString().split('T')[0],
      weekendLabel: '',
      hasSprint: false,
      status: 'Abierto',
    });
    setScheduleRaceId(id);
    showToast(`${raceObj.name} creado`);
  };

  const handleAddSessionToDraft = () => {
    if (!newSessionDraft.name.trim() || !newSessionDraft.time.trim()) return;
    setScheduleDraft((prev) => ({
      ...prev,
      sessions: [
        ...prev.sessions,
        {
          id: `s-${Date.now()}`,
          day: newSessionDraft.day,
          name: newSessionDraft.name.trim(),
          time: newSessionDraft.time.trim(),
        },
      ],
    }));
    setNewSessionDraft({ name: '', day: 'Viernes', time: '' });
  };

  const handleSaveRaceSchedule = async () => {
    if (!isAdminUser || !scheduleRaceId) return;
    const target = races.find((r) => r.id === scheduleRaceId);
    if (!target) return;
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', target.id), {
      ...target,
      date: scheduleDraft.date,
      flag: normalizeCountryCode(scheduleDraft.flag) || 'BH',
      weekendLabel: scheduleDraft.weekendLabel.trim() || scheduleDraft.date,
      hasSprint: Boolean(scheduleDraft.hasSprint),
      sessions: scheduleDraft.sessions,
    });
    showToast(`Guardado ${target.name}`);
  };

  const handleSetCorrectAnswer = async (race, qId, answerValue) => {
    if (!isAdminUser) return;
    const updated = (race.questions || []).map((q) =>
      q.id === qId ? { ...q, correctAnswer: answerValue } : q
    );
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: updated,
    });
    showToast('Respuesta oficial guardada');
  };

  const handleSetManualPoints = async (pred, qId, ptsValue) => {
    if (!isAdminUser) return;
    const nextManual = { ...(pred.manualPoints || {}) };
    if (ptsValue === '') delete nextManual[qId];
    else nextManual[qId] = Math.max(0, Number(ptsValue));
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id), {
      ...pred,
      manualPoints: nextManual,
    });
  };

  const activeFormRace = displayedRaces.find((r) => r.id === selectedRaceIdForForm);
  const activeResultRace = displayedRaces.find((r) => r.id === selectedRaceIdForResults);
  const activeAdminRace = displayedRaces.find((r) => r.id === selectedRaceIdForAdmin);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0d10] text-white flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-zinc-800 border-t-[#e10600] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0d10] text-zinc-100 pb-16">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-zinc-900 border border-emerald-500/40 text-emerald-100 px-4 py-3 rounded-xl text-sm font-medium shadow-2xl">
          {toast.message}
        </div>
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#17171f] border border-zinc-700 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-white">{confirmModal.title}</h3>
            <p className="text-sm text-zinc-400">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-sm font-semibold"
              >
                Cancelar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-lg bg-[#e10600] text-white text-sm font-bold"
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
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-black uppercase italic text-white">
                {authMode === 'login' ? 'Iniciar Sesión' : 'Crear Perfil'}
              </h3>
              <button onClick={() => setShowAuthModal(false)}>
                <XCircle className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
            <div className="flex gap-1 p-1 rounded-xl bg-zinc-900">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold ${
                  authMode === 'login' ? 'bg-[#e10600] text-white' : 'text-zinc-400'
                }`}
              >
                Ingresar
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold ${
                  authMode === 'register' ? 'bg-[#e10600] text-white' : 'text-zinc-400'
                }`}
              >
                Registrarme
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <input
                  type="text"
                  required
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  placeholder="Tu nombre"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm"
                />
              )}
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                placeholder="Email"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="password"
                required
                minLength={6}
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                placeholder="Contraseña"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm"
              />
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 rounded-xl bg-[#e10600] text-white font-black uppercase text-xs"
              >
                {authBusy ? 'Cargando...' : 'Confirmar'}
              </button>
            </form>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0e0e12]/90 backdrop-blur-md border-b border-zinc-800">
        <div className="h-1 bg-gradient-to-r from-[#e10600] via-red-500 to-zinc-900" />
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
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
              <h1 className="text-lg font-black uppercase leading-none text-white">
                F1UM <span className="text-[#e10600]">CABA</span>
              </h1>
              <p className="text-[11px] text-zinc-400 uppercase tracking-widest font-semibold">
                Temporada 2026
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto">
            {[
              { id: 'tabla', label: 'Tabla General', icon: Trophy },
              { id: 'calendario', label: 'Calendario', icon: Calendar },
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
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                    activeTab === tab.id ? 'bg-[#e10600] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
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
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-black uppercase italic text-white">Tabla General</h2>
                <p className="text-sm text-zinc-400">Posiciones acumuladas de la temporada.</p>
              </div>
              <button
                onClick={() => setActiveTab('prode')}
                className="px-4 py-2 rounded-xl bg-[#e10600] text-white text-xs font-bold"
              >
                Cargar Prode
              </button>
            </div>

            {leaderboard.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {leaderboard.slice(0, 3).map((player, idx) => (
                  <div
                    key={player.name}
                    className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-amber-400 text-zinc-950 font-black italic flex items-center justify-center text-sm">
                        P{idx + 1}
                      </span>
                      <UserAvatar name={player.name} photoURL={player.photoURL} size="md" />
                      <div>
                        <p className="font-black text-white">{player.name}</p>
                        <TeamBadge teamName={player.favoriteTeam} compact />
                      </div>
                    </div>
                    <span className="text-2xl font-black italic text-white">
                      {player.totalPoints}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-zinc-900 text-[11px] uppercase text-zinc-400 border-b border-zinc-800">
                    <th className="py-3 px-4">Pos</th>
                    <th className="py-3 px-4">Participante</th>
                    <th className="py-3 px-4 text-center">Puntos</th>
                    {displayedRaces.map((r) => (
                      <th key={r.id} className="py-3 px-4 text-center">
                        {r.name.replace(/^GP de\s+/i, '')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {leaderboard.length === 0 ? (
                    <tr>
                      <td colSpan={3 + displayedRaces.length} className="p-8 text-center text-zinc-400">
                        Todavía no hay prodes cargados.
                      </td>
                    </tr>
                  ) : (
                    leaderboard.map((row, idx) => (
                      <tr key={row.name}>
                        <td className="py-3 px-4 font-black italic">#{idx + 1}</td>
                        <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                          <UserAvatar name={row.name} photoURL={row.photoURL} size="sm" />
                          {row.name}
                        </td>
                        <td className="py-3 px-4 text-center font-black text-[#ff4d47]">
                          {row.totalPoints}
                        </td>
                        {displayedRaces.map((r) => (
                          <td key={r.id} className="py-3 px-4 text-center text-zinc-300">
                            {row.racePoints[r.id] ?? '—'}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'calendario' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black uppercase italic text-white">Calendario</h2>
              <p className="text-sm text-zinc-400">
                Tocá un Gran Premio para desplegar todas las sesiones con día y horario.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedRaces.map((r, idx) => {
                const isOpen = expandedCalendarRaceId === r.id;
                return (
                  <div
                    key={r.id}
                    className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CountryFlag code={r.flag} label={r.name} className="w-7 h-5" />
                        <div>
                          <span className="text-[10px] font-black uppercase text-zinc-500">
                            Ronda {idx + 1}
                          </span>
                          <h3 className="text-base font-black text-white">{r.name}</h3>
                          <p className="text-xs text-zinc-400">{r.circuit}</p>
                        </div>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 font-semibold">
                        {r.weekendLabel || r.date}
                      </span>
                      {r.hasSprint && (
                        <span className="px-3 py-1 rounded-lg bg-amber-400 text-zinc-950 text-xs font-black uppercase">
                          Formato Sprint
                        </span>
                      )}
                    </div>

                    {isOpen && (
                      <div className="pt-2 border-t border-zinc-800 space-y-2">
                        {(r.sessions || []).length === 0 ? (
                          <p className="text-xs text-zinc-500 italic">Sin sesiones cargadas.</p>
                        ) : (
                          (r.sessions || []).map((s) => (
                            <div
                              key={s.id}
                              className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs"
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

                    <button
                      type="button"
                      onClick={() => setExpandedCalendarRaceId(isOpen ? '' : r.id)}
                      className="w-full py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      {isOpen ? 'Ocultar sesiones' : 'Ver sesiones'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'prode' && activeFormRace && (
          <form
            onSubmit={handleSubmitProde}
            className="max-w-2xl mx-auto bg-[#15181e] border border-zinc-800 rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center gap-3">
              <CountryFlag code={activeFormRace.flag} className="w-7 h-5" />
              <div>
                <h2 className="text-xl font-black uppercase italic text-white">
                  {activeFormRace.name}
                </h2>
                <p className="text-xs text-zinc-400">
                  {activeFormRace.weekendLabel || activeFormRace.date}
                </p>
              </div>
            </div>

            {!isRegisteredUser && (
              <input
                type="text"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm"
              />
            )}

            <div className="space-y-4">
              {(activeFormRace.questions || []).map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2.5">
                  <p className="text-sm font-bold text-white">
                    #{idx + 1} {q.text} <span className="text-xs text-zinc-400">({q.points} pts)</span>
                  </p>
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
                              : 'bg-zinc-950 border-zinc-800 text-zinc-300'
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
                      onChange={(e) =>
                        setFormAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Tu aproximación..."
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                    />
                  )}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#e10600] text-white font-black uppercase text-sm"
            >
              {isSubmitting ? 'Enviando...' : 'Enviar Prode'}
            </button>
          </form>
        )}

        {activeTab === 'resultados' && activeResultRace && (
          <div className="space-y-4">
            <h2 className="text-2xl font-black uppercase italic text-white">
              Ranking — {activeResultRace.name}
            </h2>
            <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-zinc-900 text-[11px] uppercase text-zinc-400 border-b border-zinc-800">
                    <th className="py-3 px-4">Pos</th>
                    <th className="py-3 px-4">Participante</th>
                    <th className="py-3 px-4 text-center">Pts GP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {sortedResultsForRace.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-zinc-400">
                        Sin respuestas todavía.
                      </td>
                    </tr>
                  ) : (
                    sortedResultsForRace.map((row, idx) => (
                      <tr key={row.id}>
                        <td className="py-3 px-4 font-black">#{idx + 1}</td>
                        <td className="py-3 px-4 font-bold text-white">{row.participant}</td>
                        <td className="py-3 px-4 text-center font-black text-[#ff4d47]">
                          {row.totalRacePoints}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'perfil' && (
          <div className="max-w-xl mx-auto bg-[#15181e] border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-black uppercase italic text-white">Mi Perfil</h2>
            {!isRegisteredUser ? (
              <button
                onClick={() => setShowAuthModal(true)}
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
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={profileDraft.favoriteTeam}
                    onChange={(e) => setProfileDraft({ ...profileDraft, favoriteTeam: e.target.value })}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm"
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
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm"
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
                  className="w-full py-3 rounded-xl bg-[#e10600] text-white font-black uppercase text-xs"
                >
                  Guardar Perfil
                </button>
              </form>
            )}
          </div>
        )}

        {activeTab === 'admin' && isAdminUser && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black uppercase italic text-white">Panel Admin</h2>
              <button
                type="button"
                onClick={() =>
                  setConfirmModal({
                    title: '¿Dejar solo GP de Bahréin en Firestore?',
                    message: 'Se borrarán las demás carreras y quedará solo el GP de Bahréin (Sprint).',
                    confirmText: 'Dejar solo Bahréin',
                    onConfirm: handleKeepOnlyBahrain,
                  })
                }
                className="px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black uppercase"
              >
                Dejar solo Bahréin en Firestore
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setAdminSubTab('puntuar')}
                className={`px-4 py-2 rounded-lg text-xs font-bold ${
                  adminSubTab === 'puntuar' ? 'bg-white text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                Puntuar
              </button>
              <button
                onClick={() => setAdminSubTab('carreras')}
                className={`px-4 py-2 rounded-lg text-xs font-bold ${
                  adminSubTab === 'carreras' ? 'bg-white text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                Carreras y Sesiones
              </button>
            </div>

            {adminSubTab === 'puntuar' && activeAdminRace && (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
                <select
                  value={selectedRaceIdForAdmin}
                  onChange={(e) => setSelectedRaceIdForAdmin(e.target.value)}
                  className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm"
                >
                  {displayedRaces.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(activeAdminRace.questions || []).map((q, idx) => (
                    <div key={q.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                      <p className="text-xs font-bold text-white">
                        #{idx + 1} {q.text}
                      </p>
                      {q.type === 'multiple' && (
                        <select
                          value={q.correctAnswer || ''}
                          onChange={(e) => handleSetCorrectAnswer(activeAdminRace, q.id, e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
                        >
                          <option value="">-- Sin definir --</option>
                          {(q.options || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminSubTab === 'carreras' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateRace}
                  className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
                >
                  <input
                    type="text"
                    value={newRace.name}
                    onChange={(e) => setNewRace({ ...newRace, name: e.target.value })}
                    placeholder="Nombre GP"
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={newRace.circuit}
                    onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                    placeholder="Circuito"
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={newRace.weekendLabel}
                    onChange={(e) => setNewRace({ ...newRace, weekendLabel: e.target.value })}
                    placeholder="12 al 14 de marzo"
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm"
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
                    className="bg-[#e10600] text-white font-bold text-sm rounded-xl px-4 py-2"
                  >
                    Crear GP
                  </button>
                </form>

                {races.length > 0 && (
                  <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-sm font-black uppercase text-white">
                        Editar Fecha, Bandera, Sprint y Sesiones
                      </h3>
                      <select
                        value={scheduleRaceId}
                        onChange={(e) => setScheduleRaceId(e.target.value)}
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs"
                      >
                        {races.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="date"
                        value={scheduleDraft.date}
                        onChange={(e) => setScheduleDraft({ ...scheduleDraft, date: e.target.value })}
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={scheduleDraft.weekendLabel}
                        onChange={(e) =>
                          setScheduleDraft({ ...scheduleDraft, weekendLabel: e.target.value })
                        }
                        placeholder="12 al 14 de marzo"
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm"
                      />
                      <div className="flex items-center gap-2">
                        <CountryFlag code={scheduleDraft.flag} className="w-7 h-5" />
                        <select
                          value={normalizeCountryCode(scheduleDraft.flag) || 'BH'}
                          onChange={(e) =>
                            setScheduleDraft({ ...scheduleDraft, flag: e.target.value })
                          }
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm"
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
                        Formato Sprint
                      </label>
                    </div>

                    <div className="space-y-2">
                      {scheduleDraft.sessions.map((s) => (
                        <div
                          key={s.id}
                          className="flex justify-between bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs"
                        >
                          <span>
                            {s.day} • {s.name} — <strong className="text-amber-300">{s.time}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setScheduleDraft((prev) => ({
                                ...prev,
                                sessions: prev.sessions.filter((x) => x.id !== s.id),
                              }))
                            }
                            className="text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <select
                        value={newSessionDraft.day}
                        onChange={(e) => setNewSessionDraft({ ...newSessionDraft, day: e.target.value })}
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs"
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
                        onChange={(e) => setNewSessionDraft({ ...newSessionDraft, name: e.target.value })}
                        placeholder="Sesión (ej: Sprint / Qualy)"
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={newSessionDraft.time}
                        onChange={(e) => setNewSessionDraft({ ...newSessionDraft, time: e.target.value })}
                        placeholder="14:00 ARG"
                        className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddSessionToDraft}
                        className="bg-zinc-800 hover:bg-zinc-700 text-xs font-bold rounded-xl px-3 py-2"
                      >
                        + Agregar sesión
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveRaceSchedule}
                      className="px-5 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs uppercase"
                    >
                      Guardar cambios del GP
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
