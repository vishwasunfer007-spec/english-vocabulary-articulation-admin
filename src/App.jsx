import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquareHeart,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  createAdminQuiz,
  createAdminWord,
  deleteAdminQuiz,
  deleteAdminWord,
  fetchAdminChallenges,
  fetchAdminFeedback,
  fetchAdminQuizzes,
  fetchAdminStats,
  fetchAdminUsers,
  fetchAdminWords,
  fetchCurrentAdmin,
  fetchIntegrations,
  getStoredAdmin,
  getStoredToken,
  loginAdmin,
  logoutAdmin,
  updateAdminChallenge,
  updateAdminUser,
  updateAdminWord,
} from './services/api';

const EMPTY_WORD = {
  word: '',
  partOfSpeech: 'noun',
  level: 'beginner',
  category: 'Communication',
  simpleMeaning: '',
  definition: '',
  pronunciationText: '',
  syllableStress: '',
  articulationTip: '',
  hindi: '',
  tamil: '',
  examplesText: '',
  synonymsText: '',
  antonymsText: '',
  status: 'published',
};

const NAV_ITEMS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'words', label: 'Vocabulary', icon: BookOpen },
  { key: 'quizzes', label: 'Quizzes', icon: ClipboardList },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'challenges', label: 'Challenges', icon: Trophy },
  { key: 'feedback', label: 'Pilot Feedback', icon: MessageSquareHeart },
];

