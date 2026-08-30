import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, Link, useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xxxxxxxx.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb-publishable-xxxxxxxx';
const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  }
});

const emptyForm = {
  name: '',
  rent: '',
  area: '',
  layout: ''
};

const getRedirectUrl = (path) => `${window.location.origin}${path}`;

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    };

    initializeSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setLoading(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return <div className="loading">読み込み中...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/properties" replace /> : <LoginPage />} />
      <Route path="/signup" element={session ? <Navigate to="/properties" replace /> : <SignupPage />} />
      <Route path="/forgot-password" element={session ? <Navigate to="/properties" replace /> : <ForgotPasswordPage />} />
      <Route path="/resend-confirmation" element={session ? <Navigate to="/properties" replace /> : <ResendConfirmationPage />} />
      <Route path="/auth/callback" element={session ? <Navigate to="/properties" replace /> : <AuthCallbackPage />} />
      <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
      <Route path="/properties" element={session ? <PropertiesPage session={session} /> : <Navigate to="/login" replace />} />
      <Route path="/" element={<Navigate to={session ? '/properties' : '/login'} replace />} />
      <Route path="*" element={<Navigate to={session ? '/properties' : '/login'} replace />} />
    </Routes>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    navigate('/properties');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>ログイン</h1>
        <p className="auth-subtitle">不動産管理アプリへサインインします</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            メールアドレス
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>

          <label>
            パスワード
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>

          {errorMessage && <p className="error-message">{errorMessage}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'ログイン中...' : 'ログイン'}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/signup">会員登録</Link>
          <Link to="/forgot-password">パスワード再設定</Link>
          <Link to="/resend-confirmation">確認メールを再送</Link>
        </div>
      </div>
    </div>
  );
}

function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (data.user && !data.session) {
      setSuccessMessage('登録が完了しました。ログイン画面からサインインしてください。');
      return;
    }

    navigate('/properties');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>会員登録</h1>
        <p className="auth-subtitle">メールアドレスとパスワードで新規登録します</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            メールアドレス
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>

          <label>
            パスワード
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="6" required />
          </label>

          {errorMessage && <p className="error-message">{errorMessage}</p>}
          {successMessage && <p className="success-message">{successMessage}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? '登録中...' : '会員登録'}
          </button>
        </form>

        <p className="auth-switch">
          すでにアカウントをお持ちの方は <Link to="/login">ログイン</Link>
        </p>
      </div>
    </div>
  );
}

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setErrorMessage('');
    setIsSubmitting(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getRedirectUrl('/auth/reset-password')
    });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setMessage('パスワード再設定メールを送信しました。メールを確認してください。');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>パスワード再設定</h1>
        <p className="auth-subtitle">登録したメールアドレスに再設定用リンクを送信します</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            メールアドレス
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>

          {errorMessage && <p className="error-message">{errorMessage}</p>}
          {message && <p className="success-message">{message}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? '送信中...' : '再設定メールを送信'}
          </button>
        </form>

        <p className="auth-switch">
          <Link to="/login">ログインへ戻る</Link>
        </p>
      </div>
    </div>
  );
}

function ResendConfirmationPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setErrorMessage('');
    setIsSubmitting(true);

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: getRedirectUrl('/auth/callback')
      }
    });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setMessage('確認メールを再送しました。メールをご確認ください。');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>確認メール再送</h1>
        <p className="auth-subtitle">確認メールが届かない場合に再送できます</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            メールアドレス
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>

          {errorMessage && <p className="error-message">{errorMessage}</p>}
          {message && <p className="success-message">{message}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? '再送信中...' : '確認メールを再送'}
          </button>
        </form>

        <p className="auth-switch">
          <Link to="/login">ログインへ戻る</Link>
        </p>
      </div>
    </div>
  );
}

function AuthCallbackPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('メール確認を完了しています...');

  useEffect(() => {
    const finishAuth = async () => {
      try {
        const hash = window.location.hash;
        if (hash) {
          const hashParams = new URLSearchParams(hash.substring(1));
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');

          if (accessToken && refreshToken) {
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken
            });

            if (error) {
              throw error;
            }
          }
        }

        const url = new URL(window.location.href);
        const code = url.searchParams.get('code');
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            throw error;
          }
        }

        setStatus('認証が完了しました。物件一覧へ移動します。');
        setTimeout(() => navigate('/properties', { replace: true }), 600);
      } catch (error) {
        setStatus(error.message || '認証に失敗しました。もう一度お試しください。');
      }
    };

    finishAuth();
  }, [navigate]);

  return <div className="loading">{status}</div>;
}

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const initializeResetSession = async () => {
      const url = new URL(window.location.href);
      const code = url.searchParams.get('code');
      const hash = window.location.hash;

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setErrorMessage(error.message);
        }
        return;
      }

      if (hash) {
        const hashParams = new URLSearchParams(hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });

          if (error) {
            setErrorMessage(error.message);
          }
        }
      }
    };

    initializeResetSession();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setErrorMessage('');
    setIsSubmitting(true);

    const { error } = await supabase.auth.updateUser({ password });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setMessage('パスワードを更新しました。ログイン画面へ戻ります。');
    setTimeout(() => navigate('/login', { replace: true }), 1200);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>新しいパスワード</h1>
        <p className="auth-subtitle">新しいパスワードを入力してください</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            新しいパスワード
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="6" required />
          </label>

          {errorMessage && <p className="error-message">{errorMessage}</p>}
          {message && <p className="success-message">{message}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? '更新中...' : 'パスワードを更新'}
          </button>
        </form>
      </div>
    </div>
  );
}

