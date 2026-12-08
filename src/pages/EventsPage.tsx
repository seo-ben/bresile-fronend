import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useLanguage } from '../i18n/LanguageContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { API_ENDPOINTS } from '../config/api';

interface PublicEventItem {
  id: number;
  title: string;
  description: string;
  event_type: 'online' | 'in_person';
  starts_at?: string | null;
  location?: string | null;
  cover_image_url?: string | null;
  requires_invitation: boolean;
  invitation_price?: number | null;
  currency?: string;
  allow_exchange: boolean;
}

export const EventsPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  useScrollReveal();

  const [events, setEvents] = useState<PublicEventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setLoading(true);
    fetch(`${API_ENDPOINTS.events}?lang=${lang}`, {
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (Array.isArray(payload?.data)) {
          setEvents(payload.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lang]);

  const formatMoney = (val: number, curr = 'EUR') => {
    if (curr === 'XOF') return `${Math.round(val).toLocaleString('fr-FR')} FCFA`;
    if (curr === 'BRL') return `R$ ${val.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}`;
    return `${val.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €`;
  };

  const handleParticipateClick = () => {
    const hasAuth = Boolean(localStorage.getItem('student_token'));
    if (hasAuth) {
      navigate('/portail?tab=events');
    } else {
      navigate('/connexion');
    }
  };

  return (
    <div className="portal-app" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      <Navbar forceSolid onOpenRegister={() => navigate('/inscription')} />

      <main style={{ maxWidth: '1120px', margin: '0 auto', padding: '7.5rem 1.25rem 4rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem' }}>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.6rem)', fontWeight: 850, color: '#0f172a', margin: '0 0 0.75rem' }}>
            {lang === 'en' ? 'Upcoming Events' : lang === 'pt' ? 'Eventos & Encontros' : 'Événements'}
          </h1>
          <p style={{ fontSize: '1rem', color: '#475569', lineHeight: 1.6, margin: 0 }}>
            {lang === 'en'
              ? 'Discover our online webinars and in-person events in Brazil. Sign in to your student portal to request participation and obtain your official invitation.'
              : lang === 'pt'
              ? 'Descubra nossos webinars online e encontros presenciais no Brasil. Acesse seu portal do estudante para solicitar participação e obter sua carta-convite.'
              : 'Découvrez nos webinaires en ligne et événements en présentiel. Connectez-vous à votre espace pour demander à participer et obtenir votre invitation officielle.'}
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
            <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
            {lang === 'en' ? 'Loading events...' : lang === 'pt' ? 'Carregando eventos...' : 'Chargement des événements...'}
          </div>
        ) : events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', background: '#ffffff', borderRadius: '18px', border: '1px solid #e2e8f0', color: '#64748b' }}>
            {lang === 'en' ? 'No events published yet.' : lang === 'pt' ? 'Nenhum evento publicado no momento.' : 'Aucun événement publié pour le moment.'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.35rem' }}>
            {events.map((ev) => (
              <div
                key={ev.id}
                style={{
                  background: '#ffffff',
                  borderRadius: '18px',
                  border: '1px solid #e2e8f0',
                  overflow: 'hidden',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {ev.cover_image_url && (
                  <img
                    src={ev.cover_image_url}
                    alt={ev.title}
                    style={{ width: '100%', height: '165px', objectFit: 'cover', display: 'block' }}
                  />
                )}
                <div style={{ padding: '1.35rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
                      <span
                        style={{
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          padding: '0.22rem 0.6rem',
                          borderRadius: '999px',
                          background: ev.event_type === 'online' ? '#e0f2fe' : '#ffedd5',
                          color: ev.event_type === 'online' ? '#075985' : '#9a3412',
                        }}
                      >
                        <i className={`fa-solid ${ev.event_type === 'online' ? 'fa-laptop' : 'fa-location-dot'}`} style={{ marginRight: '5px' }}></i>
                        {ev.event_type === 'online'
                          ? lang === 'en' ? 'Online' : lang === 'pt' ? 'Online' : 'En ligne'
                          : lang === 'en' ? 'In-Person' : lang === 'pt' ? 'Presencial' : 'En présentiel'}
                      </span>

                      {ev.requires_invitation ? (
                        <span style={{ fontSize: '0.73rem', fontWeight: 700, padding: '0.22rem 0.6rem', borderRadius: '999px', background: '#ecfdf5', color: '#065f46' }}>
                          {lang === 'en' ? 'Invitation:' : lang === 'pt' ? 'Convite:' : 'Invitation :'}{' '}
                          {ev.invitation_price ? formatMoney(ev.invitation_price, ev.currency) : ''}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.73rem', fontWeight: 700, padding: '0.22rem 0.6rem', borderRadius: '999px', background: '#f1f5f9', color: '#334155' }}>
                          {lang === 'en' ? 'No invitation required' : lang === 'pt' ? 'Sem convite' : 'Sans invitation'}
                        </span>
                      )}
                    </div>

                    <h2 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem', lineHeight: 1.35 }}>
                      {ev.title}
                    </h2>

                    <div style={{ fontSize: '0.82rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '0.65rem' }}>
                      {ev.starts_at && (
                        <div>
                          <i className="fa-regular fa-calendar" style={{ marginRight: '6px', color: '#2563eb' }}></i>
                          {ev.starts_at}
                        </div>
                      )}
                      {ev.location && (
                        <div>
                          <i className="fa-solid fa-map-pin" style={{ marginRight: '6px', color: '#ea580c' }}></i>
                          {ev.location}
                        </div>
                      )}
                    </div>

                    {ev.description && (
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: 1.55 }}>
                        {ev.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleParticipateClick}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      border: 'none',
                      background: '#0f172a',
                      color: '#ffffff',
                      fontSize: '0.88rem',
                      fontWeight: 750,
                      cursor: 'pointer',
                    }}
                  >
                    {lang === 'en'
                      ? 'Request to Participate →'
                      : lang === 'pt'
                      ? 'Solicitar Participação →'
                      : 'Demander à participer →'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer onOpenRegister={() => navigate('/inscription')} />
    </div>
  );
};

export default EventsPage;
