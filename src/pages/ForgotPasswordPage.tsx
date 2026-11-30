import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import './RegistrationPage.css';
import { API_ENDPOINTS } from '../config/api';
import { useLanguage, type Language } from '../i18n/LanguageContext';
import { useToast } from '../components/ToastContext';
import { Eye, EyeOff, CheckCircle, X, KeyRound, MailCheck, ArrowLeft } from 'lucide-react';

const copyByLang: Record<
  Language,
  {
    step1Title: string;
    step1Subtitle: string;
    emailLabel: string;
    sendBtn: string;
    sendingBtn: string;
    step2Title: string;
    step2Subtitle: string;
    codeLabel: string;
    codePlaceholder: string;
    newPassLabel: string;
    confirmPassLabel: string;
    passPlaceholder: string;
    resetBtn: string;
    resettingBtn: string;
    resendBtn: string;
    changeEmail: string;
    successTitle: string;
    successSubtitle: string;
    goToLogin: string;
    backToLogin: string;
    mismatchError: string;
    minLengthError: string;
    networkError: string;
    localCodeHint: string;
  }
> = {
  fr: {
    step1Title: 'Mot de passe oublié',
    step1Subtitle: 'Saisissez votre adresse e-mail pour recevoir un code de vérification à 6 chiffres.',
    emailLabel: 'Adresse e-mail *',
    sendBtn: 'Envoyer le code de réinitialisation',
    sendingBtn: 'Envoi en cours...',
    step2Title: 'Nouveau mot de passe',
    step2Subtitle: 'Saisissez le code à 6 chiffres reçu par e-mail ainsi que votre nouveau mot de passe.',
    codeLabel: 'Code de vérification (6 chiffres) *',
    codePlaceholder: 'Ex: 482910',
    newPassLabel: 'Nouveau mot de passe *',
    confirmPassLabel: 'Confirmer le mot de passe *',
    passPlaceholder: 'Min. 8 caractères',
    resetBtn: 'Réinitialiser mon mot de passe',
    resettingBtn: 'Validation en cours...',
    resendBtn: 'Renvoyer un code',
    changeEmail: 'Changer d’adresse e-mail',
    successTitle: 'Mot de passe réinitialisé !',
    successSubtitle: 'Votre nouveau mot de passe a bien été enregistré. Vous pouvez maintenant vous connecter.',
    goToLogin: 'Se connecter',
    backToLogin: 'Retour à la connexion',
    mismatchError: 'Les deux mots de passe ne correspondent pas.',
    minLengthError: 'Le mot de passe doit contenir au moins 8 caractères.',
    networkError: 'Impossible de contacter le serveur. Veuillez réessayer.',
    localCodeHint: 'Mode test local (sans SMTP) — Code généré :',
  },
  en: {
    step1Title: 'Forgot Password',
    step1Subtitle: 'Enter your email address to receive a 6-digit verification code.',
    emailLabel: 'Email address *',
    sendBtn: 'Send reset code',
    sendingBtn: 'Sending...',
    step2Title: 'Set New Password',
    step2Subtitle: 'Enter the 6-digit code sent to your email along with your new password.',
    codeLabel: 'Verification Code (6 digits) *',
    codePlaceholder: 'e.g. 482910',
    newPassLabel: 'New Password *',
    confirmPassLabel: 'Confirm Password *',
    passPlaceholder: 'Min. 8 characters',
    resetBtn: 'Reset My Password',
    resettingBtn: 'Updating...',
    resendBtn: 'Resend code',
    changeEmail: 'Change email address',
    successTitle: 'Password Updated!',
    successSubtitle: 'Your new password has been saved. You can now sign in to your student portal.',
    goToLogin: 'Sign In',
    backToLogin: 'Back to Sign In',
    mismatchError: 'Passwords do not match.',
    minLengthError: 'Password must be at least 8 characters long.',
    networkError: 'Unable to reach the server. Please try again.',
    localCodeHint: 'Local dev mode (no SMTP) — Generated code:',
  },
  pt: {
    step1Title: 'Esqueci minha senha',
    step1Subtitle: 'Informe seu e-mail para receber um código de verificação de 6 dígitos.',
    emailLabel: 'Endereço de e-mail *',
    sendBtn: 'Enviar código de redefinição',
    sendingBtn: 'Enviando...',
    step2Title: 'Nova senha',
    step2Subtitle: 'Digite o código de 6 dígitos recebido por e-mail e escolha sua nova senha.',
    codeLabel: 'Código de verificação (6 dígitos) *',
    codePlaceholder: 'Ex: 482910',
    newPassLabel: 'Nova senha *',
    confirmPassLabel: 'Confirmar nova senha *',
    passPlaceholder: 'Mín. 8 caracteres',
    resetBtn: 'Redefinir minha senha',
    resettingBtn: 'Atualizando...',
    resendBtn: 'Reenviar código',
    changeEmail: 'Alterar e-mail',
    successTitle: 'Senha redefinida!',
    successSubtitle: 'Sua nova senha foi salva com sucesso. Agora você já pode acessar sua conta.',
    goToLogin: 'Entrar',
    backToLogin: 'Voltar para o login',
    mismatchError: 'As duas senhas não coincidem.',
    minLengthError: 'A senha deve ter pelo menos 8 caracteres.',
    networkError: 'Não foi possível conectar ao servidor. Tente novamente.',
    localCodeHint: 'Modo de teste local (sem SMTP) — Código gerado:',
  },
};

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { lang, t } = useLanguage();
  const toast = useToast();
  const copy = copyByLang[lang];

  const prefillEmail = searchParams.get('email') || '';
  const prefillCode = searchParams.get('code') || '';

  const [step, setStep] = useState<'request' | 'reset' | 'success'>(
    prefillEmail && prefillCode ? 'reset' : 'request'
  );
  const [email, setEmail] = useState(prefillEmail);
  const [code, setCode] = useState(prefillCode);
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localDebugCode, setLocalDebugCode] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const handleRequestCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(API_ENDPOINTS.forgotPassword, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          lang,
          frontend_url: window.location.origin,
        }),
      });
      const payload = await res.json();

      if (res.ok) {
        toast.success(payload?.message || copy.step2Subtitle);
        if (payload?.data?.debug_code) {
          setLocalDebugCode(String(payload.data.debug_code));
        } else {
          setLocalDebugCode(null);
        }
        setStep('reset');
      } else {
        toast.error(payload?.message || copy.networkError);
      }
    } catch {
      toast.error(copy.networkError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error(copy.minLengthError);
      return;
    }
    if (password !== passwordConfirmation) {
      toast.error(copy.mismatchError);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(API_ENDPOINTS.resetPassword, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim(),
          password,
          password_confirmation: passwordConfirmation,
          lang,
        }),
      });
      const payload = await res.json();

      if (res.ok) {
        toast.success(payload?.message || copy.successTitle);
        setStep('success');
      } else {
        toast.error(payload?.message || copy.networkError);
      }
    } catch {
      toast.error(copy.networkError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-auth-viewport">
      <div className="glass-auth-bg-layer" />
      <div className="glass-auth-ripple-rings" aria-hidden="true">
        <div className="ripple-ring ring-1" />
        <div className="ripple-ring ring-2" />
        <div className="ripple-ring ring-3" />
        <div className="ripple-ring ring-4" />
        <div className="ripple-ring ring-5" />
      </div>

      <main className="glass-auth-main">
        <div className="glass-card glass-card-login">
          <button
            type="button"
            className="glass-card-close-btn"
            onClick={() => navigate('/')}
            aria-label={t.auth.backHome}
            title={t.auth.backHome}
          >
            <X size={18} />
          </button>

          {step === 'success' ? (
            <div className="glass-success-view">
              <div className="glass-icon-badge success">
                <CheckCircle size={36} className="text-emerald-600" />
              </div>
              <h1 className="glass-card-title">{copy.successTitle}</h1>
              <p className="glass-card-subtitle">{copy.successSubtitle}</p>
              <div className="glass-action-buttons">
                <button
                  type="button"
                  className="glass-btn-primary"
                  onClick={() => navigate('/connexion')}
                >
                  {copy.goToLogin}
                </button>
              </div>
            </div>
          ) : step === 'request' ? (
            <div className="glass-form-inner">
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'rgba(15, 23, 42, 0.08)',
                  color: '#0f172a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem',
                }}
              >
                <KeyRound size={24} />
              </div>
              <h1 className="glass-card-title">{copy.step1Title}</h1>
              <p className="glass-card-subtitle">{copy.step1Subtitle}</p>

              <form onSubmit={handleRequestCode} className="glass-actual-form">
                <div className="glass-field-group">
                  <label className="glass-label">{copy.emailLabel}</label>
                  <input
                    type="email"
                    required
                    placeholder="votre.email@example.com"
                    className="glass-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="glass-btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? copy.sendingBtn : copy.sendBtn}
                </button>

                <div className="glass-footer-link-row">
                  <Link
                    to="/connexion"
                    className="glass-text-link"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                  >
                    <ArrowLeft size={14} />
                    <span>{copy.backToLogin}</span>
                  </Link>
                </div>
              </form>
            </div>
          ) : (
            <div className="glass-form-inner">
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'rgba(16, 185, 129, 0.14)',
                  color: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem',
                }}
              >
                <MailCheck size={24} />
              </div>
              <h1 className="glass-card-title">{copy.step2Title}</h1>
              <p className="glass-card-subtitle">{copy.step2Subtitle}</p>

              {localDebugCode && (
                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #93c5fd',
                    color: '#1e3a8a',
                    borderRadius: '12px',
                    padding: '0.7rem 0.9rem',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    marginBottom: '1rem',
                    textAlign: 'center',
                  }}
                >
                  {copy.localCodeHint}{' '}
                  <strong style={{ letterSpacing: '3px', fontSize: '1rem' }}>
                    {localDebugCode}
                  </strong>
                </div>
              )}

              <form onSubmit={handleResetPassword} className="glass-actual-form">
                <div className="glass-field-group">
                  <label className="glass-label">{copy.codeLabel}</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder={copy.codePlaceholder}
                    className="glass-input"
                    style={{ letterSpacing: '0.28em', fontWeight: 700, textAlign: 'center', fontSize: '1.05rem' }}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  />
                </div>

                <div className="glass-field-group">
                  <label className="glass-label">{copy.newPassLabel}</label>
                  <div className="glass-password-wrap">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder={copy.passPlaceholder}
                      className="glass-input glass-password-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="glass-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Afficher ou masquer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="glass-field-group">
                  <label className="glass-label">{copy.confirmPassLabel}</label>
                  <div className="glass-password-wrap">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder={copy.passPlaceholder}
                      className="glass-input glass-password-input"
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                    />
                    <button
                      type="button"
                      className="glass-eye-btn"
                      onClick={() => setShowConfirm(!showConfirm)}
                      aria-label="Afficher ou masquer"
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="glass-btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? copy.resettingBtn : copy.resetBtn}
                </button>

                <div
                  className="glass-options-row"
                  style={{ marginTop: '0.25rem', justifyContent: 'space-between' }}
                >
                  <button
                    type="button"
                    className="glass-forgot-link"
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                    onClick={() => setStep('request')}
                  >
                    {copy.changeEmail}
                  </button>
                  <button
                    type="button"
                    className="glass-forgot-link"
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                    disabled={isSubmitting}
                    onClick={() => handleRequestCode()}
                  >
                    {copy.resendBtn}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