function PropertiesPage({ session }) {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchProperties = async () => {
    if (!session?.user?.id) {
      setProperties([]);
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false });

    setIsLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setProperties(data || []);
    setErrorMessage('');
  };

  useEffect(() => {
    fetchProperties();
  }, [session]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const propertyName = formData.name.trim();
    const area = formData.area.trim();
    const layout = formData.layout.trim();
    const rent = Number(formData.rent);

    if (!propertyName || !area || !layout || !rent || rent <= 0) {
      setErrorMessage('物件名・家賃・エリア・間取りを正しく入力してください。');
      return;
    }

    const payload = {
      name: propertyName,
      rent,
      area,
      layout,
      user_id: session.user.id
    };

    let query;
    if (editingId) {
      query = supabase
        .from('properties')
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq('id', editingId)
        .eq('user_id', session.user.id);
    } else {
      query = supabase.from('properties').insert([payload]);
    }

    const { error } = await query;

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setFormData(emptyForm);
    setEditingId(null);
    setErrorMessage('');
    fetchProperties();
  };

  const handleEdit = (property) => {
    setEditingId(property.id);
    setFormData({
      name: property.name,
      rent: String(property.rent),
      area: property.area,
      layout: property.layout
    });
    setErrorMessage('');
  };

  const handleDelete = async (propertyId) => {
    const confirmed = window.confirm('この物件を削除しますか？');
    if (!confirmed) {
      return;
    }

    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', propertyId)
      .eq('user_id', session.user.id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (editingId === propertyId) {
      setEditingId(null);
      setFormData(emptyForm);
    }

    fetchProperties();
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      navigate('/login');
    }
  };

  return (
    <div className="properties-page">
      <header className="topbar">
        <div>
          <p className="user-email">{session?.user?.email || 'ログイン中'}</p>
          <h1>物件一覧</h1>
        </div>
        <button className="logout-button" onClick={handleLogout}>ログアウト</button>
      </header>

      <div className="property-layout">
        <section className="property-form-panel">
          <h2>{editingId ? '物件編集' : '物件新規登録'}</h2>

          <form onSubmit={handleSubmit} className="property-form">
            <label>
              物件名
              <input type="text" name="name" value={formData.name} onChange={handleChange} required />
            </label>

            <label>
              家賃（円）
              <input type="number" name="rent" value={formData.rent} onChange={handleChange} min="1" required />
            </label>

            <label>
              エリア名
              <input type="text" name="area" value={formData.area} onChange={handleChange} required />
            </label>

            <label>
              間取り
              <input type="text" name="layout" value={formData.layout} onChange={handleChange} placeholder="例: 1LDK" required />
            </label>

            {errorMessage && <p className="error-message">{errorMessage}</p>}

            <div className="form-actions">
              <button type="submit" className="primary-button">
                {editingId ? '更新する' : '登録する'}
              </button>

              {editingId && (
                <button type="button" className="secondary-button" onClick={() => { setEditingId(null); setFormData(emptyForm); setErrorMessage(''); }}>
                  キャンセル
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="property-list-panel">
          <h2>登録済み物件</h2>

          {isLoading ? (
            <p className="empty-state">物件を読み込み中です...</p>
          ) : properties.length === 0 ? (
            <p className="empty-state">まだ物件が登録されていません。</p>
          ) : (
            <div className="property-grid">
              {properties.map((property) => (
                <article key={property.id} className="property-card">
                  <div className="property-header">
                    <span className="badge">掲載中</span>
                  </div>
                  <h3>{property.name}</h3>
                  <p className="property-rent">家賃: ¥{Number(property.rent).toLocaleString()}</p>
                  <p className="property-area">エリア: {property.area}</p>
                  <p className="property-layout">間取り: {property.layout}</p>

                  <div className="card-actions">
                    <button type="button" className="secondary-button" onClick={() => handleEdit(property)}>
                      編集
                    </button>
                    <button type="button" className="danger-button" onClick={() => handleDelete(property.id)}>
                      削除
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
