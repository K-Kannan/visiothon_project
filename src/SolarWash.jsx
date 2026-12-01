import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sun,
  CloudRain,
  Sparkles,
  Droplets,
  Calendar,
  FileText,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Clock,
  Zap,
  CheckCircle2,
  XCircle,
  Play,
  Square,
  ChevronRight,
  Sliders,
  Wifi,
  Waves,
  BellRing,
  X,
  Plus,
  Trash2,
  Edit3,
  AlarmClock,
  Volume2,
  SlidersHorizontal,
  KeyRound,
  RefreshCw,
  Loader2
} from 'lucide-react';

// ============================================================================
// ESP32 FIRMWARE & RAINMAKER DEFAULTS (Matched to Team Visiothon .ino)
// ============================================================================
const DEFAULT_NODE_ID = 'VGfbFuyyZqMNpxqecgEjdx';
const DEFAULT_DEVICE_NAME = 'Water Pump';
const DEFAULT_PARAM_NAME = 'Power';
const RAINMAKER_PROXY_URL = '/api/rainmaker';

const STORAGE_KEYS = {
  accessToken: 'solarwash_rm_accesstoken',
  refreshToken: 'solarwash_rm_refreshtoken',
  userEmail: 'solarwash_rm_email',
  nodeId: 'solarwash_rm_nodeId',
  deviceName: 'solarwash_rm_deviceName',
  paramName: 'solarwash_rm_paramName'
};

function readStorage(key, fallback = '') {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (value === null || value === undefined || value === '') {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, String(value));
    }
  } catch {
    // Ignore storage quota / private mode errors
  }
}