const splitCsv = (str) =>
  (str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const splitLines = (str) =>
  (str || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const getErr = (err) =>
  err?.response?.data?.errors?.[0]?.message ||
  err?.response?.data?.message ||
  err?.message ||
  'Request failed';

export default function App() {
  const [admin, setAdmin] = useState(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState('overview');
  const [toast, setToast] = useState(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState(null);
  const [integrations, setIntegrations] = useState(null);
  const [words, setWords] = useState([]);
  const [wordQuery, setWordQuery] = useState('');
  const [wordStatus, setWordStatus] = useState('');
  const [wordModalOpen, setWordModalOpen] = useState(false);
  const [editingWordId, setEditingWordId] = useState(null);
  const [wordForm, setWordForm] = useState(EMPTY_WORD);

  const [quizzes, setQuizzes] = useState([]);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    level: 'beginner',
    type: 'vocabulary',
    prompt: '',
    optionsText: '',
    correctAnswer: '',
    explanation: '',
  });

  const [users, setUsers] = useState([]);
  const [userQuery, setUserQuery] = useState('');
  const [challenges, setChallenges] = useState([]);
  const [feedback, setFeedback] = useState([]);

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const boot = async () => {
      if (!getStoredToken()) {
        setBooting(false);
        return;
      }
      const cached = getStoredAdmin();
      if (cached && cached.role === 'admin') {
        setAdmin(cached);
      }
      try {
        setAdmin(await fetchCurrentAdmin());
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          setAdmin(null);
        }
      } finally {
        setBooting(false);
      }
    };
    boot();
  }, []);

  const loadTabData = useCallback(async () => {
    if (!admin) return;
    try {
      if (tab === 'overview') {
        const [s, i] = await Promise.all([fetchAdminStats(), fetchIntegrations().catch(() => null)]);
        setStats(s);
        setIntegrations(i);
      } else if (tab === 'words') {
        const params = {};
        if (wordQuery.trim()) params.q = wordQuery.trim();
        if (wordStatus) params.status = wordStatus;
        setWords(await fetchAdminWords(params));
      } else if (tab === 'quizzes') {
        setQuizzes(await fetchAdminQuizzes());
      } else if (tab === 'users') {
        setUsers(await fetchAdminUsers(userQuery.trim() ? { q: userQuery.trim() } : {}));
      } else if (tab === 'challenges') {
        setChallenges(await fetchAdminChallenges());
      } else if (tab === 'feedback') {
        setFeedback(await fetchAdminFeedback());
      }
    } catch (err) {
      showToast(getErr(err), true);
    }
  }, [admin, tab, wordQuery, wordStatus, userQuery]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const user = await loginAdmin({ email: email.trim().toLowerCase(), password });
      setAdmin(user);
    } catch (err) {
      setLoginError(getErr(err));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAdmin(null);
  };

  const openNewWord = () => {
    setEditingWordId(null);
    setWordForm(EMPTY_WORD);
    setWordModalOpen(true);
  };

  const openEditWord = (word) => {
    setEditingWordId(word._id);
    setWordForm({
      word: word.word || '',
      partOfSpeech: word.partOfSpeech || 'noun',
      level: word.level || 'beginner',
      category: word.category || 'general',
      simpleMeaning: word.simpleMeaning || '',
      definition: word.definition || '',
      pronunciationText: word.pronunciationText || '',
      syllableStress: word.syllableStress || '',
      articulationTip: word.articulationTip || '',
      hindi: word.translations?.Hindi || word.translations?.hi || '',
      tamil: word.translations?.Tamil || word.translations?.ta || '',
      examplesText: (word.examples || []).join('\n'),
      synonymsText: (word.synonyms || []).join(', '),
      antonymsText: (word.antonyms || []).join(', '),
      status: word.status || 'published',
    });
    setWordModalOpen(true);
  };

  const handleSaveWord = async (e) => {
    e.preventDefault();
    const translations = {};
    if (wordForm.hindi.trim()) translations.Hindi = wordForm.hindi.trim();
    if (wordForm.tamil.trim()) translations.Tamil = wordForm.tamil.trim();

    const payload = {
      word: wordForm.word.trim(),
      partOfSpeech: wordForm.partOfSpeech,
      level: wordForm.level,
      category: wordForm.category.trim() || 'general',
      simpleMeaning: wordForm.simpleMeaning.trim(),
      definition: wordForm.definition.trim(),
      pronunciationText: wordForm.pronunciationText.trim(),
      syllableStress: wordForm.syllableStress.trim(),
      articulationTip: wordForm.articulationTip.trim(),
      translations,
      examples: splitLines(wordForm.examplesText),
      synonyms: splitCsv(wordForm.synonymsText),
      antonyms: splitCsv(wordForm.antonymsText),
      status: wordForm.status,
    };

    try {
      if (editingWordId) {
        await updateAdminWord(editingWordId, payload);
        showToast('Word updated!');
      } else {
        await createAdminWord(payload);
        showToast('Word created!');
      }
      setWordModalOpen(false);
      loadTabData();
    } catch (err) {
      showToast(getErr(err), true);
    }
  };

  const handleDeleteWord = async (id, label) => {
    if (!window.confirm(`Delete "${label}"?`)) return;
    try {
      await deleteAdminWord(id);
      showToast('Word deleted.');
      loadTabData();
    } catch (err) {
      showToast(getErr(err), true);
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    const options = splitCsv(quizForm.optionsText);
    if (options.length < 2) {
      showToast('Enter at least 2 comma-separated options.', true);
      return;
    }
    try {
      await createAdminQuiz({
        title: quizForm.title.trim(),
        description: quizForm.description.trim(),
        level: quizForm.level,
        type: quizForm.type,
        status: 'published',
        questions: [
          {
            prompt: quizForm.prompt.trim(),
            questionType: 'multiple_choice',
            options,
            correctAnswer: quizForm.correctAnswer.trim(),
            explanation: quizForm.explanation.trim(),
          },
        ],
      });
      setQuizModalOpen(false);
      setQuizForm({
        title: '',
        description: '',
        level: 'beginner',
        type: 'vocabulary',
        prompt: '',
        optionsText: '',
        correctAnswer: '',
        explanation: '',
      });
      showToast('Quiz created!');
      loadTabData();
    } catch (err) {
      showToast(getErr(err), true);
    }
  };

  const handleToggleUser = async (user, patch, msg) => {
    try {
      await updateAdminUser(user.id, patch);
      showToast(msg);
      loadTabData();
    } catch (err) {
      showToast(getErr(err), true);
    }
  };

  if (booting) {
    return (
      <div className="login-shell">
        <p style={{ fontWeight: 700, color: '#777' }}>Loading Admin Panel...</p>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="login-shell">
        <section className="login-hero">
          <div className="login-hero-inner">
            <img src="/applogo.png" alt="English Articulation" className="login-hero-logo" />
            <h1 className="login-hero-title">
              English Vocabulary &amp; Articulation
            </h1>
            <p className="login-hero-sub">
              Manage daily lessons, speaking quizzes, learner streaks, and pilot beta feedback from
              one clean console.
            </p>

            <div className="login-feature-list">
              <div className="login-feature-item">
                <div className="login-feature-icon">
                  <BookOpen size={18} />
                </div>
                <span>Vocabulary CMS with Hindi &amp; Tamil meanings</span>
              </div>
              <div className="login-feature-item">
                <div className="login-feature-icon">
                  <Users size={18} />
                </div>
                <span>Manage learners, plans &amp; daily word targets</span>
              </div>
              <div className="login-feature-item">
                <div className="login-feature-icon">
                  <Trophy size={18} />
                </div>
                <span>Weekly &amp; 30-day challenges + pilot feedback</span>
              </div>
            </div>
          </div>
        </section>

        <section className="login-panel">
          <form className="login-card" onSubmit={handleLogin}>
            <div className="login-badge-pill">
              <ShieldCheck size={14} /> Admin Console
            </div>

            <h2 style={{ margin: '0 0 6px', fontSize: 26, fontWeight: 800 }}>Welcome back</h2>
            <p style={{ margin: '0 0 24px', fontSize: 14, color: '#52678f' }}>
              Sign in to manage your learning platform.
            </p>

            <div className="field">
              <label>Admin Email</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">
                  <Mail size={18} />
                </span>
                <input
                  className="input login-input"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Enter admin email"
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>Password</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">
                  <Lock size={18} />
                </span>
                <input
                  className="input login-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  className="login-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {loginError ? (
              <div className="login-error-box">
                <AlertCircle size={17} />
                <span>{loginError}</span>
              </div>
            ) : null}

            <button
              className="btn btn-primary"
              style={{ width: '100%', minHeight: 48, fontSize: 14, marginTop: 6 }}
              disabled={loggingIn}
            >
              {loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>

            <div className="login-secure-footer">
              <ShieldCheck size={14} />
              <span>Authorized administrators only</span>
            </div>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <img
            src="/applogo.png"
            alt="English Articulation"
            style={{ width: 40, height: 40, borderRadius: 12, border: '2px solid #d5e6fa', objectFit: 'cover' }}
          />
          <div>
            <div className="brand-title">Articulation</div>
            <div className="brand-sub">Admin Web</div>
          </div>
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              className={`nav-btn ${tab === item.key ? 'active' : ''}`}
              onClick={() => setTab(item.key)}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}

        <div className="sidebar-footer">
          <div style={{ fontSize: 13, fontWeight: 800 }}>{admin.name}</div>
          <div style={{ fontSize: 11, color: '#777', marginBottom: 10 }}>{admin.email}</div>
          <button className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={handleLogout}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="main">
        {tab === 'overview' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Dashboard Overview</h1>
                <p className="page-sub">Live stats from MongoDB Atlas & your Express API.</p>
              </div>
              <button className="btn btn-primary" onClick={openNewWord}>
                <Plus size={16} /> Add Word
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Learners</div>
                <div className="stat-value" style={{ color: '#00a8f3' }}>{stats?.users ?? '—'}</div>
                <div className="page-sub">{stats?.activeUsers ?? 0} active</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Published Words</div>
                <div className="stat-value" style={{ color: '#0088ff' }}>{stats?.publishedWords ?? '—'}</div>
                <div className="page-sub">{stats?.draftWords ?? 0} drafts</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Quizzes</div>
                <div className="stat-value" style={{ color: '#ffb703' }}>{stats?.publishedQuizzes ?? '—'}</div>
                <div className="page-sub">{stats?.activeChallenges ?? 0} active challenges</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Speaking Sessions</div>
                <div className="stat-value" style={{ color: '#0a1d4e' }}>{stats?.speakingSessions ?? '—'}</div>
                <div className="page-sub">Avg pilot rating: {stats?.averageRating || '—'}★</div>
              </div>
            </div>

            {integrations && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>Connected Tech & APIs</h3>
                <div className="stats-grid" style={{ marginBottom: 0 }}>
                  <div>
                    <div className="stat-label">MongoDB Atlas</div>
                    <span className={`pill ${integrations.stack?.database === 'connected' ? 'pill-green' : 'pill-red'}`}>
                      {integrations.stack?.database}
                    </span>
                  </div>
                  <div>
                    <div className="stat-label">OpenAI Feedback</div>
                    <span className={`pill ${integrations.providers?.openaiFeedback === 'configured' ? 'pill-green' : 'pill-amber'}`}>
                      {integrations.providers?.openaiFeedback}
                    </span>
                  </div>
                  <div>
                    <div className="stat-label">Sarvam AI TTS</div>
                    <span className={`pill ${integrations.providers?.sarvamTts === 'configured' ? 'pill-green' : 'pill-amber'}`}>
                      {integrations.providers?.sarvamTts}
                    </span>
                  </div>
                  <div>
                    <div className="stat-label">Google STT</div>
                    <span className={`pill ${integrations.providers?.googleStt === 'configured' ? 'pill-green' : 'pill-amber'}`}>
                      {integrations.providers?.googleStt}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'words' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Vocabulary CMS</h1>
                <p className="page-sub">Add, edit, translate, publish, or archive dictionary words.</p>
              </div>
              <button className="btn btn-primary" onClick={openNewWord}>
                <Plus size={16} /> New Word
              </button>
            </div>

            <div className="card">
              <div className="toolbar">
                <input
                  className="input"
                  style={{ flex: 1, minWidth: 220 }}
                  placeholder="Search words, meanings, categories..."
                  value={wordQuery}
                  onChange={(e) => setWordQuery(e.target.value)}
                />
                <select className="select" value={wordStatus} onChange={(e) => setWordStatus(e.target.value)}>
                  <option value="">All statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Word</th>
                      <th>Meaning</th>
                      <th>Level</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {words.map((w) => (
                      <tr key={w._id}>
                        <td>
                          <strong>{w.word}</strong>
                          <div style={{ fontSize: 12, color: '#777' }}>{w.syllableStress || w.pronunciationText}</div>
                        </td>
                        <td>{w.simpleMeaning}</td>
                        <td><span className="pill pill-blue">{w.level}</span></td>
                        <td>{w.category}</td>
                        <td>
                          <span className={`pill ${w.status === 'published' ? 'pill-green' : w.status === 'draft' ? 'pill-amber' : 'pill-gray'}`}>
                            {w.status}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button className="btn btn-outline btn-sm" onClick={() => openEditWord(w)} style={{ marginRight: 6 }}>
                            <Pencil size={13} /> Edit
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteWord(w._id, w.word)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'quizzes' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Quizzes</h1>
                <p className="page-sub">Manage daily vocabulary quizzes & assessments.</p>
              </div>
              <button className="btn btn-primary" onClick={() => setQuizModalOpen(true)}>
                <Plus size={16} /> New Quiz
              </button>
            </div>

            <div className="card table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Level</th>
                    <th>Type</th>
                    <th>Questions</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quizzes.map((q) => (
                    <tr key={q._id}>
                      <td>
                        <strong>{q.title}</strong>
                        <div style={{ fontSize: 12, color: '#777' }}>{q.description}</div>
                      </td>
                      <td><span className="pill pill-blue">{q.level}</span></td>
                      <td>{q.type}</td>
                      <td>{q.questions?.length || 0}</td>
                      <td><span className="pill pill-green">{q.status}</span></td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            if (!window.confirm(`Delete "${q.title}"?`)) return;
                            await deleteAdminQuiz(q._id);
                            showToast('Quiz deleted.');
                            loadTabData();
                          }}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'users' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Users</h1>
                <p className="page-sub">Manage learner status, roles, plans, and daily targets.</p>
              </div>
            </div>

            <div className="card">
              <div className="toolbar">
                <input
                  className="input"
                  style={{ flex: 1, minWidth: 240 }}
                  placeholder="Search by name or email..."
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                />
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Profile / Level</th>
                      <th>Plan</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name}</strong>
                          <div style={{ fontSize: 12, color: '#777' }}>{u.email}</div>
                        </td>
                        <td>{u.userGroup} • {u.learningLevel} ({u.dailyWordTarget}/d)</td>
                        <td><span className={`pill ${u.plan === 'pro' ? 'pill-amber' : 'pill-gray'}`}>{u.plan}</span></td>
                        <td><span className={`pill ${u.role === 'admin' ? 'pill-blue' : 'pill-gray'}`}>{u.role}</span></td>
                        <td><span className={`pill ${u.status === 'active' ? 'pill-green' : 'pill-red'}`}>{u.status}</span></td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button
                            className="btn btn-outline btn-sm"
                            style={{ marginRight: 6 }}
                            onClick={() =>
                              handleToggleUser(
                                u,
                                { plan: u.plan === 'pro' ? 'free' : 'pro' },
                                `Switched ${u.name} to ${u.plan === 'pro' ? 'free' : 'pro'} plan.`
                              )
                            }
                          >
                            Toggle Plan
                          </button>
                          <button
                            className={`btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-primary'}`}
                            onClick={() =>
                              handleToggleUser(
                                u,
                                { status: u.status === 'active' ? 'suspended' : 'active' },
                                `${u.name} is now ${u.status === 'active' ? 'suspended' : 'active'}.`
                              )
                            }
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'challenges' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Challenges</h1>
                <p className="page-sub">Control Weekly (7-day) & 30-day learning challenges.</p>
              </div>
            </div>
            <div className="card table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Duration</th>
                    <th>Tasks</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {challenges.map((c) => (
                    <tr key={c._id}>
                      <td>
                        <strong>{c.title}</strong>
                        <div style={{ fontSize: 12, color: '#777' }}>{c.description}</div>
                      </td>
                      <td>{c.durationDays} days</td>
                      <td>{c.tasks?.length || 0}</td>
                      <td>
                        <span className={`pill ${c.status === 'active' ? 'pill-green' : 'pill-gray'}`}>
                          {c.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={async () => {
                            const next = c.status === 'active' ? 'archived' : 'active';
                            await updateAdminChallenge(c._id, { status: next });
                            showToast(`Challenge marked ${next}.`);
                            loadTabData();
                          }}
                        >
                          {c.status === 'active' ? 'Archive' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'feedback' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Pilot Feedback</h1>
                <p className="page-sub">Responses submitted by your 50–100 beta testers.</p>
              </div>
            </div>
            <div className="card table-wrap">
              {feedback.length === 0 ? (
                <p className="page-sub">No pilot feedback submitted yet.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Rating</th>
                      <th>Category</th>
                      <th>Message</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feedback.map((f) => (
                      <tr key={f._id}>
                        <td>
                          <strong>{f.userId?.name || 'Learner'}</strong>
                          <div style={{ fontSize: 12, color: '#777' }}>{f.userId?.email}</div>
                        </td>
                        <td><span className="pill pill-amber">{f.rating} ★</span></td>
                        <td>{f.category}</td>
                        <td>{f.message}</td>
                        <td>{new Date(f.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </main>

      {wordModalOpen && (
        <div className="modal-backdrop" onClick={() => setWordModalOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveWord}>
            <h2 style={{ marginTop: 0 }}>{editingWordId ? 'Edit Word' : 'Add Vocabulary Word'}</h2>
            <div className="form-grid">
              <div className="field">
                <label>Word *</label>
                <input className="input" required value={wordForm.word} onChange={(e) => setWordForm({ ...wordForm, word: e.target.value })} />
              </div>
              <div className="field">
                <label>Part of Speech</label>
                <select className="select" value={wordForm.partOfSpeech} onChange={(e) => setWordForm({ ...wordForm, partOfSpeech: e.target.value })}>
                  {['noun', 'verb', 'adjective', 'adverb', 'phrase', 'idiom', 'preposition', 'conjunction'].map((pos) => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Level</label>
                <select className="select" value={wordForm.level} onChange={(e) => setWordForm({ ...wordForm, level: e.target.value })}>
                  <option value="beginner">beginner</option>
                  <option value="intermediate">intermediate</option>
                  <option value="advanced">advanced</option>
                </select>
              </div>
              <div className="field">
                <label>Status</label>
                <select className="select" value={wordForm.status} onChange={(e) => setWordForm({ ...wordForm, status: e.target.value })}>
                  <option value="published">published</option>
                  <option value="draft">draft</option>
                  <option value="archived">archived</option>
                </select>
              </div>
              <div className="field">
                <label>Category</label>
                <input className="input" value={wordForm.category} onChange={(e) => setWordForm({ ...wordForm, category: e.target.value })} />
              </div>
              <div className="field">
                <label>Pronunciation Guide</label>
                <input className="input" value={wordForm.pronunciationText} onChange={(e) => setWordForm({ ...wordForm, pronunciationText: e.target.value })} placeholder="ahr-TIK-yuh-lit" />
              </div>
              <div className="field">
                <label>Syllable Stress</label>
                <input className="input" value={wordForm.syllableStress} onChange={(e) => setWordForm({ ...wordForm, syllableStress: e.target.value })} placeholder="ar·TIC·u·late" />
              </div>
              <div className="field">
                <label>Hindi Meaning</label>
                <input className="input" value={wordForm.hindi} onChange={(e) => setWordForm({ ...wordForm, hindi: e.target.value })} />
              </div>
              <div className="field">
                <label>Tamil Meaning</label>
                <input className="input" value={wordForm.tamil} onChange={(e) => setWordForm({ ...wordForm, tamil: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Simple Meaning *</label>
              <input className="input" required value={wordForm.simpleMeaning} onChange={(e) => setWordForm({ ...wordForm, simpleMeaning: e.target.value })} />
            </div>
            <div className="field">
              <label>Definition *</label>
              <textarea className="textarea" rows={2} required value={wordForm.definition} onChange={(e) => setWordForm({ ...wordForm, definition: e.target.value })} />
            </div>
            <div className="field">
              <label>Articulation Tip</label>
              <input className="input" value={wordForm.articulationTip} onChange={(e) => setWordForm({ ...wordForm, articulationTip: e.target.value })} />
            </div>
            <div className="field">
              <label>Example Sentences (one per line)</label>
              <textarea className="textarea" rows={2} value={wordForm.examplesText} onChange={(e) => setWordForm({ ...wordForm, examplesText: e.target.value })} />
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Synonyms (comma-separated)</label>
                <input className="input" value={wordForm.synonymsText} onChange={(e) => setWordForm({ ...wordForm, synonymsText: e.target.value })} />
              </div>
              <div className="field">
                <label>Antonyms (comma-separated)</label>
                <input className="input" value={wordForm.antonymsText} onChange={(e) => setWordForm({ ...wordForm, antonymsText: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
              <button type="button" className="btn btn-outline" onClick={() => setWordModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingWordId ? 'Save Word' : 'Create Word'}</button>
            </div>
          </form>
        </div>
      )}

      {quizModalOpen && (
        <div className="modal-backdrop" onClick={() => setQuizModalOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleCreateQuiz}>
            <h2 style={{ marginTop: 0 }}>Create New Quiz</h2>
            <div className="form-grid">
              <div className="field">
                <label>Quiz Title *</label>
                <input className="input" required value={quizForm.title} onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })} />
              </div>
              <div className="field">
                <label>Level</label>
                <select className="select" value={quizForm.level} onChange={(e) => setQuizForm({ ...quizForm, level: e.target.value })}>
                  <option value="beginner">beginner</option>
                  <option value="intermediate">intermediate</option>
                  <option value="advanced">advanced</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Description</label>
              <input className="input" value={quizForm.description} onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })} />
            </div>
            <div className="field">
              <label>Question Prompt *</label>
              <input className="input" required value={quizForm.prompt} onChange={(e) => setQuizForm({ ...quizForm, prompt: e.target.value })} />
            </div>
            <div className="field">
              <label>Options (comma-separated) *</label>
              <input className="input" required placeholder="Concise, Long, Vague, Slow" value={quizForm.optionsText} onChange={(e) => setQuizForm({ ...quizForm, optionsText: e.target.value })} />
            </div>
            <div className="field">
              <label>Correct Answer *</label>
              <input className="input" required placeholder="Concise" value={quizForm.correctAnswer} onChange={(e) => setQuizForm({ ...quizForm, correctAnswer: e.target.value })} />
            </div>
            <div className="field">
              <label>Explanation</label>
              <input className="input" value={quizForm.explanation} onChange={(e) => setQuizForm({ ...quizForm, explanation: e.target.value })} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
              <button type="button" className="btn btn-outline" onClick={() => setQuizModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Quiz</button>
            </div>
          </form>
        </div>
      )}

      {toast && <div className={`toast ${toast.isError ? 'error' : ''}`}>{toast.msg}</div>}
    </div>
  );
}