async function callRainMakerProxy({ path, method = 'GET', headers = {}, body }) {
  const response = await fetch(RAINMAKER_PROXY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, method, headers, body })
  });

  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { description: text || 'Invalid JSON response from proxy' };
  }

  if (!response.ok || data?.status === 'failure') {
    const msg =
      data?.description ||
      data?.message ||
      data?.error_msg ||
      `RainMaker API error (HTTP ${response.status})`;
    const err = new Error(msg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

// ============================================================================
// CUSTOM SVG BRAND LOGO & APP ICON COMPONENT (SolarWash by Team Visiothon)
// ============================================================================
function SolarWashLogo({ size = 44, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="SolarWash Brand Logo"
    >
      <defs>
        {/* 6-Color Blending Rainbow Arc Gradient */}
        <linearGradient id="solarRainbowGrad" x1="10" y1="90" x2="110" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="20%" stopColor="#F97316" />
          <stop offset="40%" stopColor="#EC4899" />
          <stop offset="60%" stopColor="#8B5CF6" />
          <stop offset="80%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>

        {/* Solar Panel Cell Gradient */}
        <linearGradient id="panelGlassGrad" x1="25" y1="45" x2="85" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="55%" stopColor="#312E81" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        {/* Water Droplet Azure-to-Emerald Gradient */}
        <linearGradient id="waterDropGrad" x1="72" y1="54" x2="102" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>

      {/* Soft Glassmorphic Rounded Badge Base */}
      <rect x="6" y="6" width="108" height="108" rx="28" fill="#FFFFFF" />
      <rect x="6" y="6" width="108" height="108" rx="28" stroke="url(#solarRainbowGrad)" strokeWidth="5" />

      {/* Blending Rainbow Sun Arc */}
      <path
        d="M24 62C24 41.0132 41.0132 24 62 24C80.5 24 95.9 37.2 99.3 54.7"
        stroke="url(#solarRainbowGrad)"
        strokeWidth="7"
        strokeLinecap="round"
      />

      {/* Radiant Sun Core */}
      <circle cx="48" cy="40" r="10" fill="#F59E0B" />
      <circle cx="48" cy="40" r="14" stroke="#F97316" strokeWidth="2" strokeDasharray="3 4" />

      {/* Tilted Rooftop Solar Panel Grid */}
      <g transform="rotate(-8 54 74)">
        <rect
          x="24"
          y="54"
          width="58"
          height="38"
          rx="7"
          fill="url(#panelGlassGrad)"
          stroke="#6366F1"
          strokeWidth="2.5"
        />
        <line x1="43" y1="55" x2="43" y2="91" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="63" y1="55" x2="63" y2="91" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="25" y1="67" x2="81" y2="67" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="25" y1="79" x2="81" y2="79" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.5" />
      </g>

      {/* Precision Sprinkler Water Droplet */}
      <path
        d="M87 56C87 56 101 73.2 101 83.5C101 91.232 94.732 97.5 87 97.5C79.268 97.5 73 91.232 73 83.5C73 73.2 87 56 87 56Z"
        fill="url(#waterDropGrad)"
        stroke="#FFFFFF"
        strokeWidth="2.5"
      />
      <path
        d="M81 82C81 85.5 83.5 88.5 86.5 89"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ============================================================================
// WEATHER & CLEANING SIMULATION MODES (No Physical Rain Sensor Required)
// ============================================================================
const WEATHER_MODES = [
  {
    id: 'sunny',
    label: 'Sunny / Dry — Ready to Clean',
    shortLabel: 'Sunny / Dry',
    description: 'Clear sky & dry panels. Ideal conditions for a crisp 10-second mist rinse.',
    icon: Sun,
    isRainSkip: false,
    badgeText: 'Ready to Clean',
    accentGradient: 'from-amber-400 via-orange-500 to-emerald-500',
    bgTint: 'bg-amber-50/90 border-amber-200/80',
    iconColor: 'text-amber-500'
  },
  {
    id: 'dusty',
    label: 'Light Dust / Summer Mode — Recommended',
    shortLabel: 'Light Dust / Summer',
    description: 'Elevated dust & pollen buildup detected. Quick rinse restores up to +18% output.',
    icon: Sparkles,
    isRainSkip: false,
    badgeText: 'Ready to Clean',
    accentGradient: 'from-orange-500 via-pink-500 to-violet-600',
    bgTint: 'bg-orange-50/90 border-orange-200/80',
    iconColor: 'text-orange-500'
  },
  {
    id: 'rain',
    label: 'Simulated Rain / Wet — Auto-Skip Active',
    shortLabel: 'Simulated Rain / Wet',
    description: 'Natural rainfall simulated. Automated cleaning is paused to conserve water.',
    icon: CloudRain,
    isRainSkip: true,
    badgeText: 'Auto-Skipped (Simulated Rain)',
    accentGradient: 'from-sky-500 via-indigo-500 to-violet-600',
    bgTint: 'bg-sky-50/90 border-sky-200/80',
    iconColor: 'text-sky-600'
  }
];

// ============================================================================
// INITIAL MOCK DATA
// ============================================================================
const INITIAL_LOGS = [
  {
    id: 'log-1',
    type: 'Scheduled Clean',
    status: 'completed',
    duration: '10s',
    timestamp: 'Today, 06:30 AM',
    detail: 'Dawn schedule executed smoothly (1.4L used)'
  },
  {
    id: 'log-2',
    type: 'Skipped due to Simulated Rain',
    status: 'skipped',
    duration: '0s',
    timestamp: 'Yesterday, 06:30 AM',
    detail: 'Rain / Wet mode active — water conserved'
  },
  {
    id: 'log-3',
    type: 'Manual 10s Clean',
    status: 'completed',
    duration: '10s',
    timestamp: 'Nov 27, 07:15 AM',
    detail: 'Triggered via SolarWash Dashboard'
  },
  {
    id: 'log-4',
    type: 'Stopped Early',
    status: 'stopped',
    duration: '4s',
    timestamp: 'Nov 25, 05:45 PM',
    detail: 'User cancelled spray cycle at 6s remaining'
  }
];

const INITIAL_CUSTOM_REMINDERS = [
  {
    id: 'rem-custom-1',
    title: 'Peak Summer Dust Check',
    triggerType: 'interval', // 'interval' | 'schedule' | 'onetime'
    intervalDays: 5,
    time: '07:00',
    daysOfWeek: ['Mon', 'Wed', 'Fri'],
    oneTimeDate: '2026-12-05',
    note: 'Inspect rooftop mist nozzles for mineral deposits before peak sun.',
    priority: 'amber', // 'sky' | 'amber' | 'rose'
    soundAlert: true,
    enabled: true,
    snoozed: false
  },
  {
    id: 'rem-custom-2',
    title: 'Weekly Filter & Valve Flush',
    triggerType: 'schedule',
    intervalDays: 7,
    time: '08:15',
    daysOfWeek: ['Sun'],
    oneTimeDate: '2026-12-06',
    note: 'Run a 10-second flush to keep the 12V solenoid valve clear.',
    priority: 'sky',
    soundAlert: false,
    enabled: true,
    snoozed: false
  }
];

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function App() {
  // App Lifecycle States: 'loading' | 'active' | 'exited'
  const [appState, setAppState] = useState('loading');
  const [loadProgress, setLoadProgress] = useState(0);

  // Navigation & Dialog States
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'schedule' | 'logs'
  const [showExitModal, setShowExitModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Weather & Override States
  const [weatherModeId, setWeatherModeId] = useState('sunny');
  const [manualOverride, setManualOverride] = useState(false);

  // Sprinkler 10-Second Safety Timer States
  const [isCleaning, setIsCleaning] = useState(false);
  const [cycleDuration, setCycleDuration] = useState(10);
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [isSendingCommand, setIsSendingCommand] = useState(false);
  const activeRunLabelRef = useRef('Manual 10s Clean');

  // Stats State
  const [lastCleaned, setLastCleaned] = useState('3 days ago (06:30 AM)');
  const [daysSinceLastClean, setDaysSinceLastClean] = useState(3);
  const [waterSavedLiters, setWaterSavedLiters] = useState(42.5);

  // Customizable Notification & Cleaning Reminder State
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);
  const [scheduleReminderEnabled, setScheduleReminderEnabled] = useState(true);
  const [scheduleLeadMinutes, setScheduleLeadMinutes] = useState(30);
  const [overdueAlertEnabled, setOverdueAlertEnabled] = useState(true);
  const [overdueThresholdDays, setOverdueThresholdDays] = useState(10);
  const [soundChimeEnabled, setSoundChimeEnabled] = useState(true);
  const [dismissedReminderIds, setDismissedReminderIds] = useState([]);

  // User-Created Custom Reminders State & Modal Builder
  const [customReminders, setCustomReminders] = useState(INITIAL_CUSTOM_REMINDERS);
  const [showReminderBuilder, setShowReminderBuilder] = useState(false);
  const [editingReminderId, setEditingReminderId] = useState(null);
  const [builderForm, setBuilderForm] = useState({
    title: '',
    triggerType: 'interval',
    intervalDays: 7,
    time: '07:30',
    daysOfWeek: ['Mon', 'Thu'],
    oneTimeDate: '2026-12-05',
    note: '',
    priority: 'amber',
    soundAlert: true
  });

  // Schedule Tab State
  const [scheduleEnabled, setScheduleEnabled] = useState(true);
  const [scheduleTime, setScheduleTime] = useState('06:30');
  const [scheduleFrequency, setScheduleFrequency] = useState('daily'); // 'daily' | 'every2' | 'every3'
  const [scheduleDuration, setScheduleDuration] = useState(10); // Capped at 10s max
  const [respectRainSkip, setRespectRainSkip] = useState(true);

  // Logs & ESP RainMaker Config State (Pre-populated with exact firmware & Node ID)
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [demoMode, setDemoMode] = useState(true);
  const [rainmakerNodeId, setRainmakerNodeId] = useState(() =>
    readStorage(STORAGE_KEYS.nodeId, DEFAULT_NODE_ID)
  );
  const [rainmakerDeviceName, setRainmakerDeviceName] = useState(() =>
    readStorage(STORAGE_KEYS.deviceName, DEFAULT_DEVICE_NAME)
  );
  const [rainmakerParamName, setRainmakerParamName] = useState(() =>
    readStorage(STORAGE_KEYS.paramName, DEFAULT_PARAM_NAME)
  );
  const [rainmakerEndpoint, setRainmakerEndpoint] = useState('https://api.rainmaker.espressif.com/v1');

  // RainMaker Cloud Auth & Node Discovery State
  const [accessToken, setAccessToken] = useState(() => readStorage(STORAGE_KEYS.accessToken, ''));
  const [refreshToken, setRefreshToken] = useState(() => readStorage(STORAGE_KEYS.refreshToken, ''));
  const [signedInEmail, setSignedInEmail] = useState(() => readStorage(STORAGE_KEYS.userEmail, ''));
  const [loginEmail, setLoginEmail] = useState(() => readStorage(STORAGE_KEYS.userEmail, ''));
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isFetchingNodes, setIsFetchingNodes] = useState(false);
  const [discoveredNodes, setDiscoveredNodes] = useState([]);

  // Persist device/node configuration changes to localStorage
  useEffect(() => {
    writeStorage(STORAGE_KEYS.nodeId, rainmakerNodeId);
  }, [rainmakerNodeId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.deviceName, rainmakerDeviceName);
  }, [rainmakerDeviceName]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.paramName, rainmakerParamName);
  }, [rainmakerParamName]);

  // Helper to show non-blocking toast notifications
  const triggerToast = (text, tone = 'info') => {
    setToastMessage({ text, tone });
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // ==========================================================================
  // 0% -> 100% APPLICATION LOADING BAR SEQUENCE
  // ==========================================================================
  useEffect(() => {
    if (appState !== 'loading') return;

    setLoadProgress(0);
    const interval = setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const step = prev < 35 ? 5 : prev < 75 ? 4 : 6;
        return Math.min(100, prev + step);
      });
    }, 65);

    return () => clearInterval(interval);
  }, [appState]);

  useEffect(() => {
    if (appState === 'loading' && loadProgress >= 100) {
      const doneTimeout = setTimeout(() => {
        setAppState('active');
      }, 380);
      return () => clearTimeout(doneTimeout);
    }
  }, [appState, loadProgress]);

  const loadingStatusMessage = useMemo(() => {
    if (loadProgress < 28) return 'Initializing SolarWash UI...';
    if (loadProgress < 58) return 'Blending visual theme & modules...';
    if (loadProgress < 88) return 'Syncing ESP RainMaker cloud profile...';
    return 'Ready!';
  }, [loadProgress]);

  // ==========================================================================
  // ESP RAINMAKER CLOUD API HELPERS (ROUTED VIA /api/rainmaker)
  // ==========================================================================
  const appendLog = (entry) => {
    setLogs((prev) => [{ id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...entry }, ...prev]);
  };

  const sendSprinklerCommand = async (turnOn) => {
    const token = accessToken;
    const nodeId = rainmakerNodeId.trim();
    const deviceName = rainmakerDeviceName.trim();
    const paramName = rainmakerParamName.trim();

    if (!token) {
      throw new Error('Not signed in to ESP RainMaker. Open Logs tab to sign in.');
    }
    if (!nodeId || !deviceName || !paramName) {
      throw new Error('Node ID, Device Name, and Parameter Name are required.');
    }

    return callRainMakerProxy({
      path: '/v1/user/nodes/params',
      method: 'PUT',
      headers: { Authorization: token },
      body: [
        {
          node_id: nodeId,
          payload: {
            [deviceName]: {
              [paramName]: Boolean(turnOn)
            }
          }
        }
      ]
    });
  };

  const handleFetchNodes = async (tokenOverride = null, silent = false) => {
    const token = tokenOverride || accessToken;
    if (!token) {
      if (!silent) triggerToast('Sign in to RainMaker first to fetch your nodes.', 'warning');
      return;
    }

    setIsFetchingNodes(true);
    try {
      const data = await callRainMakerProxy({
        path: '/v1/user/nodes',
        method: 'GET',
        headers: { Authorization: token }
      });

      const nodesList = Array.isArray(data?.nodes) ? data.nodes : [];
      setDiscoveredNodes(nodesList);

      if (nodesList.length > 0 && !nodesList.includes(rainmakerNodeId)) {
        setRainmakerNodeId(nodesList[0]);
      }

      if (!silent) {
        triggerToast(
          nodesList.length > 0
            ? `Discovered ${nodesList.length} ESP32 node(s) in your RainMaker account.`
            : 'No nodes found on this RainMaker account.',
          nodesList.length > 0 ? 'success' : 'warning'
        );
      }
    } catch (err) {
      if (!silent) {
        triggerToast(`Node lookup failed: ${err.message}`, 'warning');
      }
    } finally {
      setIsFetchingNodes(false);
    }
  };

  const handleRainMakerLogin = async (e) => {
    e.preventDefault();
    const email = loginEmail.trim();
    if (!email || !loginPassword) {
      triggerToast('Enter both your ESP RainMaker email and password.', 'warning');
      return;
    }

    setIsLoggingIn(true);
    try {
      const data = await callRainMakerProxy({
        path: '/v1/login2',
        method: 'POST',
        body: { user_name: email, password: loginPassword }
      });

      if (!data?.accesstoken) {
        throw new Error('Login succeeded but no access token was returned.');
      }

      setAccessToken(data.accesstoken);
      setRefreshToken(data.refreshtoken || '');
      setSignedInEmail(email);
      setLoginPassword('');

      writeStorage(STORAGE_KEYS.accessToken, data.accesstoken);
      writeStorage(STORAGE_KEYS.refreshToken, data.refreshtoken || '');
      writeStorage(STORAGE_KEYS.userEmail, email);

      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      appendLog({
        type: 'RainMaker Cloud Connected',
        status: 'completed',
        duration: 'API',
        timestamp: `Today, ${nowStr}`,
        detail: `Signed in as ${email} (Device: "${rainmakerDeviceName}" → "${rainmakerParamName}")`
      });

      triggerToast('Signed in to ESP RainMaker! Fetching nodes...', 'success');
      await handleFetchNodes(data.accesstoken, true);
    } catch (err) {
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      appendLog({
        type: 'RainMaker Sign-In Failed',
        status: 'stopped',
        duration: 'ERR',
        timestamp: `Today, ${nowStr}`,
        detail: err.message
      });
      triggerToast(`RainMaker sign-in failed: ${err.message}`, 'warning');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRainMakerLogout = () => {
    setAccessToken('');
    setRefreshToken('');
    setSignedInEmail('');
    setDiscoveredNodes([]);
    writeStorage(STORAGE_KEYS.accessToken, null);
    writeStorage(STORAGE_KEYS.refreshToken, null);
    writeStorage(STORAGE_KEYS.userEmail, null);
    triggerToast('Signed out of ESP RainMaker.', 'info');
  };

  // ==========================================================================
  // 10-SECOND AUTO-SHUTOFF SPRINKLER COUNTDOWN TIMER
  // ==========================================================================
  useEffect(() => {
    if (!isCleaning) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isCleaning]);

  // Handle clean timer completion outside state updater so live API cutoff runs once
  useEffect(() => {
    if (!isCleaning || secondsLeft > 0) return;

    let cancelled = false;
    const finishCycle = async () => {
      setIsCleaning(false);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (!demoMode) {
        try {
          await sendSprinklerCommand(false);
          if (cancelled) return;
          appendLog({
            type: `${activeRunLabelRef.current} (Live ESP32)`,
            status: 'completed',
            duration: `${cycleDuration}s`,
            timestamp: `Today, ${nowStr}`,
            detail: `Sent ${rainmakerDeviceName}.${rainmakerParamName}=false to ${rainmakerNodeId}`
          });
          triggerToast(`Wash complete! ESP32 relay shut off after ${cycleDuration}s.`, 'success');
        } catch (err) {
          if (cancelled) return;
          appendLog({
            type: 'Live Relay Shutoff Error',
            status: 'stopped',
            duration: `${cycleDuration}s`,
            timestamp: `Today, ${nowStr}`,
            detail: `Failed to send OFF command: ${err.message} (ESP32 10s hardware failsafe active)`
          });
          triggerToast(`Cloud OFF failed (${err.message}). ESP32 10s hardware failsafe will cut off.`, 'warning');
        }
      } else {
        appendLog({
          type: activeRunLabelRef.current,
          status: 'completed',
          duration: `${cycleDuration}s`,
          timestamp: `Today, ${nowStr}`,
          detail: `Completed ${cycleDuration}s mist wash with auto-shutoff`
        });
        triggerToast(`Wash complete! Pump safely shut off after ${cycleDuration}s.`, 'success');
      }

      setLastCleaned(`Today, ${nowStr}`);
      setDaysSinceLastClean(0);
      setDismissedReminderIds((prevIds) => prevIds.filter((id) => id !== 'overdue-alert'));
      setWaterSavedLiters((w) => Number((w + 1.8).toFixed(1)));
      setSecondsLeft(cycleDuration);
    };

    finishCycle();
    return () => {
      cancelled = true;
    };
  }, [isCleaning, secondsLeft, cycleDuration, demoMode]);

  // Active Weather Object
  const currentWeather = useMemo(
    () => WEATHER_MODES.find((m) => m.id === weatherModeId) || WEATHER_MODES[0],
    [weatherModeId]
  );

  // Whether cleaning is currently allowed without blocking
  const isReadyToClean = !currentWeather.isRainSkip || manualOverride;

  // Whether cleaning is overdue (>= customizable threshold days)
  const isOverdueForClean = overdueAlertEnabled && daysSinceLastClean >= overdueThresholdDays;

  // Format lead time label cleanly
  const formatLeadTime = (mins) => {
    const safeMins = Math.max(0, Number(mins) || 0);
    if (safeMins === 0) return 'At scheduled time (0m)';
    if (safeMins < 60) return `${safeMins} mins before`;
    const hrs = Math.floor(safeMins / 60);
    const rem = safeMins % 60;
    return rem === 0 ? `${hrs} hr${hrs > 1 ? 's' : ''} before` : `${hrs}h ${rem}m before`;
  };

  // Dynamic Reminders & Alerts List (System Rules + User Custom Reminders)
  const activeReminders = useMemo(() => {
    const items = [];

    if (isOverdueForClean && !dismissedReminderIds.includes('overdue-alert')) {
      items.push({
        id: 'overdue-alert',
        source: 'system',
        kind: 'overdue',
        priority: 'rose',
        title: `Overdue: ${daysSinceLastClean}d Since Last Wash (Limit: ${overdueThresholdDays}d)`,
        message: `Your panels haven't been rinsed in ${daysSinceLastClean} day(s), exceeding your custom ${overdueThresholdDays}-day limit. Dust can reduce solar output by 15–25%.`,
        timeLabel: `Overdue by ${daysSinceLastClean - overdueThresholdDays + 1}d`,
        actionLabel: 'Clean Now (10s)'
      });
    }

    if (scheduleEnabled && scheduleReminderEnabled && !dismissedReminderIds.includes('schedule-upcoming')) {
      const cadenceLabel =
        scheduleFrequency === 'daily'
          ? 'Tomorrow'
          : scheduleFrequency === 'every2'
          ? 'In 2 Days'
          : 'In 3 Days';
      items.push({
        id: 'schedule-upcoming',
        source: 'system',
        kind: 'schedule',
        priority: 'sky',
        title: `Scheduled Wash — ${scheduleTime} (${formatLeadTime(scheduleLeadMinutes)})`,
        message: `${cadenceLabel} at ${scheduleTime} (${scheduleDuration}s precision mist rinse). ${
          respectRainSkip ? 'Auto-skips if Simulated Rain is active.' : 'Rain auto-skip is disabled.'
        }`,
        timeLabel: `Alert: ${formatLeadTime(scheduleLeadMinutes)}`,
        actionLabel: null
      });
    }

    // Active User-Created Custom Reminders
    customReminders.forEach((rem) => {
      if (!rem.enabled || rem.snoozed || dismissedReminderIds.includes(rem.id)) return;

      if (rem.triggerType === 'interval' && daysSinceLastClean < rem.intervalDays) {
        return;
      }

      const scheduleMeta =
        rem.triggerType === 'interval'
          ? `Every ${rem.intervalDays}d inactivity (Current: ${daysSinceLastClean}d)`
          : rem.triggerType === 'schedule'
          ? `${rem.daysOfWeek.join(', ') || 'Daily'} at ${rem.time}`
          : `One-time on ${rem.oneTimeDate}`;

      items.push({
        id: rem.id,
        source: 'custom',
        kind: 'custom',
        priority: rem.priority || 'amber',
        title: rem.title,
        message: rem.note || `Custom reminder triggered (${scheduleMeta}).`,
        timeLabel: scheduleMeta,
        actionLabel: 'Clean Now (10s)'
      });
    });

    if (currentWeather.id === 'dusty' && !dismissedReminderIds.includes('dust-advisory')) {
      items.push({
        id: 'dust-advisory',
        source: 'system',
        kind: 'advisory',
        priority: 'amber',
        title: 'Light Dust / Summer Advisory',
        message: 'Elevated pollen & dust mode is active. A 10-second dawn rinse is recommended.',
        timeLabel: 'Weather Tip',
        actionLabel: 'Clean Now (10s)'
      });
    }

    return items;
  }, [
    isOverdueForClean,
    daysSinceLastClean,
    overdueThresholdDays,
    scheduleEnabled,
    scheduleReminderEnabled,
    scheduleLeadMinutes,
    scheduleFrequency,
    scheduleTime,
    scheduleDuration,
    respectRainSkip,
    customReminders,
    currentWeather.id,
    dismissedReminderIds
  ]);

  const handleDismissReminder = (id) => {
    setDismissedReminderIds((prev) => [...prev, id]);
  };

  const handleSnoozeReminder = (id) => {
    const isCustom = customReminders.some((r) => r.id === id);
    if (isCustom) {
      setCustomReminders((prev) =>
        prev.map((r) => (r.id === id ? { ...r, snoozed: true } : r))
      );
    } else {
      setDismissedReminderIds((prev) => [...prev, id]);
    }
    triggerToast('Reminder snoozed for 1 day.', 'info');
  };

  const handleUpdateDaysSinceClean = (nextDays) => {
    const clamped = Math.max(0, Math.min(60, Number(nextDays) || 0));
    setDaysSinceLastClean(clamped);
    setLastCleaned(clamped === 0 ? 'Today (Just rinsed)' : `${clamped} day${clamped === 1 ? '' : 's'} ago`);
    if (clamped >= overdueThresholdDays) {
      setDismissedReminderIds((prev) => prev.filter((item) => item !== 'overdue-alert'));
    }
  };

  const handleUpdateOverdueThreshold = (nextThreshold) => {
    const clamped = Math.max(1, Math.min(60, Number(nextThreshold) || 1));
    setOverdueThresholdDays(clamped);
    if (daysSinceLastClean >= clamped) {
      setDismissedReminderIds((prev) => prev.filter((item) => item !== 'overdue-alert'));
    }
  };

  // Custom Reminder Builder Handlers
  const openCreateReminderModal = () => {
    setEditingReminderId(null);
    setBuilderForm({
      title: '',
      triggerType: 'interval',
      intervalDays: Math.max(3, overdueThresholdDays),
      time: '07:30',
      daysOfWeek: ['Mon', 'Thu'],
      oneTimeDate: '2026-12-05',
      note: '',
      priority: 'amber',
      soundAlert: true
    });
    setShowReminderBuilder(true);
  };

  const openEditReminderModal = (rem) => {
    setEditingReminderId(rem.id);
    setBuilderForm({
      title: rem.title,
      triggerType: rem.triggerType,
      intervalDays: rem.intervalDays || 7,
      time: rem.time || '07:30',
      daysOfWeek: rem.daysOfWeek || ['Mon', 'Thu'],
      oneTimeDate: rem.oneTimeDate || '2026-12-05',
      note: rem.note || '',
      priority: rem.priority || 'amber',
      soundAlert: rem.soundAlert !== false
    });
    setShowReminderBuilder(true);
  };

  const handleSaveCustomReminder = (e) => {
    e.preventDefault();
    const cleanTitle = builderForm.title.trim() || 'Custom Solar Wash Reminder';
    if (editingReminderId) {
      setCustomReminders((prev) =>
        prev.map((r) =>
          r.id === editingReminderId
            ? {
                ...r,
                ...builderForm,
                title: cleanTitle,
                intervalDays: Math.max(1, Math.min(60, Number(builderForm.intervalDays) || 1)),
                snoozed: false
              }
            : r
        )
      );
      setDismissedReminderIds((prev) => prev.filter((id) => id !== editingReminderId));
      triggerToast(`Updated reminder "${cleanTitle}"!`, 'success');
    } else {
      const newRem = {
        id: `rem-custom-${Date.now()}`,
        ...builderForm,
        title: cleanTitle,
        intervalDays: Math.max(1, Math.min(60, Number(builderForm.intervalDays) || 1)),
        enabled: true,
        snoozed: false
      };
      setCustomReminders((prev) => [newRem, ...prev]);
      triggerToast(`Created custom reminder "${cleanTitle}"!`, 'success');
    }
    setShowReminderBuilder(false);
  };

  const handleToggleCustomReminder = (id) => {
    setCustomReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled, snoozed: false } : r))
    );
    setDismissedReminderIds((prev) => prev.filter((item) => item !== id));
  };

  const handleDeleteCustomReminder = (id) => {
    setCustomReminders((prev) => prev.filter((r) => r.id !== id));
    triggerToast('Custom reminder deleted.', 'info');
  };

  const toggleBuilderDay = (day) => {
    setBuilderForm((prev) => {
      const exists = prev.daysOfWeek.includes(day);
      const updated = exists
        ? prev.daysOfWeek.filter((d) => d !== day)
        : [...prev.daysOfWeek, day];
      return { ...prev, daysOfWeek: updated.length ? updated : [day] };
    });
  };

  const handleSendTestNotification = () => {
    setDismissedReminderIds([]);
    setCustomReminders((prev) => prev.map((r) => ({ ...r, snoozed: false })));
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          new Notification('SolarWash Custom Alert', {
            body: isOverdueForClean
              ? `Overdue: ${daysSinceLastClean}d since last wash (Limit: ${overdueThresholdDays}d)!`
              : `Upcoming Wash at ${scheduleTime} (${formatLeadTime(scheduleLeadMinutes)}).`
          });
        } catch {
          // Fallback cleanly to in-app toast
        }
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().catch(() => {});
      }
    }
    triggerToast(
      isOverdueForClean
        ? `Test Alert: Overdue (${daysSinceLastClean}d / ${overdueThresholdDays}d limit)!`
        : `Test Alert: Next wash at ${scheduleTime} (${formatLeadTime(scheduleLeadMinutes)})`,
      isOverdueForClean ? 'warning' : 'success'
    );
  };

  // Start Cleaning Handler (Wired to Live ESP RainMaker when demoMode === false)
  const handleStartClean = async (durationSecs = 10, label = 'Manual 10s Clean') => {
    if (isCleaning || isSendingCommand) return;

    if (!isReadyToClean) {
      triggerToast('Auto-Skipped: Simulated Rain is active. Enable Manual Override to force clean.', 'warning');
      return;
    }

    const safeDuration = Math.min(10, Math.max(1, durationSecs));

    if (!demoMode) {
      setIsSendingCommand(true);
      try {
        await sendSprinklerCommand(true);
      } catch (err) {
        setIsSendingCommand(false);
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        appendLog({
          type: `${label} (API Error)`,
          status: 'stopped',
          duration: 'ERR',
          timestamp: `Today, ${nowStr}`,
          detail: `Failed to turn ON "${rainmakerDeviceName}.${rainmakerParamName}": ${err.message}`
        });
        triggerToast(`ESP32 command failed: ${err.message}`, 'warning');
        return;
      }
      setIsSendingCommand(false);
    }

    activeRunLabelRef.current = label;
    setCycleDuration(safeDuration);
    setSecondsLeft(safeDuration);
    setIsCleaning(true);
    triggerToast(
      demoMode
        ? `Sprinkler valve opened (${safeDuration}s safety cycle started).`
        : `ESP32 Water Pump ON (${safeDuration}s live cycle started).`,
      'info'
    );
  };

  // Emergency / Immediate Stop Handler
  const handleStopClean = async () => {
    if (!isCleaning) return;
    const elapsed = Math.max(1, cycleDuration - secondsLeft);
    const remaining = secondsLeft;
    setIsCleaning(false);
    setSecondsLeft(cycleDuration);
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (!demoMode) {
      try {
        await sendSprinklerCommand(false);
        appendLog({
          type: 'Stopped Early (Live ESP32)',
          status: 'stopped',
          duration: `${elapsed}s`,
          timestamp: `Today, ${nowStr}`,
          detail: `Sent ${rainmakerDeviceName}.${rainmakerParamName}=false at ${remaining}s remaining`
        });
        triggerToast('ESP32 pump stopped immediately.', 'warning');
      } catch (err) {
        appendLog({
          type: 'Stop Command Error (Live ESP32)',
          status: 'stopped',
          duration: `${elapsed}s`,
          timestamp: `Today, ${nowStr}`,
          detail: `Error sending OFF command: ${err.message}`
        });
        triggerToast(`Stop API error: ${err.message}`, 'warning');
      }
      return;
    }

    appendLog({
      type: 'Stopped Early',
      status: 'stopped',
      duration: `${elapsed}s`,
      timestamp: `Today, ${nowStr}`,
      detail: `User stopped pump early at ${remaining}s remaining`
    });
    triggerToast('Sprinkler pump stopped immediately.', 'warning');
  };

  // Simulate Scheduled Run from Schedule Tab
  const handleSimulateScheduledRun = () => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (respectRainSkip && currentWeather.isRainSkip) {
      appendLog({
        type: 'Skipped due to Simulated Rain',
        status: 'skipped',
        duration: '0s',
        timestamp: `Today, ${nowStr}`,
        detail: 'Scheduled cycle auto-skipped due to Rain / Wet mode'
      });
      setWaterSavedLiters((w) => Number((w + 2.2).toFixed(1)));
      triggerToast('Scheduled wash skipped due to Simulated Rain (+2.2L saved).', 'info');
      return;
    }

    setActiveTab('dashboard');
    handleStartClean(scheduleDuration, 'Scheduled Clean');
  };

  // Confirm Exit Handler
  const handleConfirmExit = () => {
    if (isCleaning && !demoMode) {
      sendSprinklerCommand(false).catch(() => {});
    }
    setIsCleaning(false);
    setShowExitModal(false);
    setAppState('exited');
    try {
      window.close();
    } catch {
      // Browsers ignore window.close() on non-script-opened tabs; fallback screen handles it cleanly.
    }
  };

  // Replay Loader Handler
  const handleReplayLoader = () => {
    setIsCleaning(false);
    setShowExitModal(false);
    setLoadProgress(0);
    setAppState('loading');
  };

  // ==========================================================================
  // VIEW A: APPLICATION LOADING SCREEN (0% - 100% RAINBOW PROGRESS BAR)
  // ==========================================================================
  if (appState === 'loading') {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 relative overflow-hidden bg-slate-50 text-slate-900 select-none">
        {/* Soft Multi-Color Blending Rainbow Backdrop Glows */}
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-35 blur-3xl pointer-events-none"
          style={{ background: 'linear-gradient(135deg, #F59E0B, #F97316, #EC4899)' }}
        />
        <div
          className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full opacity-35 blur-3xl pointer-events-none"
          style={{ background: 'linear-gradient(135deg, #8B5CF6, #0284C7, #10B981)' }}
        />

        <div className="w-full max-w-md bg-white/85 backdrop-blur-xl border border-white/80 shadow-2xl rounded-3xl p-8 flex flex-col items-center text-center relative z-10">
          {/* Custom SVG Logo with Subtle Float */}
          <div className="mb-5 drop-shadow-md">
            <SolarWashLogo size={88} />
          </div>

          {/* App Title & Team Subtitle */}
          <h1
            className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent"
            style={{
              backgroundImage:
                'linear-gradient(90deg, #F59E0B 0%, #F97316 20%, #EC4899 42%, #8B5CF6 65%, #0284C7 82%, #10B981 100%)'
            }}
          >
            SolarWash
          </h1>
          <p className="text-sm font-semibold text-slate-600 mt-1">
            Team Visiothon — Smart Solar Care
          </p>

          {/* 0% to 100% Rainbow Loading Bar */}
          <div className="w-full mt-8">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="text-slate-600">{loadingStatusMessage}</span>
              <span className="text-slate-900 tabular-nums text-sm font-extrabold">
                {loadProgress}%
              </span>
            </div>

            <div className="w-full h-4 bg-slate-200/80 rounded-full overflow-hidden p-0.5 shadow-inner">
              <div
                className="h-full rounded-full transition-all duration-150 ease-out"
                style={{
                  width: `${loadProgress}%`,
                  background:
                    'linear-gradient(90deg, #F59E0B 0%, #F97316 20%, #EC4899 40%, #8B5CF6 60%, #06B6D4 80%, #10B981 100%)'
                }}
              />
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-6 font-medium">
            ESP RainMaker Automated Rooftop Sprinkler Controller
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // VIEW B: CLEAN EXITED SCREEN ("You have exited SolarWash")
  // ==========================================================================
  if (appState === 'exited') {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-slate-50 text-slate-900 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, #F59E0B, transparent 45%), radial-gradient(circle at 80% 30%, #EC4899, transparent 45%), radial-gradient(circle at 50% 85%, #10B981, transparent 50%)'
          }}
        />
        <div className="w-full max-w-md bg-white/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white text-center relative z-10">
          <div className="flex justify-center mb-4">
            <SolarWashLogo size={72} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            You have exited SolarWash
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            All sprinkler valves are safely closed. Tap Reopen below to relaunch the application.
          </p>
          <button
            onClick={handleReplayLoader}
            className="mt-7 w-full py-3.5 px-6 rounded-2xl font-bold text-white shadow-lg hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
            style={{
              background:
                'linear-gradient(90deg, #F59E0B 0%, #F97316 22%, #EC4899 45%, #8B5CF6 70%, #0284C7 86%, #10B981 100%)'
            }}
          >
            Reopen SolarWash
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // VIEW C: MAIN SOLARWASH PWA INTERFACE
  // ==========================================================================
  const ringRadius = 86;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const progressRatio = isCleaning ? secondsLeft / cycleDuration : 1;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex flex-col relative overflow-x-hidden">
      {/* Subtle Multi-Color Ambient Header/Background Tint */}
      <div
        className="fixed inset-x-0 top-0 h-72 opacity-20 pointer-events-none blur-2xl"
        style={{
          background:
            'linear-gradient(120deg, #F59E0B 0%, #F97316 20%, #EC4899 42%, #8B5CF6 64%, #06B6D4 82%, #10B981 100%)'
        }}
      />

      {/* TOP HEADER BAR */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-lg border-b border-slate-200/70">
        {/* Thin Blending Rainbow Accent Strip */}
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg, #F59E0B 0%, #F97316 20%, #EC4899 40%, #8B5CF6 60%, #06B6D4 80%, #10B981 100%)'
          }}
        />

        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          {/* Brand Logo + Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <SolarWashLogo size={40} className="shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-extrabold tracking-tight text-slate-900 truncate">
                  SolarWash
                </h1>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                    demoMode
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : accessToken
                      ? 'bg-violet-50 text-violet-700 border-violet-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  <Wifi className="w-3 h-3" />
                  {demoMode
                    ? 'ESP32 Ready / Demo'
                    : accessToken
                    ? 'Live RainMaker Connected'
                    : 'Live API (Sign In)'}
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 truncate">
                Team Visiothon • Smart Solar Care
              </p>
            </div>
          </div>

          {/* Right Header Controls: Notification Bell, Replay Loader & Exit Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Notification Bell with Live Badge */}
            <button
              onClick={() => setShowNotificationDrawer((prev) => !prev)}
              title="Notifications & Cleaning Reminders"
              aria-label="Notifications and Cleaning Reminders"
              className={`relative p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isOverdueForClean
                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <BellRing className={`w-4 h-4 ${isOverdueForClean ? 'animate-pulse' : ''}`} />
              {activeReminders.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs">
                  {activeReminders.length}
                </span>
              )}
            </button>

            <button
              onClick={handleReplayLoader}
              title="Replay 0–100% Loading Screen"
              className="p-2.5 sm:px-3 sm:py-2 rounded-xl text-xs font-bold bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200/80 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Replay Loader</span>
            </button>

            <button
              onClick={() => setShowExitModal(true)}
              aria-label="Exit App"
              className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* FLOATING TOAST FEEDBACK BANNER */}
      {toastMessage && (
        <div className="fixed top-20 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div
            className={`px-4 py-2.5 rounded-2xl shadow-xl text-xs sm:text-sm font-bold text-white flex items-center gap-2 pointer-events-auto max-w-md ${
              toastMessage.tone === 'success'
                ? 'bg-emerald-600'
                : toastMessage.tone === 'warning'
                ? 'bg-amber-600'
                : 'bg-indigo-600'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* EXPANDABLE NOTIFICATION & REMINDER DRAWER */}
      {showNotificationDrawer && (
        <div className="fixed inset-0 z-40 flex items-start justify-center pt-16 px-4 bg-slate-900/35 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white/95 backdrop-blur-xl rounded-3xl p-5 shadow-2xl border border-white relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-1.5"
              style={{
                background:
                  'linear-gradient(90deg, #F59E0B 0%, #F97316 20%, #EC4899 40%, #8B5CF6 60%, #06B6D4 80%, #10B981 100%)'
              }}
            />

            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 via-pink-500 to-violet-600 text-white flex items-center justify-center shadow-xs">
                  <BellRing className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Notification Center & Custom Reminders
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Custom limit: <strong className="text-slate-700">{overdueThresholdDays}d</strong> • Lead alert:{' '}
                    <strong className="text-slate-700">{formatLeadTime(scheduleLeadMinutes)}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setShowNotificationDrawer(false);
                    openCreateReminderModal();
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-violet-600 text-white text-[11px] font-bold hover:bg-violet-700 cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New
                </button>
                <button
                  onClick={() => setShowNotificationDrawer(false)}
                  className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                  aria-label="Close Reminders Drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto">
              {activeReminders.length === 0 ? (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 text-center">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                  <p className="text-xs font-extrabold text-slate-800">All Caught Up!</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    No active alerts. Last cleaned {daysSinceLastClean}d ago (threshold: {overdueThresholdDays}d).
                  </p>
                </div>
              ) : (
                activeReminders.map((rem) => {
                  const toneStyle =
                    rem.priority === 'rose'
                      ? 'bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 border-rose-300 shadow-xs'
                      : rem.priority === 'amber'
                      ? 'bg-amber-50/85 border-amber-200'
                      : 'bg-sky-50/85 border-sky-200';
                  const pillStyle =
                    rem.priority === 'rose'
                      ? 'bg-rose-600 text-white'
                      : rem.priority === 'amber'
                      ? 'bg-amber-500 text-white'
                      : 'bg-sky-600 text-white';

                  return (
                    <div key={rem.id} className={`p-3.5 rounded-2xl border relative ${toneStyle}`}>
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${pillStyle}`}>
                          {rem.timeLabel}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSnoozeReminder(rem.id)}
                            className="text-slate-500 hover:text-violet-700 text-[11px] font-bold cursor-pointer"
                          >
                            Snooze 1d
                          </button>
                          <button
                            onClick={() => handleDismissReminder(rem.id)}
                            className="text-slate-400 hover:text-slate-700 text-[11px] font-bold cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>

                      <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 mt-1.5">
                        {rem.title}
                      </h4>
                      <p className="text-[11px] text-slate-700 mt-0.5 leading-relaxed">
                        {rem.message}
                      </p>

                      {rem.actionLabel && (
                        <button
                          onClick={() => {
                            setShowNotificationDrawer(false);
                            setActiveTab('dashboard');
                            handleStartClean(10, 'Reminder Triggered Clean');
                          }}
                          className="mt-2.5 w-full py-2 px-3 rounded-xl text-xs font-extrabold text-white shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                          style={{
                            background: 'linear-gradient(90deg, #F59E0B, #F97316, #EC4899, #8B5CF6)'
                          }}
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          {rem.actionLabel}
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={handleSendTestNotification}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Test Alert Preview
              </button>
              <button
                onClick={() => {
                  setShowNotificationDrawer(false);
                  setActiveTab('schedule');
                }}
                className="text-xs font-extrabold text-violet-600 hover:text-violet-800 flex items-center gap-1 cursor-pointer"
              >
                Customize Rules
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT CONTAINER */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-5 pb-28 relative z-10">
        {/* ====================================================================
            TAB 1: DASHBOARD (2-COLUMN RESPONSIVE DESKTOP / STACKED MOBILE)
           ==================================================================== */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN: WEATHER MODE + 10s PUMP CONTROL + STATS */}
            <div className="lg:col-span-7 space-y-5">
              {/* 1. SIMULATED WEATHER & CLEANING READINESS CARD */}
              <section className="bg-white/90 backdrop-blur-md rounded-3xl p-5 shadow-md border border-white">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-violet-600">
                      Environment Simulator
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-800">
                      Weather & Cleaning Readiness
                    </h2>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold shadow-xs ${
                      isReadyToClean
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-sky-100 text-sky-800 border border-sky-300'
                    }`}
                  >
                    {isReadyToClean ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <CloudRain className="w-3.5 h-3.5 text-sky-600" />
                    )}
                    {isReadyToClean ? 'Ready to Clean' : 'Auto-Skipped (Simulated Rain)'}
                  </span>
                </div>

                {/* Weather Mode Selector Pills */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3">
                  {WEATHER_MODES.map((mode) => {
                    const IconComp = mode.icon;
                    const selected = mode.id === weatherModeId;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => {
                          setWeatherModeId(mode.id);
                          if (mode.id !== 'rain') setManualOverride(false);
                        }}
                        className={`p-3 rounded-2xl text-left transition-all border cursor-pointer flex sm:flex-col items-center sm:items-start gap-2.5 ${
                          selected
                            ? `${mode.bgTint} ring-2 ring-violet-500/40 shadow-sm`
                            : 'bg-slate-50/80 border-slate-200/70 hover:bg-white'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            selected ? 'bg-white shadow-xs' : 'bg-white/80'
                          }`}
                        >
                          <IconComp className={`w-5 h-5 ${mode.iconColor}`} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-800 truncate">
                            {mode.shortLabel}
                          </div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">
                            {mode.isRainSkip ? 'Auto-Skip Mode' : 'Optimal Rinse'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Active Mode Description */}
                <p className="text-xs text-slate-600 mt-3 bg-slate-50 rounded-xl p-3 border border-slate-100 leading-relaxed">
                  {currentWeather.description}
                </p>

                {/* Manual Override Toggle (visible whenever Simulated Rain is selected) */}
                {currentWeather.isRainSkip && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        Manual Override (Force Clean)
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Allow pump run even while Simulated Rain is active
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={manualOverride}
                      onClick={() => setManualOverride((prev) => !prev)}
                      className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer shrink-0 ${
                        manualOverride
                          ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-emerald-500'
                          : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                          manualOverride ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                )}
              </section>

              {/* 2. MAIN CIRCULAR ACTION CONTROL (10-SECOND AUTO-SHUTOFF CYCLE) */}
              <section className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-md border border-white flex flex-col items-center text-center relative overflow-hidden">
                {isCleaning && (
                  <div
                    className="absolute inset-0 opacity-15 animate-pulse pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at center, #06B6D4 0%, #8B5CF6 45%, transparent 75%)'
                    }}
                  />
                )}

                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 mb-4">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>10-Second Pump Safety Auto-Shutoff Enabled</span>
                </div>

                {/* Circular Rainbow Ring + Clean Now Button */}
                <div className="relative w-52 h-52 flex items-center justify-center my-1">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                    <defs>
                      <linearGradient id="cleanRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#F59E0B" />
                        <stop offset="20%" stopColor="#F97316" />
                        <stop offset="40%" stopColor="#EC4899" />
                        <stop offset="60%" stopColor="#8B5CF6" />
                        <stop offset="80%" stopColor="#06B6D4" />
                        <stop offset="100%" stopColor="#10B981" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="100"
                      cy="100"
                      r={ringRadius}
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="12"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r={ringRadius}
                      fill="none"
                      stroke="url(#cleanRingGrad)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-300 ease-out"
                    />
                  </svg>

                  <button
                    onClick={() => handleStartClean(10, 'Manual 10s Clean')}
                    disabled={isCleaning || isSendingCommand}
                    className={`absolute w-38 h-38 rounded-full flex flex-col items-center justify-center text-white shadow-xl transition-all cursor-pointer select-none ${
                      isCleaning
                        ? 'scale-105 cursor-default'
                        : isReadyToClean
                        ? 'hover:scale-105 active:scale-95'
                        : 'opacity-85 hover:opacity-95'
                    }`}
                    style={{
                      background: isCleaning
                        ? 'linear-gradient(135deg, #0284C7 0%, #06B6D4 45%, #10B981 100%)'
                        : isReadyToClean
                        ? 'linear-gradient(135deg, #F59E0B 0%, #F97316 25%, #EC4899 55%, #8B5CF6 85%, #0284C7 100%)'
                        : 'linear-gradient(135deg, #64748B 0%, #0284C7 100%)'
                    }}
                  >
                    {isSendingCommand ? (
                      <>
                        <Loader2 className="w-7 h-7 mb-1.5 animate-spin" />
                        <span className="text-xs font-extrabold uppercase tracking-wider">
                          Connecting...
                        </span>
                      </>
                    ) : isCleaning ? (
                      <>
                        <Waves className="w-7 h-7 mb-1 animate-bounce" />
                        <span className="text-3xl font-black tabular-nums leading-none">
                          {secondsLeft}s
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider mt-1 opacity-95">
                          Spraying Mist...
                        </span>
                      </>
                    ) : (
                      <>
                        <Droplets className="w-8 h-8 mb-1.5" />
                        <span className="text-base font-extrabold leading-tight">Clean Now</span>
                        <span className="text-xs font-bold opacity-90 mt-0.5">(10s Cycle)</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Live Status & Immediate STOP Button */}
                {isCleaning ? (
                  <div className="mt-4 w-full max-w-xs flex flex-col items-center gap-2.5">
                    <div className="text-xs font-bold text-sky-700 bg-sky-50 px-3 py-1.5 rounded-full border border-sky-200">
                      Valve OPEN • Auto shut-off in {secondsLeft}s
                    </div>
                    <button
                      onClick={handleStopClean}
                      className="w-full py-3 px-6 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-extrabold text-sm shadow-lg shadow-rose-500/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Square className="w-4 h-4 fill-white" />
                      STOP IMMEDIATELY
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 mt-3 max-w-xs">
                    {isReadyToClean
                      ? 'Tap the center button to trigger a precision 10-second mist wash (resets overdue counter).'
                      : 'Rain Auto-Skip is active. Enable Manual Override above to run a manual wash.'}
                  </p>
                )}
              </section>

              {/* 3. QUICK STATS ROW */}
              <section className="grid grid-cols-3 gap-2.5">
                <div className="bg-white/90 backdrop-blur-md rounded-2xl p-3.5 shadow-sm border border-amber-100">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-2">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">Last Cleaned</div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 mt-0.5 leading-snug">
                    {lastCleaned}
                  </div>
                </div>

                <div className="bg-white/90 backdrop-blur-md rounded-2xl p-3.5 shadow-sm border border-violet-100">
                  <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center mb-2">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">Cycle Limit</div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 mt-0.5 leading-snug">
                    10s Max Safe
                  </div>
                </div>

                <div className="bg-white/90 backdrop-blur-md rounded-2xl p-3.5 shadow-sm border border-emerald-100">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
                    <Droplets className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">Water Saved</div>
                  <div className="text-xs sm:text-sm font-extrabold text-emerald-700 mt-0.5 leading-snug">
                    ~{waterSavedLiters} Liters
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN: CUSTOMIZABLE NOTIFICATIONS & REMINDERS PANEL */}
            <aside className="lg:col-span-5 bg-white/90 backdrop-blur-md rounded-3xl p-5 shadow-md border border-white space-y-4">
              {/* Header + Add Custom Reminder Button */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xs ${
                      isOverdueForClean
                        ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600'
                        : 'bg-gradient-to-br from-violet-600 via-pink-500 to-sky-500'
                    }`}
                  >
                    <BellRing className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Notifications & Reminders
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Custom thresholds, lead alerts & personal rules
                    </p>
                  </div>
                </div>

                <button
                  onClick={openCreateReminderModal}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 hover:opacity-95 text-white text-xs font-extrabold shadow-xs cursor-pointer flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Rule
                </button>
              </div>

              {/* INTERACTIVE CUSTOM OVERDUE THRESHOLD & DAYS SIMULATOR */}
              <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-violet-600" />
                    Custom Overdue Alert Limit
                  </span>
                  <span className="text-xs font-black px-2 py-0.5 rounded-lg bg-violet-100 text-violet-800">
                    {overdueThresholdDays} {overdueThresholdDays === 1 ? 'Day' : 'Days'}
                  </span>
                </div>

                {/* Quick Day Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {[3, 5, 7, 10, 14, 21, 30].map((d) => (
                    <button
                      key={d}
                      onClick={() => handleUpdateOverdueThreshold(d)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer border ${
                        overdueThresholdDays === d
                          ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 text-white border-transparent shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-violet-300'
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>

                {/* Fine-Tune Slider + Stepper */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateOverdueThreshold(overdueThresholdDays - 1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    aria-label="Decrease overdue limit"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min="1"
                    max="60"
                    value={overdueThresholdDays}
                    onChange={(e) => handleUpdateOverdueThreshold(e.target.value)}
                    className="flex-1 accent-violet-600 cursor-pointer"
                  />
                  <button
                    onClick={() => handleUpdateOverdueThreshold(overdueThresholdDays + 1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    aria-label="Increase overdue limit"
                  >
                    +
                  </button>
                </div>

                {/* Live Simulator for "Days Since Last Wash" */}
                <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-slate-700">
                      Simulate Days Uncleaned:
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isOverdueForClean
                        ? `Triggers alert (>= ${overdueThresholdDays}d limit)`
                        : `${overdueThresholdDays - daysSinceLastClean}d left before alert`}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleUpdateDaysSinceClean(daysSinceLastClean - 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span
                      className={`min-w-[44px] text-center py-1 px-1.5 rounded-lg text-xs font-black ${
                        isOverdueForClean
                          ? 'bg-rose-100 text-rose-700 border border-rose-300'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                      }`}
                    >
                      {daysSinceLastClean}d
                    </span>
                    <button
                      onClick={() => handleUpdateDaysSinceClean(daysSinceLastClean + 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* ACTIVE ALERTS FEED */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    Active Alerts ({activeReminders.length})
                  </span>
                  <button
                    onClick={handleSendTestNotification}
                    className="text-[11px] font-bold text-violet-600 hover:text-violet-800 cursor-pointer"
                  >
                    Test Toast Alert
                  </button>
                </div>

                {activeReminders.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50/75 border border-emerald-200/70 text-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                    <p className="text-xs font-extrabold text-slate-800">No Overdue Alerts</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Panels are within your {overdueThresholdDays}-day cleanliness target.
                    </p>
                  </div>
                ) : (
                  activeReminders.map((rem) => {
                    const cardTone =
                      rem.priority === 'rose'
                        ? 'bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 border-rose-300'
                        : rem.priority === 'amber'
                        ? 'bg-amber-50/85 border-amber-200'
                        : 'bg-sky-50/85 border-sky-200';
                    const badgeTone =
                      rem.priority === 'rose'
                        ? 'bg-rose-600 text-white'
                        : rem.priority === 'amber'
                        ? 'bg-amber-500 text-white'
                        : 'bg-sky-600 text-white';

                    return (
                      <div key={rem.id} className={`p-3.5 rounded-2xl border ${cardTone}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${badgeTone}`}>
                            {rem.timeLabel}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleSnoozeReminder(rem.id)}
                              className="text-[11px] font-bold text-slate-500 hover:text-violet-700 cursor-pointer"
                            >
                              Snooze 1d
                            </button>
                            <button
                              onClick={() => handleDismissReminder(rem.id)}
                              className="text-[11px] font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>

                        <h4 className="text-xs font-extrabold text-slate-900 mt-1.5">
                          {rem.title}
                        </h4>
                        <p className="text-[11px] text-slate-700 mt-0.5 leading-relaxed">
                          {rem.message}
                        </p>

                        {rem.actionLabel && (
                          <button
                            onClick={() => handleStartClean(10, 'Reminder Triggered Clean')}
                            className="mt-2.5 w-full py-2 px-3 rounded-xl text-xs font-extrabold text-white shadow-xs cursor-pointer flex items-center justify-center gap-1.5 hover:opacity-95"
                            style={{
                              background: 'linear-gradient(90deg, #F59E0B, #F97316, #EC4899, #8B5CF6)'
                            }}
                          >
                            <Play className="w-3.5 h-3.5 fill-white" />
                            {rem.actionLabel}
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* USER'S CUSTOM REMINDER RULES LIST */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    My Custom Reminders ({customReminders.length})
                  </span>
                  <button
                    onClick={openCreateReminderModal}
                    className="text-[11px] font-extrabold text-violet-600 hover:text-violet-800 cursor-pointer"
                  >
                    + Create New
                  </button>
                </div>

                {customReminders.length === 0 ? (
                  <p className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                    No custom reminders yet. Tap <strong>+ Add Rule</strong> to create one!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {customReminders.map((rem) => (
                      <div
                        key={rem.id}
                        className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                          rem.enabled
                            ? 'bg-white border-slate-200 shadow-2xs'
                            : 'bg-slate-50/70 border-slate-100 opacity-65'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                rem.priority === 'rose'
                                  ? 'bg-rose-500'
                                  : rem.priority === 'amber'
                                  ? 'bg-amber-500'
                                  : 'bg-sky-500'
                              }`}
                            />
                            <span className="text-xs font-extrabold text-slate-800 truncate">
                              {rem.title}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                            {rem.triggerType === 'interval'
                              ? `Alert if uncleaned >= ${rem.intervalDays}d`
                              : rem.triggerType === 'schedule'
                              ? `${rem.daysOfWeek.join(', ')} at ${rem.time}`
                              : `One-time: ${rem.oneTimeDate}`}
                            {rem.snoozed ? ' • Snoozed' : ''}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => openEditReminderModal(rem)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-violet-600 cursor-pointer"
                            title="Edit Reminder"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCustomReminder(rem.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Delete Reminder"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={rem.enabled}
                            onClick={() => handleToggleCustomReminder(rem.id)}
                            className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer ml-1 ${
                              rem.enabled ? 'bg-violet-600' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`block w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                                rem.enabled ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* ====================================================================
            TAB 2: SCHEDULE (AUTOMATED DAWN SPRINKLER + CUSTOM REMINDER SETTINGS)
           ==================================================================== */}
        {activeTab === 'schedule' && (
          <div className="space-y-5 max-w-2xl mx-auto">
            <section className="bg-white/90 backdrop-blur-md rounded-3xl p-5 shadow-md border border-white">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                    Smart Dawn Timer
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-800">
                    Automated Cleaning Schedule
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Best run at early dawn when rooftop solar glass is cool
                  </p>
                </div>

                {/* Master Schedule Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={scheduleEnabled}
                  onClick={() => {
                    setScheduleEnabled((prev) => !prev);
                    triggerToast(
                      !scheduleEnabled ? 'Automated schedule enabled.' : 'Automated schedule paused.',
                      'info'
                    );
                  }}
                  className={`w-14 h-8 rounded-full transition-colors p-1 cursor-pointer shrink-0 ${
                    scheduleEnabled
                      ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-emerald-500'
                      : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${
                      scheduleEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Time Picker */}
              <div className="mt-4">
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Scheduled Dawn Start Time
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 font-extrabold text-slate-800 text-base focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  <span className="text-xs text-slate-500">
                    Recommended: <strong>05:30 – 07:00 AM</strong>
                  </span>
                </div>
              </div>

              {/* Frequency Selector */}
              <div className="mt-5">
                <label className="block text-xs font-extrabold text-slate-700 mb-2">
                  Cleaning Cadence
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'daily', label: 'Daily' },
                    { id: 'every2', label: 'Every 2 Days' },
                    { id: 'every3', label: 'Every 3 Days' }
                  ].map((freq) => (
                    <button
                      key={freq.id}
                      onClick={() => setScheduleFrequency(freq.id)}
                      className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold transition-all border cursor-pointer ${
                        scheduleFrequency === freq.id
                          ? 'bg-gradient-to-r from-violet-600 to-sky-500 text-white border-transparent shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'
                      }`}
                    >
                      {freq.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Spray Duration Selector (Capped at 10s for Pump Safety) */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-extrabold text-slate-700">
                    Spray Duration (Capped at 10s Max)
                  </label>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {scheduleDuration} Seconds
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[4, 6, 8, 10].map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setScheduleDuration(sec)}
                      className={`py-2.5 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer ${
                        scheduleDuration === sec
                          ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white border-transparent shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'
                      }`}
                    >
                      {sec}s {sec === 10 ? '(Max)' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Respect Simulated Rain / Skip Toggle */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-slate-800">
                    Respect Simulated "Rain / Skip" State
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Automatically skip scheduled rinse when Rain / Wet mode is active
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={respectRainSkip}
                  onClick={() => setRespectRainSkip((prev) => !prev)}
                  className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer shrink-0 ${
                    respectRainSkip ? 'bg-sky-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      respectRainSkip ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Test Scheduled Trigger Button */}
              <button
                onClick={handleSimulateScheduledRun}
                className="mt-6 w-full py-3.5 px-5 rounded-2xl font-extrabold text-white text-sm shadow-md hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  background:
                    'linear-gradient(90deg, #F59E0B 0%, #F97316 25%, #EC4899 50%, #8B5CF6 75%, #10B981 100%)'
                }}
              >
                <Play className="w-4 h-4 fill-white" />
                Simulate Scheduled Run Now ({scheduleDuration}s)
              </button>
            </section>

            {/* CUSTOMIZABLE REMINDERS & ALERT PREFERENCES CARD */}
            <section className="bg-white/90 backdrop-blur-md rounded-3xl p-5 shadow-md border border-white space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center">
                    <AlarmClock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-800">
                      Reminder & Alert Preferences
                    </h3>
                    <p className="text-xs text-slate-500">
                      Customize pre-schedule lead time, overdue days & custom rules
                    </p>
                  </div>
                </div>
                <button
                  onClick={openCreateReminderModal}
                  className="px-3 py-2 rounded-xl bg-violet-600 text-white text-xs font-extrabold hover:bg-violet-700 cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Rule
                </button>
              </div>

              {/* Pre-Schedule Lead Time Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-slate-800">
                      Pre-Schedule Reminder Lead Time
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Notify before the {scheduleTime} automated wash starts
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={scheduleReminderEnabled}
                    onClick={() => setScheduleReminderEnabled((prev) => !prev)}
                    className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer shrink-0 ${
                      scheduleReminderEnabled ? 'bg-violet-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        scheduleReminderEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {scheduleReminderEnabled && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                    {[
                      { mins: 0, label: 'At 0m' },
                      { mins: 15, label: '15m before' },
                      { mins: 30, label: '30m before' },
                      { mins: 60, label: '1h before' },
                      { mins: 120, label: '2h before' }
                    ].map((opt) => (
                      <button
                        key={opt.mins}
                        onClick={() => setScheduleLeadMinutes(opt.mins)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                          scheduleLeadMinutes === opt.mins
                            ? 'bg-sky-600 text-white border-transparent shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Custom Overdue Inactivity Watchdog */}
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold text-slate-800">
                      Custom Overdue Inactivity Alert
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Warn if no cleaning occurs for{' '}
                      <strong className="text-amber-700">{overdueThresholdDays} days</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={overdueAlertEnabled}
                    onClick={() => setOverdueAlertEnabled((prev) => !prev)}
                    className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer shrink-0 ${
                      overdueAlertEnabled ? 'bg-amber-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        overdueAlertEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {overdueAlertEnabled && (
                  <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      Trigger alert after how many days?
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={overdueThresholdDays}
                        onChange={(e) => handleUpdateOverdueThreshold(e.target.value)}
                        className="w-20 px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-center text-xs font-extrabold text-slate-900"
                      />
                      <span className="text-xs font-bold text-slate-600">days</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Sound Chime Toggle + Test Alert */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-pink-500" />
                  <span className="text-xs font-extrabold text-slate-800">
                    Push Banner & Alert Chime
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSendTestNotification}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Preview Alert
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={soundChimeEnabled}
                    onClick={() => setSoundChimeEnabled((prev) => !prev)}
                    className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                      soundChimeEnabled ? 'bg-pink-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        soundChimeEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ====================================================================
            TAB 3: LOGS & SYSTEM INFO (HISTORY + SAFETY RULES + ESP RAINMAKER)
           ==================================================================== */}
        {activeTab === 'logs' && (
          <div className="space-y-5 max-w-2xl mx-auto">
            {/* Activity Log List */}
            <section className="bg-white/90 backdrop-blur-md rounded-3xl p-5 shadow-md border border-white">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                    Audit History
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-800">Recent Sprinkler Runs</h2>
                </div>
                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  {logs.length} Events
                </span>
              </div>

              <div className="space-y-2.5">
                {logs.map((item) => {
                  const isCompleted = item.status === 'completed';
                  const isSkipped = item.status === 'skipped';
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-600'
                              : isSkipped
                              ? 'bg-sky-100 text-sky-600'
                              : 'bg-rose-100 text-rose-600'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : isSkipped ? (
                            <CloudRain className="w-5 h-5" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-extrabold text-slate-800">
                            {item.type}
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">{item.detail}</div>
                          <div className="text-[10px] font-semibold text-slate-400 mt-1">
                            {item.timestamp}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : isSkipped
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.duration}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Hardware & Pump Safety Notes Card */}
            <section className="bg-white/90 backdrop-blur-md rounded-3xl p-5 shadow-md border border-white">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-slate-800">
                  Hardware & Pump Safety Rules
                </h3>
              </div>

              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2 bg-amber-50/70 p-2.5 rounded-xl border border-amber-100">
                  <span className="font-extrabold text-amber-600">•</span>
                  <span>
                    <strong>10-Second Auto-Shutoff:</strong> Firmware and app enforce a strict 10s
                    relay cutoff to prevent 12V diaphragm pump overheating.
                  </span>
                </li>
                <li className="flex items-start gap-2 bg-rose-50/70 p-2.5 rounded-xl border border-rose-100">
                  <span className="font-extrabold text-rose-600">•</span>
                  <span>
                    <strong>No Dry Running:</strong> Ensure rooftop reservoir supply valve is open
                    before initiating manual or scheduled cycles.
                  </span>
                </li>
                <li className="flex items-start gap-2 bg-sky-50/70 p-2.5 rounded-xl border border-sky-100">
                  <span className="font-extrabold text-sky-600">•</span>
                  <span>
                    <strong>Thermal Shock Protection:</strong> Avoid spraying cold water onto hot
                    panels at midday; stick to early morning dawn schedules.
                  </span>
                </li>
              </ul>
            </section>

            {/* ESP RainMaker Cloud / Demo Config Card */}
            <section className="bg-white/90 backdrop-blur-md rounded-3xl p-5 shadow-md border border-white">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-800">
                      ESP RainMaker Connection
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {demoMode
                        ? 'Demo / Simulated Mode active out of the box'
                        : accessToken
                        ? `Live Cloud Connected (${signedInEmail || 'Signed In'})`
                        : 'Live API Mode — Sign in to control ESP32'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setDemoMode((prev) => !prev);
                    triggerToast(
                      !demoMode
                        ? 'Switched to Simulated Demo Mode.'
                        : 'Switched to Live RainMaker API Mode.',
                      'info'
                    );
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer shrink-0 ${
                    demoMode
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-violet-50 text-violet-700 border-violet-200'
                  }`}
                >
                  {demoMode ? 'Demo Active' : 'Live API Mode'}
                </button>
              </div>

              {/* Live RainMaker Authentication & Node Discovery (shown when Live API Mode is selected) */}
              {!demoMode && (
                <div className="mt-3 mb-4 p-3.5 rounded-2xl bg-violet-50/70 border border-violet-200/80 space-y-3">
                  {accessToken ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Connected / Signed In
                        </span>
                        {signedInEmail && (
                          <span className="text-xs font-bold text-slate-700 truncate">
                            {signedInEmail}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleFetchNodes(null, false)}
                          disabled={isFetchingNodes}
                          className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-violet-700 border border-violet-200 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        >
                          <RefreshCw className={`w-3 h-3 ${isFetchingNodes ? 'animate-spin' : ''}`} />
                          Fetch Nodes
                        </button>
                        <button
                          type="button"
                          onClick={handleRainMakerLogout}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-extrabold cursor-pointer"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleRainMakerLogin} className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-violet-900">
                        <KeyRound className="w-3.5 h-3.5 text-violet-600" />
                        <span>Sign In to ESP RainMaker Cloud</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="email"
                          required
                          placeholder="RainMaker Email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                        <input
                          type="password"
                          required
                          placeholder="Password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isLoggingIn}
                        className="w-full py-2.5 px-4 rounded-xl text-xs font-extrabold text-white shadow-sm hover:opacity-95 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                        style={{
                          background: 'linear-gradient(90deg, #8B5CF6 0%, #0284C7 100%)'
                        }}
                      >
                        {isLoggingIn ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Signing In...
                          </>
                        ) : (
                          'Sign In to RainMaker'
                        )}
                      </button>
                    </form>
                  )}

                  {/* Discovered Nodes Picker (if nodes fetched) */}
                  {discoveredNodes.length > 0 && (
                    <div className="pt-2 border-t border-violet-200/70">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Discovered RainMaker Nodes
                      </label>
                      <select
                        value={discoveredNodes.includes(rainmakerNodeId) ? rainmakerNodeId : ''}
                        onChange={(e) => {
                          if (e.target.value) setRainmakerNodeId(e.target.value);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-violet-200 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
                      >
                        <option value="" disabled>
                          Select a discovered Node ID...
                        </option>
                        {discoveredNodes.map((nid) => (
                          <option key={nid} value={nid}>
                            {nid}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3 mt-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    ESP32 RainMaker Node ID
                  </label>
                  <input
                    type="text"
                    value={rainmakerNodeId}
                    onChange={(e) => setRainmakerNodeId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Device Name (Firmware Exact)
                    </label>
                    <input
                      type="text"
                      value={rainmakerDeviceName}
                      onChange={(e) => setRainmakerDeviceName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Switch Parameter Name
                    </label>
                    <input
                      type="text"
                      value={rainmakerParamName}
                      onChange={(e) => setRainmakerParamName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    RainMaker REST Endpoint (Proxied via /api/rainmaker)
                  </label>
                  <input
                    type="text"
                    value={rainmakerEndpoint}
                    onChange={(e) => setRainmakerEndpoint(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* CUSTOM REMINDER BUILDER / EDITOR MODAL */}
      {showReminderBuilder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveCustomReminder}
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-white relative overflow-hidden space-y-4"
          >
            <div
              className="absolute top-0 left-0 right-0 h-1.5"
              style={{
                background:
                  'linear-gradient(90deg, #F59E0B 0%, #F97316 20%, #EC4899 40%, #8B5CF6 60%, #06B6D4 80%, #10B981 100%)'
              }}
            />

            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingReminderId ? 'Edit Custom Reminder' : 'Create Custom Reminder'}
              </h3>
              <button
                type="button"
                onClick={() => setShowReminderBuilder(false)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Reminder Title */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Reminder Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Monsoon Dust Check or Nozzle Rinse"
                value={builderForm.title}
                onChange={(e) => setBuilderForm({ ...builderForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            {/* Trigger Type Selector */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                Trigger Condition
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'interval', label: 'Every X Days' },
                  { id: 'schedule', label: 'Days & Time' },
                  { id: 'onetime', label: 'Specific Date' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setBuilderForm({ ...builderForm, triggerType: t.id })}
                    className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border cursor-pointer ${
                      builderForm.triggerType === t.id
                        ? 'bg-violet-600 text-white border-transparent'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Conditional Trigger Details */}
            {builderForm.triggerType === 'interval' && (
              <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">
                  Remind if uncleaned for:
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={builderForm.intervalDays}
                    onChange={(e) =>
                      setBuilderForm({ ...builderForm, intervalDays: e.target.value })
                    }
                    className="w-16 px-2.5 py-1.5 rounded-xl border border-amber-300 bg-white text-center text-xs font-extrabold"
                  />
                  <span className="text-xs font-bold text-slate-600">days</span>
                </div>
              </div>
            )}

            {builderForm.triggerType === 'schedule' && (
              <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Reminder Time:</span>
                  <input
                    type="time"
                    value={builderForm.time}
                    onChange={(e) => setBuilderForm({ ...builderForm, time: e.target.value })}
                    className="px-3 py-1.5 rounded-xl border border-sky-300 bg-white text-xs font-extrabold"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {WEEK_DAYS.map((day) => {
                    const active = builderForm.daysOfWeek.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleBuilderDay(day)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                          active
                            ? 'bg-sky-600 text-white border-transparent'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {builderForm.triggerType === 'onetime' && (
              <div className="p-3 rounded-2xl bg-violet-50/70 border border-violet-200/80 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Target Date:</span>
                <input
                  type="date"
                  value={builderForm.oneTimeDate}
                  onChange={(e) => setBuilderForm({ ...builderForm, oneTimeDate: e.target.value })}
                  className="px-3 py-1.5 rounded-xl border border-violet-300 bg-white text-xs font-extrabold"
                />
              </div>
            )}

            {/* Alert Priority Color Tag */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                Alert Color & Urgency
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'sky', label: 'Info (Sky)', dot: 'bg-sky-500' },
                  { id: 'amber', label: 'Gentle (Amber)', dot: 'bg-amber-500' },
                  { id: 'rose', label: 'Urgent (Rose)', dot: 'bg-rose-500' }
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setBuilderForm({ ...builderForm, priority: p.id })}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      builderForm.priority === p.id
                        ? 'bg-slate-900 text-white border-transparent'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${p.dot}`} />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Note */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Custom Note (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Check water tank pressure before running 10s mist"
                value={builderForm.note}
                onChange={(e) => setBuilderForm({ ...builderForm, note: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            {/* Save / Cancel */}
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowReminderBuilder(false)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-2xl text-white text-xs font-extrabold shadow-md hover:opacity-95 cursor-pointer"
                style={{
                  background:
                    'linear-gradient(90deg, #F59E0B 0%, #F97316 25%, #EC4899 50%, #8B5CF6 75%, #0284C7 100%)'
                }}
              >
                {editingReminderId ? 'Save Changes' : 'Create Reminder'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BOTTOM NAVIGATION BAR (3 TABS: DASHBOARD, SCHEDULE, LOGS) */}
      <nav
        aria-label="Primary Navigation"
        className="fixed bottom-0 inset-x-0 z-30 bg-white/90 backdrop-blur-xl border-t border-slate-200/80 shadow-lg"
      >
        <div className="max-w-lg mx-auto px-3 py-2 grid grid-cols-3 gap-1.5">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'schedule', label: 'Schedule', icon: Calendar },
            { id: 'logs', label: 'Logs', icon: FileText }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-3 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  isActive
                    ? 'text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-100/80'
                }`}
                style={
                  isActive
                    ? {
                        background:
                          'linear-gradient(90deg, #F59E0B 0%, #F97316 25%, #EC4899 52%, #8B5CF6 78%, #0284C7 100%)'
                      }
                    : undefined
                }
              >
                <TabIcon className="w-4 h-4" />
                <span className="text-[11px] font-extrabold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* EXIT CONFIRMATION MODAL ("Do you want to exit the app? Yes / No") */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-modal-title"
        >
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-white text-center relative overflow-hidden">
            {/* Rainbow Accent Top Strip */}
            <div
              className="absolute top-0 left-0 right-0 h-1.5"
              style={{
                background:
                  'linear-gradient(90deg, #F59E0B 0%, #F97316 20%, #EC4899 40%, #8B5CF6 60%, #06B6D4 80%, #10B981 100%)'
              }}
            />

            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3 border border-rose-100">
              <LogOut className="w-7 h-7" />
            </div>

            <h3 id="exit-modal-title" className="text-lg font-extrabold text-slate-900">
              Do you want to exit the app?
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Any active sprinkler cycle will safely shut off before closing SolarWash.
            </p>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={handleConfirmExit}
                className="py-3 px-4 rounded-2xl font-extrabold text-sm text-white bg-rose-600 hover:bg-rose-700 active:scale-95 transition-all shadow-md shadow-rose-500/25 cursor-pointer"
              >
                Yes
              </button>
              <button
                onClick={() => setShowExitModal(false)}
                className="py-3 px-4 rounded-2xl font-extrabold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition-all cursor-pointer"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
