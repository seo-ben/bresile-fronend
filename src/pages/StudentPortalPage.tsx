import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './StudentPortalPage.css';
import { API_ENDPOINTS } from '../config/api';
import { useLanguage, type Language } from '../i18n/LanguageContext';
import { useToast } from '../components/ToastContext';
import { useSiteSettings } from '../components/SiteSettingsContext';
import { openOfficialReceipt } from '../utils/receiptGenerator';
import { openSecureEnrollmentCertificate } from '../utils/certificateGenerator';

type TabKey =
  | 'overview'
  | 'profile'
  | 'journey'
  | 'payments'
  | 'courses'
  | 'visa'
  | 'events'
  | 'requests'
  | 'refund';

interface EnrollmentInfo {
  id: number;
  level_id?: number;
  level_code?: string;
  level_name: string;
  study_mode: string;
  service_fee?: number;
  service_fee_paid?: boolean;
  service_fee_paid_amount?: number;
  service_fee_paid_at?: string | null;
  total_price?: number;
  split_total_price?: number;
  total_paid?: number;
  remaining_amount?: number;
  is_fully_paid?: boolean;
  currency?: string;
  target_university?: string;
  target_university_name?: string | null;
  has_selected_course?: boolean;
  previous_level_certificate_url?: string | null;
  previous_level_approval_status?: 'none' | 'pending' | 'approved' | 'rejected';
  previous_level_rejection_reason?: string | null;
  course_reservation_expires_at?: string | null;
  reservation_remaining_seconds?: number | null;
  selected_course?: {
    id: number;
    title: string;
    cover_image_url?: string | null;
    description?: string;
    university_sigle: string;
    university_name: string;
    region: string;
    duration_label?: string;
    start_date?: string | null;
    max_seats?: number | null;
    pedagogical_unlocked?: boolean;
    meeting_url?: string | null;
    room_label?: string | null;
    schedule_days?: string | null;
    schedule_sessions?: Array<{
      day: string;
      time: string;
      shift?: string;
      location?: string;
    }>;
    materials_count?: number;
    materials?: Array<{
      id: number;
      title: string;
      type: string;
      url: string;
    }>;
    price: number;
    currency: string;
  } | null;
  attendance?: {
    rate_percent: number;
    total_absences: number;
    unjustified_absences: number;
    recent_absences?: Array<{
      id: number;
      date?: string | null;
      minutes: number;
      is_justified: boolean;
      note?: string | null;
    }>;
  };
  grades?: {
    average_score: number | null;
    exams_count: number;
    results?: Array<{
      id: number;
      exam_title: string;
      score: number;
      comment?: string | null;
      date?: string | null;
    }>;
  };
  city_name: string;
  city_state: string;
  status: string;
  status_reason?: string;
  rhythm: string;
  evening_enabled?: boolean;
  day_schedule_label?: string | null;
  evening_schedule_label?: string | null;
  day_price?: number | null;
  evening_price?: number | null;
  enrolled_at?: string;
  certificate_code?: string | null;
  certificate_issued_at?: string | null;
  installments?: Array<{
    id: number | null;
    installment_no: number;
    due_date?: string | null;
    amount: number;
    currency: string;
    status: string;
    paid_at?: string | null;
  }>;
  payments?: Array<{
    id: number;
    purpose?: string;
    amount: number;
    currency: string;
    method: string;
    status: string;
    gateway_reference?: string | null;
    confirmed_at?: string | null;
  }>;
  pending_mobile_money_payments?: Array<{
    id: number;
    reference: string;
    purpose?: string;
    amount: number;
    currency: string;
    status: string;
    rejection_reason?: string | null;
    checkout_url: string;
    created_at?: string | null;
  }>;
}

interface StudentRequestItem {
  id: number;
  reference: string;
  type: string;
  subject: string;
  message?: string | null;
  attachment_name?: string | null;
  attachment_url?: string | null;
  status: string;
  decision_note?: string | null;
  admin_attachment_url?: string | null;
  resolved_at?: string | null;
  created_at?: string | null;
}

interface StudentUser {
  id: number;
  email: string;
  role: string;
  status: string;
  profile?: {
    first_name?: string;
    last_name?: string;
    birth_date?: string | null;
    phone?: string;
    country_code?: string;
  };
  enrollments?: EnrollmentInfo[];
  visa_applications?: Array<{
    id: number;
    status: string;
    visa_outcome: string;
  }>;
  official_documents?: Array<{
    id: number;
    title: string;
    file_name?: string | null;
    file_url?: string | null;
    issued_at?: string | null;
  }>;
}

const portalI18n: Record<Language, Record<string, string>> = {
  fr: {
    badgePortal: 'Espace Étudiant',
    menuOverview: 'Mon Espace',
    menuProfile: 'Mes Informations',
    menuJourney: 'Mon Parcours (6 étapes)',
    menuPayments: 'Mes Paiements & Échéances',
    menuCourses: 'Mes Cours & Assiduité',
    menuVisa: 'Visa & Documents',
    menuRequests: 'Mes Demandes',
    menuRefund: 'Garantie & Remboursement',
    mobileProfile: 'Mes Infos',
    mobileJourney: 'Parcours',
    mobilePayments: 'Paiements',
    mobileCourses: 'Cours',
    mobileVisa: 'Visa',
    mobileRequests: 'Demandes',
    mobileRefund: 'Garantie 85%',
    logout: 'Déconnexion',
    topOverview: 'Mon Espace — Tableau de bord',
    topProfile: 'Mes Informations d’Inscription',
    topJourney: 'Mon Parcours Étudiant (Les 6 Étapes)',
    topPayments: 'Mes Paiements & Suivi des Échéances',
    topCourses: 'Mes Cours & Contrôle d’Assiduité',
    topVisa: 'Démarches Visa VITEM IV & Documents Officiels',
    topRequests: 'Mes Demandes à l’Administration',
    topRefund: 'Garantie Contractuelle de Remboursement (85%)',
    candidacyTag: 'Candidature 2026-2027',
    publicSite: 'Site Public',
    defaultLevel: 'Niveau A1 — Débutant',
    modeRemote: 'En ligne (Depuis votre pays)',
    modeBrazil: 'Présentiel au Brésil (Visa VITEM IV)',
    rhythmEvening: 'Cours du soir',
    rhythmDay: 'Cours du jour',
    actionTitle: 'Prochaine action requise : Règlement de la 1ère tranche (Niveau A1)',
    actionDesc:
      "Votre dossier d'inscription a été vérifié par l'école. Réglez votre première tranche mensuelle (ou le montant comptant) pour générer votre attestation d'inscription officielle sous 48h ouvrées.",
    actionBtn: 'Régler la 1ère tranche',
    cardProgramCaption: 'Formation & Ville',
    hostCityPrefix: "Ville d'accueil :",
    cardStatusCaption: "Statut de l'inscription",
    cardStatusTitle: 'Validé & Enregistré',
    cardGuaranteeCaption: 'Garantie Contractuelle',
    cardGuaranteeTitle: '85% Remboursé',
    cardGuaranteeSub: 'Protection écrite en cas de refus consulaire',
    journeyHeader: 'Les 6 Étapes Officielles de votre Parcours Étudiant',
    journeyStep2Active: 'Étape 2 en cours',
    step1Title: '1. Inscription',
    step1Desc: 'Dossier reçu & validé',
    step2Title: '2. Paiement A1',
    step2Desc: '1 tranche ou 3 fois',
    step3Title: '3. Cours & Assiduité',
    step3Desc: "Limite 4h d'absences",
    step4Title: '4. Examens & Moyenne',
    step4Desc: 'Validation A1 (14/20)',
    step5Title: '5. Choix Niveau A2',
    step5Desc: 'Brésil ou à distance',
    step6Title: '6. Règlement & Visa',
    step6Desc: 'Consulat & Garantie 85%',
    academicFileTitle: 'Informations du Dossier Académique',
    propHolder: 'Étudiant titulaire',
    propStudentId: 'Identifiant étudiant',
    propEmail: 'Adresse e-mail',
    propPhone: 'Téléphone enregistré',
    propLevel: 'Niveau de formation',
    propMode: "Modalité d'études",
    propHostCity: "Ville d'accueil au Brésil",
    propRhythm: 'Rythme des cours',
    propDiploma: 'Diplôme national visé',
    valDiploma: "Certificat d'État CELPE-Bras (MEC)",
    docsTitle: 'Documents Officiels & Attestations',
    doc1Title: "Attestation d'Inscription Provisoire",
    doc1Sub: 'Délivrée sous 48h ouvrées après 1er versement',
    doc1Badge: 'En attente de paiement',
    doc2Title: 'Contrat & Garantie 85% de Remboursement',
    doc2Sub: 'Clause légale de protection visa',
    doc3Title: 'Fiche de Candidature Officielle',
    doc4Title: "Guide d'Installation & Visa au Brésil",
    doc4Sub: 'Démarches VITEM IV, logement & CPF',
    download: 'Télécharger',
    consult: 'Consulter',
    profileTitle: "Mes Informations Personnelles et Projet d'Avenir",
    profileRule:
      "Règle de l'école : Les informations d'état civil et de candidature sont verrouillées en lecture seule après enregistrement pour garantir la conformité avec votre passeport et vos futures démarches de visa. Pour solliciter une modification, veuillez ouvrir une requête dans l'onglet Mes Demandes.",
    propFirstName: 'Prénom',
    propLastName: 'Nom de famille',
    propCountryIso: "Pays d'origine (Code ISO)",
    propFutureProject: "Projet d'avenir déclaré",
    valFutureProject: 'Études supérieures et mobilité universitaire au Brésil',
    propRegDate: "Date d'enregistrement",
    journeyTabTitle: 'Parcours Pédagogique & Administratif en 6 Étapes',
    journeyTabLead: "Ce parcours reprend intégralement les règles de l'école. Chaque étape valide le passage vers la suivante.",
    j1Title: 'Étape 1 : Inscription Initiale',
    j1Tag: 'Validée',
    j1Desc: "Création du compte, projet d'avenir renseigné, choix du lieu d'étude et de la ville d'accueil.",
    j2Title: 'Étape 2 : Premier Paiement (Niveau A1)',
    j2Tag: 'En cours de règlement',
    j2Desc:
      "Paiement par carte Visa ou par virement bancaire. Choix entre paiement comptant ou en 3 tranches mensuelles. Dès réception, l'attestation officielle est générée.",
    j3Title: "Étape 3 : Début des Cours & Contrôle d'Assiduité",
    j3Tag: 'Après paiement',
    j3Desc:
      "Intégration de la liste des professeurs. Règle stricte des absences : limite de 4 heures d'absence autorisées. En cas de dépassement, l'étudiant est déclaré en état d'échec.",
    j4Title: 'Étape 4 : Examens en Classe & Validation du A1',
    j4Tag: 'Étape suivante',
    j4Desc:
      "Examens réguliers. Moyenne minimale de réussite fixée par l'école (14/20 requise) pour valider le niveau et passer au niveau supérieur.",
    j5Title: 'Étape 5 : Réinscription et Choix du Niveau A2',
    j5Tag: 'À venir',
    j5Desc:
      "Suite normale du cursus en présentiel au Brésil, ou en ligne à distance si l'étudiant n'a pas les moyens de voyager.",
    j6Title: 'Étape 6 : Règlement Final & Procédure de Visa',
    j6Tag: 'Étape finale',
    j6Desc:
      "Délivrance de l'ensemble des pièces consulaires pour le Visa VITEM IV. Garantie contractuelle de remboursement de 85% de la somme versée en cas de refus consulaire.",
    payTabTitle: 'Plan de Règlement & Suivi des Échéances',
    payModeLabel: 'Choisissez votre mode de règlement :',
    payModeFullTitle: 'Payer la totalité (Comptant — 1 seule fois)',
    payModeFullSub: 'Règlement intégral du niveau en un seul versement • Attestation immédiate',
    payModeSplitTitle: 'Payer en partie (Échelonné en 3 tranches)',
    payModeSplitSub: '1ère tranche maintenant, puis 2 mensualités sur les mois suivants',
    fullCardTitle: 'Règlement Intégral (100% de la Scolarité)',
    fullCardBadge: 'Paiement unique',
    fullCardDue: 'Validation complète du niveau sans échéance mensuelle',
    fullCardDesc:
      "En réglant la totalité en une seule fois, vous êtes définitivement inscrit sur la liste des cours sans risque de suspension mensuelle et votre attestation officielle est délivrée sous 48h.",
    stripeFullBtn: 'Payer la totalité par Carte Bancaire',
    payWarning:
      "Règle d'exclusion automatique : Conformément au règlement de l'école, si la mensualité du mois suivant n'est pas réglée à la date d'échéance, le nom de l'étudiant est immédiatement retiré de la liste transmise aux enseignants jusqu'à régularisation.",
    inst1Title: 'Tranche 1 (Mois 1)',
    inst1Badge: 'À régler',
    inst1Due: 'Échéance : Immédiate (Validation)',
    inst1Desc: "Déclenche l'édition sous 48h de votre attestation officielle d'inscription.",
    stripeBtn: 'Payer par Carte Bancaire',
    stripeLoading: 'Redirection sécurisée en cours...',
    inst2Title: 'Tranche 2 (Mois 2)',
    inst2Due: 'Échéance : +30 jours après rentrée',
    inst2Desc: "Maintien de l'inscription sur la liste des cours des enseignants.",
    inst3Title: 'Tranche 3 (Mois 3)',
    inst3Due: 'Échéance : +60 jours après rentrée',
    inst3Desc: 'Solde final de la formation Niveau A1.',
    wireTitle: 'Option de Règlement par Virement Bancaire',
    wireDesc:
      "Si vous effectuez un virement bancaire sur le compte officiel de l'école (IBAN transmis par e-mail), veuillez renseigner votre référence de virement bancaire pour confirmation manuelle par l'école.",
    coursesTabTitle: 'Suivi Pédagogique, Assiduité & Examens',
    attCaption: "Compteur d'Assiduité",
    attVal: "0h d'absence",
    attSub: "Limite autorisée par l'école : 4h max",
    avgCaption: 'Moyenne Générale',
    avgSub: 'Seuil de réussite fixé à 14/20',
    campusCaption: 'Campus / Ville',
    coursesWarning:
      "Règle d'état d'échec pour absence : L'étudiant est informé dès le départ que le dépassement de la limite d'absence (4 heures) entraîne automatiquement le passage en état d'échec, conformément au règlement pédagogique défini par l'école.",
    visaTabTitle: 'Dossier Consulaire Visa VITEM IV & Pièces Délivrées',
    visaInfo:
      "Pour votre demande de Visa d'études (VITEM IV) auprès de la section consulaire de l'Ambassade du Brésil, l'école délivre l'ensemble des attestations officielles requises dès confirmation du premier règlement.",
    reqTabTitle: "Mes Demandes à l'école",
    reqInfo:
      "Toutes vos demandes spécifiques (demande d'admission dérogatoire au niveau A1 au Brésil, changement de ville d'accueil en cours d'année, réclamation administrative) se font directement ici via un fil d'échange officiel avec l'école.",
    reqItemTitle: 'Demande N° DEM-2026-0045 : Validation initiale de dossier',
    reqItemSub: 'Créée le 05/11/2026 • Réponse du secrétariat : Dossier conforme',
    reqItemTag: 'Traité & Conforme',
    refundTabTitle: 'Garantie Contractuelle de Remboursement (85%)',
    refundInfo:
      "Principe fondateur de l'école : En cas de refus de visa par les autorités consulaires brésiliennes (motif justifié par le document officiel du Consulat), l'école rembourse 85% de la somme totale versée.",
    refPropRate: 'Taux contractuel de remboursement',
    refValRate: '85 % de la somme versée',
    refPropReason: 'Motif éligible',
    refValReason: 'Refus officiel de visa délivré par le Consulat du Brésil',
    refPropDoc: 'Pièce justificative requise',
    refValDoc: 'Notification officielle de refus du visa VITEM IV',
    refPropDelay: 'Délai de traitement',
    refValDelay: "Sous 15 jours ouvrés après examen par l'école",
  },
  en: {
    badgePortal: 'Student Portal',
    menuOverview: 'Dashboard',
    menuProfile: 'My Information',
    menuJourney: 'My Journey (6 steps)',
    menuPayments: 'Payments & Schedule',
    menuCourses: 'Classes & Attendance',
    menuVisa: 'Visa & Documents',
    menuRequests: 'My Requests',
    menuRefund: '85% Refund Guarantee',
    mobileProfile: 'Profile',
    mobileJourney: 'Journey',
    mobilePayments: 'Payments',
    mobileCourses: 'Classes',
    mobileVisa: 'Visa',
    mobileRequests: 'Requests',
    mobileRefund: '85% Guarantee',
    logout: 'Sign Out',
    topOverview: 'Student Portal — Dashboard',
    topProfile: 'My Enrollment Information',
    topJourney: 'My Student Journey (6 Official Steps)',
    topPayments: 'My Payments & Installment Schedule',
    topCourses: 'My Classes & Attendance Tracking',
    topVisa: 'VITEM IV Visa Process & Official Documents',
    topRequests: 'My Requests to the Academic Office',
    topRefund: 'Contractual Refund Guarantee (85%)',
    candidacyTag: '2026-2027 Application',
    publicSite: 'Public Website',
    defaultLevel: 'Level A1 — Beginner',
    modeRemote: 'Online (From your home country)',
    modeBrazil: 'In-Person in Brazil (VITEM IV Visa)',
    rhythmEvening: 'Evening classes',
    rhythmDay: 'Daytime classes',
    actionTitle: 'Next required action: Pay 1st installment (Level A1)',
    actionDesc:
      'Your enrollment file has been verified by the school. Pay your first monthly installment (or full tuition) to generate your official enrollment certificate within 48 business hours.',
    actionBtn: 'Pay 1st Installment',
    cardProgramCaption: 'Program & City',
    hostCityPrefix: 'Host city:',
    cardStatusCaption: 'Enrollment Status',
    cardStatusTitle: 'Verified & Registered',
    cardGuaranteeCaption: 'Contractual Guarantee',
    cardGuaranteeTitle: '85% Refunded',
    cardGuaranteeSub: 'Written protection in case of consulate refusal',
    journeyHeader: 'The 6 Official Steps of Your Student Journey',
    journeyStep2Active: 'Step 2 in progress',
    step1Title: '1. Registration',
    step1Desc: 'File received & verified',
    step2Title: '2. A1 Payment',
    step2Desc: '1 payment or 3 installments',
    step3Title: '3. Classes & Attendance',
    step3Desc: 'Max 4h absence limit',
    step4Title: '4. Exams & Grade',
    step4Desc: 'A1 validation (14/20)',
    step5Title: '5. Level A2 Choice',
    step5Desc: 'In Brazil or remote',
    step6Title: '6. Final Payment & Visa',
    step6Desc: 'Consulate & 85% Guarantee',
    academicFileTitle: 'Academic File Information',
    propHolder: 'Enrolled Student',
    propStudentId: 'Student ID',
    propEmail: 'Email address',
    propPhone: 'Registered phone',
    propLevel: 'Training level',
    propMode: 'Study mode',
    propHostCity: 'Host city in Brazil',
    propRhythm: 'Class schedule',
    propDiploma: 'Target national diploma',
    valDiploma: 'Official CELPE-Bras State Certificate (MEC)',
    docsTitle: 'Official Documents & Certificates',
    doc1Title: 'Provisional Enrollment Certificate',
    doc1Sub: 'Issued within 48 business hours after 1st payment',
    doc1Badge: 'Awaiting payment',
    doc2Title: 'Contract & 85% Refund Guarantee',
    doc2Sub: 'Legal visa protection clause',
    doc3Title: 'Official Application Summary',
    doc4Title: 'Brazil Settlement & Visa Guide',
    doc4Sub: 'VITEM IV visa steps, housing & CPF',
    download: 'Download',
    consult: 'View',
    profileTitle: 'My Personal Information & Future Study Plan',
    profileRule:
      'School Policy: Personal and enrollment information is locked as read-only after registration to ensure compliance with your passport and visa application. To request changes, please open a ticket under My Requests.',
    propFirstName: 'First Name',
    propLastName: 'Last Name',
    propCountryIso: 'Country of origin (ISO Code)',
    propFutureProject: 'Declared future goal',
    valFutureProject: 'Higher education and university mobility in Brazil',
    propRegDate: 'Registration date',
    journeyTabTitle: '6-Step Academic & Administrative Pathway',
    journeyTabLead: 'This pathway reflects the official school regulations. Each step unlocks the next.',
    j1Title: 'Step 1: Initial Application',
    j1Tag: 'Completed',
    j1Desc: 'Account created, future study plan submitted, choice of study mode and host city.',
    j2Title: 'Step 2: First Tuition Payment (Level A1)',
    j2Tag: 'Awaiting payment',
    j2Desc:
      'Payment by bank card or bank wire. Choose between full payment or 3 monthly installments. Once received, your official certificate is issued within 48h.',
    j3Title: 'Step 3: Start of Classes & Attendance Tracking',
    j3Tag: 'After payment',
    j3Desc:
      'Added to teacher class rosters. Strict attendance policy: maximum 4 hours of unexcused absence allowed.',
    j4Title: 'Step 4: Class Exams & Level A1 Validation',
    j4Tag: 'Next step',
    j4Desc:
      'Regular assessments. Minimum passing grade set by the administration (14/20 required) to advance to the next level.',
    j5Title: 'Step 5: Re-enrollment & Level A2 Selection',
    j5Tag: 'Upcoming',
    j5Desc:
      'Continue your studies in-person in Brazil, or remotely online if you prefer.',
    j6Title: 'Step 6: Final Settlement & Visa Process',
    j6Tag: 'Final step',
    j6Desc:
      'Issuance of all consulate documents for the VITEM IV Visa. Contractual 85% refund guarantee in case of visa denial.',
    payTabTitle: 'Payment Plan & Installment Schedule',
    payModeLabel: 'Choose your payment option:',
    payModeFullTitle: 'Pay in Full (Single lump-sum payment)',
    payModeFullSub: 'Full level tuition in one payment • Immediate certificate issuance',
    payModeSplitTitle: 'Pay in Installments (3 monthly payments)',
    payModeSplitSub: '1st installment now, followed by 2 monthly payments',
    fullCardTitle: 'Full Tuition Payment (100% of Level)',
    fullCardBadge: 'Single payment',
    fullCardDue: 'Complete level validation with no monthly due dates',
    fullCardDesc:
      'By paying the full tuition at once, your enrollment on class rosters is permanently secured with no monthly suspension risk, and your official certificate is issued within 48h.',
    stripeFullBtn: 'Pay Full Amount by Bank Card',
    payWarning:
      'Automatic suspension rule: In accordance with school regulations, if the next monthly installment is not paid by the due date, the student is temporarily removed from teacher rosters until settled.',
    inst1Title: 'Installment 1 (Month 1)',
    inst1Badge: 'Due now',
    inst1Due: 'Due: Immediately (Upon validation)',
    inst1Desc: 'Triggers the issuance of your official enrollment certificate within 48h.',
    stripeBtn: 'Pay by Bank Card',
    stripeLoading: 'Secure redirect in progress...',
    inst2Title: 'Installment 2 (Month 2)',
    inst2Due: 'Due: +30 days after start',
    inst2Desc: 'Maintains active enrollment on teacher class rosters.',
    inst3Title: 'Installment 3 (Month 3)',
    inst3Due: 'Due: +60 days after start',
    inst3Desc: 'Final balance for Level A1 tuition.',
    wireTitle: 'Bank Wire Transfer Option',
    wireDesc:
      'If you make a bank wire transfer to the official school account (IBAN sent by email), please submit your transfer reference for manual confirmation by the administrator.',
    coursesTabTitle: 'Academic Tracking, Attendance & Exams',
    attCaption: 'Attendance Counter',
    attVal: '0h absence',
    attSub: 'Maximum limit allowed: 4h max',
    avgCaption: 'Overall Average',
    avgSub: 'Passing grade threshold: 14/20',
    campusCaption: 'Campus / City',
    coursesWarning:
      'Attendance failure rule: Exceeding the 4-hour absence limit automatically places the student in failure status in accordance with academic rules.',
    visaTabTitle: 'VITEM IV Consulate File & Issued Documents',
    visaInfo:
      'For your student visa application (VITEM IV) at the Brazilian Embassy, the school issues all required official certificates upon confirmation of your first payment.',
    reqTabTitle: 'My Requests to the Administration',
    reqInfo:
      'All specific requests (special Level A1 admission in Brazil, host city change, administrative inquiry) can be tracked here with the academic office.',
    reqItemTitle: 'Request #DEM-2026-0045: Initial file validation',
    reqItemSub: 'Created on 05/11/2026 • Academic office reply: File approved',
    reqItemTag: 'Processed & Approved',
    refundTabTitle: 'Contractual Refund Guarantee (85%)',
    refundInfo:
      'Founding school principle: In case of visa refusal by Brazilian consular authorities (supported by the official consulate refusal notice), the school refunds 85% of the total amount paid.',
    refPropRate: 'Contractual refund rate',
    refValRate: '85% of paid tuition fees',
    refPropReason: 'Eligible reason',
    refValReason: 'Official visa refusal issued by the Consulate of Brazil',
    refPropDoc: 'Required supporting document',
    refValDoc: 'Official VITEM IV visa refusal notification',
    refPropDelay: 'Processing time',
    refValDelay: 'Within 15 business days after verification',
  },
  pt: {
    badgePortal: 'Portal do Estudante',
    menuOverview: 'Meu Painel',
    menuProfile: 'Meus Dados',
    menuJourney: 'Meu Percurso (6 etapas)',
    menuPayments: 'Pagamentos & Parcelas',
    menuCourses: 'Aulas & Frequência',
    menuVisa: 'Visto & Documentos',
    menuRequests: 'Minhas Solicitações',
    menuRefund: 'Garantia & Reembolso',
    mobileProfile: 'Dados',
    mobileJourney: 'Percurso',
    mobilePayments: 'Pagamentos',
    mobileCourses: 'Aulas',
    mobileVisa: 'Visto',
    mobileRequests: 'Solicitações',
    mobileRefund: 'Garantia 85%',
    logout: 'Sair',
    topOverview: 'Portal do Estudante — Painel Geral',
    topProfile: 'Meus Dados de Matrícula',
    topJourney: 'Meu Percurso Estudantil (As 6 Etapas)',
    topPayments: 'Meus Pagamentos & Controle de Parcelas',
    topCourses: 'Minhas Aulas & Controle de Frequência',
    topVisa: 'Processo de Visto VITEM IV & Documentos Oficiais',
    topRequests: 'Minhas Solicitações à Secretaria',
    topRefund: 'Garantia Contratual de Reembolso (85%)',
    candidacyTag: 'Candidatura 2026-2027',
    publicSite: 'Site Público',
    defaultLevel: 'Nível A1 — Iniciante',
    modeRemote: 'Online (A partir do seu país)',
    modeBrazil: 'Presencial no Brasil (Visto VITEM IV)',
    rhythmEvening: 'Aulas noturnas',
    rhythmDay: 'Aulas diurnas',
    actionTitle: 'Próxima ação necessária: Pagamento da 1ª parcela (Nível A1)',
    actionDesc:
      'Seu processo de inscrição foi validado pela escola. Realize o pagamento da primeira parcela mensal (ou valor à vista) para emitir sua declaração oficial de matrícula.',
    actionBtn: 'Pagar 1ª parcela',
    cardProgramCaption: 'Formação & Cidade',
    hostCityPrefix: 'Cidade de destino:',
    cardStatusCaption: 'Status da matrícula',
    cardStatusTitle: 'Validado & Registrado',
    cardGuaranteeCaption: 'Garantia Contratual',
    cardGuaranteeTitle: '85% Reembolsado',
    cardGuaranteeSub: 'Proteção contratual em caso de recusa consular',
    journeyHeader: 'As 6 Etapas Oficiais do seu Percurso Estudantil',
    journeyStep2Active: 'Etapa 2 em andamento',
    step1Title: '1. Inscrição',
    step1Desc: 'Processo recebido & validado',
    step2Title: '2. Pagamento A1',
    step2Desc: 'À vista ou em 3x',
    step3Title: '3. Aulas & Frequência',
    step3Desc: 'Limite de 4h de faltas',
    step4Title: '4. Provas & Média',
    step4Desc: 'Aprovação A1 (14/20)',
    step5Title: '5. Escolha Nível A2',
    step5Desc: 'No Brasil ou online',
    step6Title: '6. Quitação & Visto',
    step6Desc: 'Consulado & Garantia 85%',
    academicFileTitle: 'Informações do Processo Acadêmico',
    propHolder: 'Estudante titular',
    propStudentId: 'Código do estudante',
    propEmail: 'Endereço de e-mail',
    propPhone: 'Telefone cadastrado',
    propLevel: 'Nível de formação',
    propMode: 'Modalidade de estudos',
    propHostCity: 'Cidade de destino no Brasil',
    propRhythm: 'Turno das aulas',
    propDiploma: 'Certificado nacional visado',
    valDiploma: 'Certificado Oficial CELPE-Bras (MEC)',
    docsTitle: 'Documentos Oficiais & Declarações',
    doc1Title: 'Declaração Provisória de Matrícula',
    doc1Sub: 'Emitida em até 48h úteis após o 1º pagamento',
    doc1Badge: 'Aguardando pagamento',
    doc2Title: 'Contrato & Garantia de 85% de Reembolso',
    doc2Sub: 'Cláusula legal de proteção de visto',
    doc3Title: 'Ficha Oficial de Candidatura',
    doc4Title: 'Guia de Instalação & Visto no Brasil',
    doc4Sub: 'Trâmites VITEM IV, moradia & CPF',
    download: 'Baixar',
    consult: 'Consultar',
    profileTitle: 'Meus Dados Pessoais e Projeto de Futuro',
    profileRule:
      'Regra da escola: Os dados pessoais e de candidatura ficam protegidos em modo somente leitura após o registro para garantir conformidade com seu passaporte e processo de visto. Para solicitar alterações, abra um chamado na aba Minhas Solicitações.',
    propFirstName: 'Nome',
    propLastName: 'Sobrenome',
    propCountryIso: 'País de origem (Código ISO)',
    propFutureProject: 'Projeto de futuro declarado',
    valFutureProject: 'Ensino superior e mobilidade universitária no Brasil',
    propRegDate: 'Data de registro',
    journeyTabTitle: 'Percurso Pedagógico & Administrativo em 6 Etapas',
    journeyTabLead: 'Este percurso segue integralmente o regulamento da escola. Cada etapa valida a passagem para a seguinte.',
    j1Title: 'Etapa 1: Inscrição Inicial',
    j1Tag: 'Validada',
    j1Desc: 'Criação da conta, projeto de futuro informado, escolha da modalidade e cidade de destino.',
    j2Title: 'Etapa 2: Primeiro Pagamento (Nível A1)',
    j2Tag: 'Em aberto',
    j2Desc:
      'Pagamento por cartão bancário ou transferência bancária. Opção à vista ou em 3 parcelas mensais. Após confirmação, a declaração oficial é gerada em até 48h.',
    j3Title: 'Etapa 3: Início das Aulas & Controle de Frequência',
    j3Tag: 'Após pagamento',
    j3Desc:
      'Inclusão na lista de chamada dos professores. Regra rigorosa de presença: limite máximo de 4 horas de faltas.',
    j4Title: 'Etapa 4: Avaliações & Validação do Nível A1',
    j4Tag: 'Próxima etapa',
    j4Desc:
      'Provas regulares. Média mínima de aprovação exigida pela coordenação (14/20) para avançar ao próximo nível.',
    j5Title: 'Etapa 5: Rematrícula e Escolha do Nível A2',
    j5Tag: 'Futuro',
    j5Desc:
      'Continuidade do curso presencialmente no Brasil ou online à distância.',
    j6Title: 'Etapa 6: Quitação Final & Processo de Visto',
    j6Tag: 'Etapa final',
    j6Desc:
      'Emissão de toda a documentação consular para o Visto VITEM IV. Garantia contratual de reembolso de 85% em caso de recusa consular.',
    payTabTitle: 'Plano de Pagamento & Controle de Parcelas',
    payModeLabel: 'Escolha sua forma de pagamento:',
    payModeFullTitle: 'Pagar o valor total (À vista — parcela única)',
    payModeFullSub: 'Quitação integral do nível de uma só vez • Declaração imediata',
    payModeSplitTitle: 'Pagar parcelado (Em 3 parcelas mensais)',
    payModeSplitSub: '1ª parcela agora e 2 mensalidades nos meses seguintes',
    fullCardTitle: 'Pagamento Integral (100% do Curso)',
    fullCardBadge: 'Parcela única',
    fullCardDue: 'Validação completa do nível sem mensalidades futuras',
    fullCardDesc:
      'Ao quitar o valor total de uma só vez, sua matrícula fica garantida durante todo o nível sem risco de suspensão mensal e sua declaração oficial é emitida em até 48h.',
    stripeFullBtn: 'Pagar Valor Total com Cartão Bancário',
    payWarning:
      'Regra de suspensão automática: Conforme o regulamento escolar, caso a parcela mensal seguinte não seja quitada até o vencimento, o nome do estudante é temporariamente retirado da lista de presença até a regularização.',
    inst1Title: 'Parcela 1 (Mês 1)',
    inst1Badge: 'A pagar',
    inst1Due: 'Vencimento: Imediato (Validação)',
    inst1Desc: 'Libera a emissão em até 48h da sua declaração oficial de matrícula.',
    stripeBtn: 'Pagar com Cartão Bancário',
    stripeLoading: 'Redirecionando com segurança...',
    inst2Title: 'Parcela 2 (Mês 2)',
    inst2Due: 'Vencimento: +30 dias após início',
    inst2Desc: 'Manutenção da matrícula ativa na lista dos professores.',
    inst3Title: 'Parcela 3 (Mês 3)',
    inst3Due: 'Vencimento: +60 dias após início',
    inst3Desc: 'Saldo final da formação Nível A1.',
    wireTitle: 'Opção de Pagamento por Transferência Bancária',
    wireDesc:
      'Caso realize transferência bancária para a conta oficial da escola (IBAN enviado por e-mail), informe o comprovante para confirmação manual pela administração.',
    coursesTabTitle: 'Acompanhamento Pedagógico, Frequência & Avaliações',
    attCaption: 'Contador de Frequência',
    attVal: '0h de falta',
    attSub: 'Limite máximo permitido: 4h',
    avgCaption: 'Média Geral',
    avgSub: 'Média mínima de aprovação: 14/20',
    campusCaption: 'Campus / Cidade',
    coursesWarning:
      'Regra de reprovação por faltas: O estudante é informado desde o início que ultrapassar o limite de 4 horas de faltas implica reprovação automática por frequência.',
    visaTabTitle: 'Processo Consular Visto VITEM IV & Documentos Emitidos',
    visaInfo:
      'Para sua solicitação de Visto de Estudante (VITEM IV) junto à Embaixada do Brasil, a escola emite todas as declarações oficiais necessárias após a confirmação do primeiro pagamento.',
    reqTabTitle: 'Minhas Solicitações à Administração',
    reqInfo:
      'Todas as solicitações específicas (pedido de admissão presencial no nível A1 no Brasil, mudança de cidade, atendimento administrativo) são acompanhadas diretamente aqui.',
    reqItemTitle: 'Solicitação Nº DEM-2026-0045: Validação inicial de matrícula',
    reqItemSub: 'Criada em 05/11/2026 • Resposta da secretaria: Processo aprovado',
    reqItemTag: 'Concluído & Aprovado',
    refundTabTitle: 'Garantia Contratual de Reembolso (85%)',
    refundInfo:
      'Princípio fundador da escola: Em caso de recusa de visto pelas autoridades consulares brasileiras (comprovada pelo documento oficial do Consulado), a escola reembolsa 85% do valor total pago.',
    refPropRate: 'Taxa contratual de reembolso',
    refValRate: '85% do valor pago',
    refPropReason: 'Motivo elegível',
    refValReason: 'Recusa oficial de visto emitida pelo Consulado do Brasil',
    refPropDoc: 'Documento comprobatório exigido',
    refValDoc: 'Notificação oficial de recusa do visto VITEM IV',
    refPropDelay: 'Prazo de processamento',
    refValDelay: 'Em até 15 dias úteis após análise da administração',
  },
};

export const StudentPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang, setLang } = useLanguage();
  const toast = useToast();
  const siteSettings = useSiteSettings();
  const pt = portalI18n[lang];

  const [user, setUser] = useState<StudentUser | null>(null);
  const [adminOfferPrice, setAdminOfferPrice] = useState<{ total: number; currency: string } | null>(null);
  const [activeTab, setActiveTabState] = useState<TabKey>(() => {
    const validTabs: TabKey[] = ['overview', 'profile', 'journey', 'payments', 'courses', 'visa', 'events', 'requests', 'refund'];
    if (typeof window !== 'undefined') {
      const urlTab = new URLSearchParams(window.location.search).get('tab') as TabKey | null;
      if (urlTab && validTabs.includes(urlTab)) return urlTab;
      const savedTab = sessionStorage.getItem('student_portal_active_tab') as TabKey | null;
      if (savedTab && validTabs.includes(savedTab)) return savedTab;
    }
    return 'overview';
  });

  const setActiveTab = (tab: TabKey) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('student_portal_active_tab', tab);
      const url = new URL(window.location.href);
      if (tab === 'overview') {
        url.searchParams.delete('tab');
      } else {
        url.searchParams.set('tab', tab);
      }
      window.history.replaceState({}, document.title, `${url.pathname}${url.search}`);
    }
  };

  const [paymentPlanChoice, setPaymentPlanChoice] = useState<'full' | 'installments'>('installments');
  const [isProcessingStripe, setIsProcessingStripe] = useState(false);
  const [verifyingMmRef, setVerifyingMmRef] = useState<string | null>(null);
  const [universityCourses, setUniversityCourses] = useState<Array<{
    id: number;
    title: string;
    cover_image_url?: string | null;
    description: string;
    region: string;
    study_mode?: string;
    duration_label: string;
    start_date?: string | null;
    max_seats?: number | null;
    remaining_seats?: number | null;
    price: number;
    currency: string;
    level_code?: string | null;
    university_sigle: string;
    university_name: string;
  }>>([]);
  const [suggestedCourses, setSuggestedCourses] = useState<Array<{
    id: number;
    title: string;
    cover_image_url?: string | null;
    description: string;
    region: string;
    study_mode?: string;
    duration_label: string;
    start_date?: string | null;
    max_seats?: number | null;
    remaining_seats?: number | null;
    price: number;
    currency: string;
    level_code?: string | null;
    university_sigle: string;
    university_name: string;
  }>>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);
  const [selectingCourseId, setSelectingCourseId] = useState<number | null>(null);
  const [validatedCourseId, setValidatedCourseId] = useState<number | null>(null);
  const [proofModalCourse, setProofModalCourse] = useState<{
    id: number;
    title: string;
    university_name: string;
    level_code?: string | null;
    requiredPrevLevel: string;
    confirmSwitch?: boolean;
  } | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [switchModalCourse, setSwitchModalCourse] = useState<{
    id: number;
    title: string;
    university_name: string;
    level_code?: string | null;
  } | null>(null);
  const [filterUni, setFilterUni] = useState('');
  const [filterRegion, setFilterRegion] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [notifications, setNotifications] = useState<Array<{
    id: number;
    type: string;
    title: string;
    body: string;
    action_tab: string;
    icon: string;
    tone: string;
    is_read: boolean;
    created_at?: string | null;
  }>>([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Événements & Invitations
  const [portalEvents, setPortalEvents] = useState<Array<{
    id: number;
    title: string;
    description: string;
    event_type: 'online' | 'in_person';
    starts_at?: string | null;
    location?: string | null;
    meeting_url?: string | null;
    cover_image_url?: string | null;
    requires_invitation: boolean;
    invitation_price?: number | null;
    currency?: string;
    allow_exchange: boolean;
    participation?: {
      id: number;
      status: string;
      user_note?: string | null;
      payment_link?: string | null;
      payment_reference?: string | null;
      can_pay_by_card?: boolean;
      paid_at?: string | null;
      invitation_document_url?: string | null;
      invitation_sent_at?: string | null;
      admin_note?: string | null;
      can_chat: boolean;
      messages: Array<{
        id: number;
        sender_role: 'student' | 'admin';
        message: string;
        created_at?: string | null;
      }>;
    } | null;
  }>>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [requestingEventId, setRequestingEventId] = useState<number | null>(null);
  const [activeEventDetailId, setActiveEventDetailId] = useState<number | null>(null);
  const [eventMessageDrafts, setEventMessageDrafts] = useState<Record<number, string>>({});
  const [sendingMsgParticipationId, setSendingMsgParticipationId] = useState<number | null>(null);
  const [verifyingEventPayId, setVerifyingEventPayId] = useState<number | null>(null);
  const [payingEventCardId, setPayingEventCardId] = useState<number | null>(null);
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [eventModalTab, setEventModalTab] = useState<'details' | 'chat'>('details');
  const [isMsgMenuOpen, setIsMsgMenuOpen] = useState(false);
  const [seenEventMsgMap, setSeenEventMsgMap] = useState<Record<number, number>>(() => {
    try {
      const raw = localStorage.getItem('portal_seen_event_msgs');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const notifDropdownRef = useRef<HTMLDivElement | null>(null);
  const msgDropdownRef = useRef<HTMLDivElement | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const markEventMessagesSeen = (eventId: number, messages?: Array<{ id: number; sender_role: string }>) => {
    if (!messages || messages.length === 0) return;
    const maxId = messages.reduce((acc, m) => Math.max(acc, m.id), 0);
    if (!maxId) return;
    setSeenEventMsgMap((prev) => {
      if ((prev[eventId] || 0) >= maxId) return prev;
      const next = { ...prev, [eventId]: maxId };
      try {
        localStorage.setItem('portal_seen_event_msgs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const openEventChat = (eventId: number) => {
    const found = portalEvents.find((e) => e.id === eventId);
    if (found?.participation?.messages) {
      markEventMessagesSeen(eventId, found.participation.messages);
    }
    setIsMsgMenuOpen(false);
    setActiveTab('events');
    setActiveEventDetailId(eventId);
    setEventModalTab('chat');
  };

  // Fils de discussion actifs pour l'icône Messages de la navbar
  const eventThreads = portalEvents
    .filter((ev) => Boolean(ev.participation?.can_chat))
    .map((ev) => {
      const msgs = ev.participation?.messages || [];
      const seenId = seenEventMsgMap[ev.id] || 0;
      const unreadCount = msgs.filter((m) => m.sender_role !== 'student' && m.id > seenId).length;
      const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
      return {
        eventId: ev.id,
        title: ev.title,
        unreadCount,
        totalCount: msgs.length,
        lastMsg,
      };
    })
    .sort((a, b) => (b.lastMsg?.id || 0) - (a.lastMsg?.id || 0));

  const totalUnreadEventMsgs = eventThreads.reduce((sum, t) => sum + t.unreadCount, 0);

  // Auto-scroll en bas de la conversation quand on ouvre l'onglet Échange ou reçoit un message
  useEffect(() => {
    if (activeEventDetailId && eventModalTab === 'chat') {
      const ev = portalEvents.find((e) => e.id === activeEventDetailId);
      if (ev?.participation?.messages) {
        markEventMessagesSeen(ev.id, ev.participation.messages);
      }
      window.setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [activeEventDetailId, eventModalTab, portalEvents]);

  // Fermer le menu notifications ou messages au clic en dehors ou avec Échap
  useEffect(() => {
    if (!isNotifOpen && !isMsgMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (isNotifOpen && notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (isMsgMenuOpen && msgDropdownRef.current && !msgDropdownRef.current.contains(event.target as Node)) {
        setIsMsgMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsNotifOpen(false);
        setIsMsgMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isNotifOpen, isMsgMenuOpen]);

  // Vérification automatique du retour de paiement par carte pour un événement
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const evPayStatus = params.get('event_payment');
    const partId = params.get('participation_id');
    const sessId = params.get('session_id');
    const token = localStorage.getItem('student_token');

    if (evPayStatus === 'success' && partId && sessId && token) {
      fetch(API_ENDPOINTS.eventVerifyCardCheckout(Number(partId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ session_id: sessId }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((payload) => {
          if (payload?.data?.paid) {
            toast.success(payload?.message || 'Paiement confirmé !');
            loadPortalEvents();
            loadNotifications();
          }
        })
        .catch(() => {})
        .finally(() => {
          const clean = new URL(window.location.href);
          clean.searchParams.delete('event_payment');
          clean.searchParams.delete('participation_id');
          clean.searchParams.delete('session_id');
          clean.searchParams.set('tab', 'events');
          window.history.replaceState({}, '', clean.toString());
        });
    } else if (evPayStatus === 'cancelled') {
      toast.info('Paiement annulé.');
      const clean = new URL(window.location.href);
      clean.searchParams.delete('event_payment');
      window.history.replaceState({}, '', clean.toString());
    }
  }, []);

  const handleEventCardPay = async (participationId: number) => {
    const token = localStorage.getItem('student_token');
    if (!token) return;
    setPayingEventCardId(participationId);
    try {
      const res = await fetch(API_ENDPOINTS.eventCardCheckout(participationId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
      const payload = await res.json();
      if (res.ok && payload?.data?.checkout_url) {
        window.location.href = payload.data.checkout_url;
      } else {
        toast.error(payload?.message || 'Impossible d’initialiser le paiement par carte.');
      }
    } catch {
      toast.error('Impossible de contacter le serveur de paiement.');
    } finally {
      setPayingEventCardId(null);
    }
  };

  const loadPortalEvents = () => {
    const token = localStorage.getItem('student_token');
    if (!token) return;
    setIsLoadingEvents(true);
    fetch(`${API_ENDPOINTS.myEvents}?lang=${lang}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (Array.isArray(payload?.data)) {
          setPortalEvents(payload.data);
        }
      })
      .catch(() => { })
      .finally(() => setIsLoadingEvents(false));
  };

  useEffect(() => {
    loadPortalEvents();
    const params = new URLSearchParams(window.location.search);
    const evPayId = params.get('event_pay_id');
    const token = localStorage.getItem('student_token');
    if (evPayId && token) {
      fetch(API_ENDPOINTS.eventVerifyPayment(Number(evPayId)), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
        .then((r) => r.json())
        .then((p) => {
          if (p?.data?.gateway_status === 'paid') {
            toast.success(p?.message || 'Paiement confirmé !');
          }
          loadPortalEvents();
          loadNotifications();
          window.history.replaceState({}, document.title, `${window.location.pathname}?tab=events`);
        })
        .catch(() => { });
    }
  }, [lang]);

  const handleRequestEvent = async (eventId: number) => {
    const token = localStorage.getItem('student_token');
    if (!token) return;
    setRequestingEventId(eventId);
    try {
      const res = await fetch(`${API_ENDPOINTS.eventParticipate(eventId)}?lang=${lang}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
      const payload = await res.json();
      if (res.ok && payload?.data) {
        setPortalEvents((prev) => prev.map((ev) => (ev.id === eventId ? payload.data : ev)));
        setActiveEventDetailId(eventId);
        toast.success(payload?.message || 'Demande envoyée !');
        loadNotifications();
      } else {
        toast.error(payload?.message || 'Erreur lors de la demande.');
      }
    } catch {
      toast.error('Impossible de contacter le serveur.');
    } finally {
      setRequestingEventId(null);
    }
  };

  const handleSendEventMsg = async (participationId: number, eventId: number) => {
    const text = (eventMessageDrafts[participationId] || '').trim();
    const token = localStorage.getItem('student_token');
    if (!text || !token) return;

    setSendingMsgParticipationId(participationId);
    try {
      const res = await fetch(API_ENDPOINTS.eventMessages(participationId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: text }),
      });
      const payload = await res.json();
      if (res.ok && payload?.data) {
        setEventMessageDrafts((prev) => ({ ...prev, [participationId]: '' }));
        setPortalEvents((prev) =>
          prev.map((ev) =>
            ev.id === eventId && ev.participation
              ? {
                ...ev,
                participation: {
                  ...ev.participation,
                  messages: [...ev.participation.messages, payload.data],
                },
              }
              : ev
          )
        );
      } else {
        toast.error(payload?.message || 'Impossible d’envoyer le message.');
      }
    } catch {
      toast.error('Impossible de contacter le serveur.');
    } finally {
      setSendingMsgParticipationId(null);
    }
  };

  const handleVerifyEventPay = async (participationId: number) => {
    const token = localStorage.getItem('student_token');
    if (!token) return;
    setVerifyingEventPayId(participationId);
    try {
      const res = await fetch(API_ENDPOINTS.eventVerifyPayment(participationId), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      const payload = await res.json();
      if (payload?.data?.gateway_status === 'paid') {
        toast.success(payload?.message || 'Paiement confirmé !');
      } else if (payload?.data?.gateway_status === 'rejected') {
        toast.error(payload?.data?.rejection_reason || 'Paiement non validé.');
      } else {
        toast.info(payload?.message || 'Paiement en attente de validation.');
      }
      loadPortalEvents();
      loadNotifications();
    } catch {
      toast.error('Impossible de vérifier le paiement.');
    } finally {
      setVerifyingEventPayId(null);
    }
  };

  const loadNotifications = () => {
    const token = localStorage.getItem('student_token');
    if (!token) return;
    fetch(`${API_ENDPOINTS.notifications}?lang=${lang}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.data) {
          setNotifications(Array.isArray(payload.data.notifications) ? payload.data.notifications : []);
          setUnreadNotifCount(Number(payload.data.unread_count || 0));
        }
      })
      .catch(() => { });
  };

  useEffect(() => {
    loadNotifications();
    const onFocus = () => loadNotifications();
    window.addEventListener('focus', onFocus);
    const pollId = window.setInterval(loadNotifications, 60000);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(pollId);
    };
  }, [lang]);

  const handleOpenNotification = (notif: { id: number; action_tab: string; is_read: boolean }) => {
    const token = localStorage.getItem('student_token');
    if (!notif.is_read && token) {
      fetch(API_ENDPOINTS.notificationMarkRead(notif.id), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((payload) => {
          setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n)));
          if (payload?.data?.unread_count !== undefined) {
            setUnreadNotifCount(Number(payload.data.unread_count));
          } else {
            setUnreadNotifCount((c) => Math.max(0, c - 1));
          }
        })
        .catch(() => { });
    }
    setIsNotifOpen(false);
    const allowedTabs: TabKey[] = ['overview', 'profile', 'journey', 'payments', 'courses', 'visa', 'events', 'requests', 'refund'];
    if (allowedTabs.includes(notif.action_tab as TabKey)) {
      setActiveTab(notif.action_tab as TabKey);
    }
  };

  const handleMarkAllRead = () => {
    const token = localStorage.getItem('student_token');
    if (!token) return;
    fetch(API_ENDPOINTS.notificationsReadAll, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
      .then(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
        setUnreadNotifCount(0);
      })
      .catch(() => { });
  };
  const [altPaymentModal, setAltPaymentModal] = useState<{
    loading: boolean;
    error?: string | null;
    code: string;
    checkoutUrl: string;
    amount: number;
    amountXof: number;
    description: string;
    currency: string;
  } | null>(null);

  const openAltPaymentModal = async (
    amount: number,
    description: string,
    currency = 'EUR',
    purpose: 'service_fee' | 'level_fee' | 'combined_initial' = 'level_fee',
    serviceFeeAmount = 0
  ) => {
    const token = localStorage.getItem('student_token');
    if (!token) {
      toast.error('Veuillez vous reconnecter pour initialiser un paiement.');
      return;
    }

    setAltPaymentModal({
      loading: true,
      error: null,
      code: '',
      checkoutUrl: '',
      amount,
      amountXof: 0,
      description,
      currency,
    });

    try {
      const res = await fetch(API_ENDPOINTS.mobileMoneyCreate, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          enrollment_id: latestEnrollment?.id || undefined,
          amount,
          service_fee_amount: serviceFeeAmount > 0 ? serviceFeeAmount : 0,
          currency,
          description,
          purpose,
          frontend_origin: window.location.origin,
        }),
      });
      const payload = await res.json();

      if (res.ok && payload?.data?.reference && payload?.data?.checkout_url) {
        const ref = String(payload.data.reference);
        localStorage.setItem('pending_mm_reference', ref);
        setAltPaymentModal({
          loading: false,
          error: null,
          code: ref,
          checkoutUrl: String(payload.data.checkout_url),
          amount,
          amountXof: Number(payload.data.amount_xof || 0),
          description,
          currency,
        });
      } else {
        setAltPaymentModal((prev) =>
          prev
            ? {
              ...prev,
              loading: false,
              error:
                payload?.message ||
                'Impossible de générer la référence de paiement sur la passerelle.',
            }
            : null
        );
      }
    } catch {
      setAltPaymentModal((prev) =>
        prev
          ? {
            ...prev,
            loading: false,
            error: 'Impossible de joindre le serveur de paiement.',
          }
          : null
      );
    }
  };

  const handleVerifyMobileMoney = async (reference: string) => {
    const token = localStorage.getItem('student_token');
    if (!token || !reference) return;

    setVerifyingMmRef(reference);
    try {
      const res = await fetch(API_ENDPOINTS.mobileMoneyVerify, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reference }),
      });
      const payload = await res.json();
      const gwStatus = payload?.data?.gateway_status;

      if (gwStatus === 'paid') {
        localStorage.removeItem('pending_mm_reference');
        toast.success(
          lang === 'en'
            ? `Payment ${reference} confirmed! Your schedule and certificate have been updated.`
            : lang === 'pt'
              ? `Pagamento ${reference} confirmado! Seu cronograma e declaração foram atualizados.`
              : `Paiement ${reference} validé avec succès ! Votre échéancier et votre attestation ont été mis à jour.`,
          6000
        );
      } else if (gwStatus === 'under_review') {
        toast.info(
          lang === 'en'
            ? `Payment ${reference} is under operator review.`
            : lang === 'pt'
              ? `Pagamento ${reference} em verificação pelo operador.`
              : `Paiement ${reference} : vérification en cours par l’opérateur.`
        );
      } else if (gwStatus === 'rejected') {
        const reason = payload?.data?.rejection_reason ? ` (${payload.data.rejection_reason})` : '';
        toast.error(
          lang === 'en'
            ? `Payment ${reference} was not validated${reason}.`
            : lang === 'pt'
              ? `Pagamento ${reference} não validado${reason}.`
              : `Paiement ${reference} non validé${reason}.`,
          7000
        );
      } else {
        toast.info(payload?.message || `Statut de ${reference} : en attente.`);
      }

      // Recharger le profil étudiant pour refléter le dernier statut
      const meRes = await fetch(`${API_ENDPOINTS.me}?lang=${lang}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (meRes.ok) {
        const mePayload = await meRes.json();
        if (mePayload?.data) {
          setUser(mePayload.data);
          localStorage.setItem('student_user', JSON.stringify(mePayload.data));
        }
      }
    } catch {
      toast.error('Impossible de vérifier le statut du paiement.');
    } finally {
      setVerifyingMmRef(null);
    }
  };

  const altMethodLabel =
    lang === 'en'
      ? 'Pay by another method'
      : lang === 'pt'
        ? 'Pagar por outro meio'
        : 'Payer par autre moyen';

  // Mode édition des informations personnelles
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editBirthDate, setEditBirthDate] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCountryCode, setEditCountryCode] = useState('');
  const [editStudyPurpose, setEditStudyPurpose] = useState('social');
  const [editRhythm, setEditRhythm] = useState<'day' | 'evening'>('day');

  const startEditProfile = () => {
    setEditFirstName(user?.profile?.first_name || '');
    setEditLastName(user?.profile?.last_name || '');
    setEditBirthDate(user?.profile?.birth_date ? String(user.profile.birth_date).slice(0, 10) : '');
    setEditPhone(user?.profile?.phone || '');
    setEditCountryCode(user?.profile?.country_code || '');
    setEditStudyPurpose((latestEnrollment as any)?.study_purpose || 'social');
    setEditRhythm(latestEnrollment?.rhythm === 'evening' ? 'evening' : 'day');
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('student_token');
    if (!token) return;

    setIsSavingProfile(true);
    try {
      const res = await fetch(API_ENDPOINTS.updateProfile, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          first_name: editFirstName.trim(),
          last_name: editLastName.trim(),
          birth_date: editBirthDate || null,
          phone: editPhone.trim(),
          country_code: editCountryCode.trim(),
          study_purpose: editStudyPurpose,
          rhythm: editRhythm,
        }),
      });
      const payload = await res.json();
      if (res.ok && payload?.data) {
        setUser(payload.data);
        localStorage.setItem('student_user', JSON.stringify(payload.data));
        loadNotifications();
        setIsEditingProfile(false);
        toast.success(
          lang === 'en'
            ? 'Your profile has been updated successfully.'
            : lang === 'pt'
              ? 'Suas informações foram atualizadas com sucesso.'
              : 'Vos informations ont été mises à jour avec succès.'
        );
      } else {
        toast.error(payload?.message || 'Erreur lors de la mise à jour de vos informations.');
      }
    } catch {
      toast.error('Impossible de contacter le serveur.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // État pour l'onglet "Mes Demandes" (envoi avec pièce jointe + retours admin)
  const [studentRequests, setStudentRequests] = useState<StudentRequestItem[]>([]);
  const [reqType, setReqType] = useState<'a1_brazil' | 'city_change' | 'offer_access' | 'other'>('other');
  const [reqSubject, setReqSubject] = useState('');
  const [reqMessage, setReqMessage] = useState('');
  const [reqFile, setReqFile] = useState<File | null>(null);
  const [isSendingReq, setIsSendingReq] = useState(false);

  const fetchStudentRequests = () => {
    const token = localStorage.getItem('student_token');
    if (!token) return;
    fetch(API_ENDPOINTS.studentRequests, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (Array.isArray(payload?.data)) {
          setStudentRequests(payload.data);
        }
      })
      .catch(() => { });
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('student_token');
    if (!token || !reqSubject.trim() || !reqMessage.trim()) return;

    setIsSendingReq(true);
    try {
      const fd = new FormData();
      fd.append('type', reqType);
      fd.append('subject', reqSubject.trim());
      fd.append('message', reqMessage.trim());
      if (reqFile) {
        fd.append('attachment', reqFile);
      }

      const res = await fetch(API_ENDPOINTS.studentRequests, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        body: fd,
      });

      const payload = await res.json();
      if (res.ok && payload?.data) {
        setStudentRequests((prev) => [payload.data, ...prev]);
        setReqSubject('');
        setReqMessage('');
        setReqFile(null);
        toast.success(
          lang === 'en'
            ? 'Your request has been sent to the administration.'
            : lang === 'pt'
              ? 'Sua solicitação foi enviada à administração.'
              : 'Votre demande a bien été transmise à l’administration.'
        );
      } else {
        toast.error(payload?.message || 'Erreur lors de l’envoi de votre demande.');
      }
    } catch {
      toast.error('Impossible de contacter le serveur.');
    } finally {
      setIsSendingReq(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('student_token');
    const storedUserJson = localStorage.getItem('student_user');

    if (!token && !storedUserJson) {
      navigate('/connexion');
      return;
    }

    if (storedUserJson) {
      try {
        setUser(JSON.parse(storedUserJson));
      } catch {
        // fallback
      }
    }

    const refreshStudentProfile = () => {
      if (!token) return;
      fetch(`${API_ENDPOINTS.me}?lang=${lang}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((payload) => {
          if (payload?.data) {
            setUser(payload.data);
            localStorage.setItem('student_user', JSON.stringify(payload.data));
          }
        })
        .catch(() => { });
    };

    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'success' && params.get('session_id') && token) {
      const sessionId = params.get('session_id')!;
      setActiveTab('payments');
      fetch(API_ENDPOINTS.stripeVerify, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ session_id: sessionId }),
      })
        .then((res) => res.json())
        .then((payload) => {
          const paidAmount = Number(payload?.data?.payment?.amount || 0);
          const paidCurr = payload?.data?.payment?.currency || 'EUR';
          const amountSuffix = paidAmount > 0 ? ` (${formatMoney(paidAmount, paidCurr)})` : '';
          toast.success(
            lang === 'en'
              ? `Payment${amountSuffix} confirmed successfully! Your payment schedule has been updated.`
              : lang === 'pt'
                ? `Pagamento${amountSuffix} confirmado com sucesso! Seu cronograma financeiro foi atualizado.`
                : `Paiement${amountSuffix} confirmé avec succès ! Votre échéancier a été mis à jour.`,
            6000
          );
          // Recharger immédiatement les données à jour depuis le serveur après validation du paiement
          refreshStudentProfile();
          // Nettoyer les paramètres de paiement tout en gardant l'onglet Paiements actif
          window.history.replaceState({}, document.title, `${window.location.pathname}?tab=payments`);
        })
        .catch(() => {
          toast.error('Impossible de vérifier le paiement auprès du serveur.');
          refreshStudentProfile();
        });
    } else if ((params.get('mm_return') === '1' || params.get('reference')) && token) {
      const mmRef = params.get('reference') || localStorage.getItem('pending_mm_reference') || '';
      setActiveTab('payments');
      if (mmRef) {
        fetch(API_ENDPOINTS.mobileMoneyVerify, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reference: mmRef }),
        })
          .then((res) => res.json())
          .then((payload) => {
            const gwStatus = payload?.data?.gateway_status;
            if (gwStatus === 'paid') {
              localStorage.removeItem('pending_mm_reference');
              toast.success(
                lang === 'en'
                  ? `Payment ${mmRef} confirmed successfully!`
                  : lang === 'pt'
                    ? `Pagamento ${mmRef} confirmado com sucesso!`
                    : `Paiement ${mmRef} validé avec succès ! Votre dossier a été mis à jour.`,
                6000
              );
            } else if (gwStatus === 'under_review') {
              toast.info(
                lang === 'en'
                  ? `Payment ${mmRef} is currently under review.`
                  : lang === 'pt'
                    ? `Pagamento ${mmRef} está em verificação.`
                    : `Paiement ${mmRef} : vérification en cours par l’opérateur.`
              );
            } else if (gwStatus === 'rejected') {
              const reason = payload?.data?.rejection_reason ? ` — ${payload.data.rejection_reason}` : '';
              toast.error(
                lang === 'en'
                  ? `Payment ${mmRef} was rejected${reason}`
                  : lang === 'pt'
                    ? `Pagamento ${mmRef} rejeitado${reason}`
                    : `Paiement ${mmRef} non validé${reason}`,
                7000
              );
            }
            refreshStudentProfile();
            window.history.replaceState({}, document.title, `${window.location.pathname}?tab=payments`);
          })
          .catch(() => {
            refreshStudentProfile();
          });
      } else {
        refreshStudentProfile();
      }
    } else if (params.get('payment') === 'cancelled') {
      toast.error(
        lang === 'en'
          ? 'Card payment was cancelled.'
          : lang === 'pt'
            ? 'O pagamento com cartão foi cancelado.'
            : 'Le paiement par carte a été annulé.'
      );
      window.history.replaceState({}, document.title, window.location.pathname);
      refreshStudentProfile();
    } else if (params.get('payment') === 'simulation') {
      toast.success(
        lang === 'en'
          ? 'Payment confirmed! Your enrollment file is now active.'
          : lang === 'pt'
            ? 'Pagamento confirmado! Seu processo está ativo.'
            : 'Paiement validé avec succès ! Votre dossier est maintenant actif.',
        6000
      );
      refreshStudentProfile();
    } else {
      refreshStudentProfile();
    }

    fetchStudentRequests();

    // Récupérer en direct les tarifs définis par l'admin dans Filament (Tarifs & Scolarités)
    fetch(`${API_ENDPOINTS.academicLevels}?lang=${lang}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.data && Array.isArray(payload.data) && payload.data.length > 0) {
          const firstLevel = payload.data[0];
          const offers = firstLevel?.offers || [];
          const inPersonOffer = offers.find((o: any) => o.study_mode === 'in_person_brazil') || offers[0];
          if (inPersonOffer && Number(inPersonOffer.base_price) > 0) {
            setAdminOfferPrice({
              total: Number(inPersonOffer.base_price),
              currency: inPersonOffer.currency || 'EUR',
            });
          }
        }
      })
      .catch(() => { });
  }, [navigate, lang]);

  const handleLogout = () => {
    localStorage.removeItem('student_token');
    localStorage.removeItem('student_user');
    sessionStorage.removeItem('student_portal_active_tab');
    navigate('/', { replace: true });
  };

  const handleStripePayment = async (
    amount: number,
    description: string,
    currency = 'EUR',
    purpose: 'service_fee' | 'level_fee' | 'combined_initial' = 'level_fee',
    serviceFeeAmount = 0
  ) => {
    setIsProcessingStripe(true);
    const token = localStorage.getItem('student_token');
    try {
      const res = await fetch(API_ENDPOINTS.stripeCheckout, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          enrollment_id: latestEnrollment?.id || 85,
          amount: amount,
          service_fee_amount: serviceFeeAmount > 0 ? serviceFeeAmount : 0,
          currency: currency,
          description: description,
          purpose: purpose,
        }),
      });

      const data = await res.json();
      if (data?.data?.checkout_url) {
        window.location.href = data.data.checkout_url;
      } else {
        toast.error(data?.message || 'Erreur lors de l’initialisation du paiement par carte.');
      }
    } catch {
      toast.error('Impossible de contacter le serveur de paiement sécurisé.');
    } finally {
      setIsProcessingStripe(false);
    }
  };

  const firstName = user?.profile?.first_name || 'Komi';
  const lastName = user?.profile?.last_name || 'Lakimi';
  const fullName = `${firstName} ${lastName}`.trim();
  const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
  const candidateNumber = `BE-2026-${String(user?.id || 45).padStart(4, '0')}`;

  const latestEnrollment =
    user?.enrollments && user.enrollments.length > 0
      ? user.enrollments[user.enrollments.length - 1]
      : null;

  const selectedCourse = latestEnrollment?.selected_course || null;
  const hasSelectedCourse = Boolean(latestEnrollment?.has_selected_course || selectedCourse);
  const [reservationSecondsLeft, setReservationSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    const expiresAtStr = latestEnrollment?.course_reservation_expires_at;
    if (!expiresAtStr || !hasSelectedCourse) {
      setReservationSecondsLeft(null);
      return;
    }

    const computeRemaining = () => {
      const diffMs = new Date(expiresAtStr).getTime() - Date.now();
      return Math.max(0, Math.floor(diffMs / 1000));
    };

    setReservationSecondsLeft(computeRemaining());
    const interval = window.setInterval(() => {
      const left = computeRemaining();
      setReservationSecondsLeft(left);
      if (left <= 0) {
        window.clearInterval(interval);
        const token = localStorage.getItem('student_token');
        if (token) {
          fetch(`${API_ENDPOINTS.me}?lang=${lang}`, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((p) => {
              if (p?.data) {
                setUser(p.data);
                localStorage.setItem('student_user', JSON.stringify(p.data));
                toast.info(
                  lang === 'en'
                    ? 'Your 12-hour seat reservation expired without payment. Please select an available course again.'
                    : lang === 'pt'
                      ? 'Sua reserva de vaga de 12h expirou sem pagamento. Selecione novamente um curso disponível.'
                      : 'Votre délai de réservation de 12h a expiré sans paiement. Votre place a été libérée.'
                );
              }
            })
            .catch(() => { });
        }
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [latestEnrollment?.course_reservation_expires_at, hasSelectedCourse, lang]);

  const formatCountdown = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  };

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const uniParam = latestEnrollment?.target_university || '';
    const cityParam = latestEnrollment?.city_name || '';
    setIsLoadingCourses(true);
    fetch(
      `${API_ENDPOINTS.universityCourses}?university=${encodeURIComponent(uniParam)}&city=${encodeURIComponent(cityParam)}&lang=${lang}`,
      { headers: { Accept: 'application/json' } }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!cancelled && payload?.data) {
          setUniversityCourses(Array.isArray(payload.data.university_courses) ? payload.data.university_courses : []);
          setSuggestedCourses(Array.isArray(payload.data.suggested_courses) ? payload.data.suggested_courses : []);
        }
      })
      .catch(() => { })
      .finally(() => {
        if (!cancelled) setIsLoadingCourses(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, latestEnrollment?.target_university, latestEnrollment?.city_name, lang]);

  const getRequiredPreviousLevel = (levelCode?: string | null): string | null => {
    const code = (levelCode || '').trim().toUpperCase();
    const map: Record<string, string> = {
      A2: 'A1',
      B1: 'A2',
      B2: 'B1',
      C1: 'B2',
      CELPE: 'B1',
    };
    return map[code] || null;
  };

  const hasInternalLevelValidated = (requiredPrevLevel: string): boolean => {
    const ranks: Record<string, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, CELPE: 6 };
    const reqRank = ranks[requiredPrevLevel] || 1;
    const allEnrollments = user?.enrollments || [];
    return allEnrollments.some((enr) => {
      const code = (enr.level_code || '').trim().toUpperCase();
      const validated = Boolean(enr.certificate_code) || enr.status === 'completed';
      return validated && (ranks[code] || 0) >= reqRank;
    });
  };

  const proceedAfterSwitchCheck = (
    course: {
      id: number;
      title: string;
      university_name: string;
      level_code?: string | null;
    },
    confirmSwitch: boolean
  ) => {
    const reqPrev = getRequiredPreviousLevel(course.level_code);
    if (reqPrev && !hasInternalLevelValidated(reqPrev)) {
      setProofFile(null);
      setProofModalCourse({
        id: course.id,
        title: course.title,
        university_name: course.university_name,
        level_code: course.level_code,
        requiredPrevLevel: reqPrev,
        confirmSwitch,
      });
      return;
    }
    handleSelectCourse(course.id, null, confirmSwitch);
  };

  const handleRequestSelectCourse = (course: {
    id: number;
    title: string;
    university_name: string;
    level_code?: string | null;
  }) => {
    // Si l'étudiant a déjà un cours (payé ou non payé), lui demander s'il décide d'abandonner l'ancien
    if (selectedCourse && selectedCourse.id !== course.id) {
      setSwitchModalCourse(course);
      return;
    }
    proceedAfterSwitchCheck(course, false);
  };

  const handleSelectCourse = async (
    courseId: number,
    certificateFile?: File | null,
    confirmSwitch = false
  ) => {
    const token = localStorage.getItem('student_token');
    if (!token) {
      toast.error('Veuillez vous reconnecter pour sélectionner un cours.');
      return;
    }

    setSelectingCourseId(courseId);
    setValidatedCourseId(null);
    try {
      let fetchInit: RequestInit;
      if (certificateFile) {
        const formData = new FormData();
        formData.append('course_id', String(courseId));
        if (latestEnrollment?.id) {
          formData.append('enrollment_id', String(latestEnrollment.id));
        }
        if (confirmSwitch) {
          formData.append('confirm_switch', '1');
        }
        formData.append('previous_level_certificate', certificateFile);
        fetchInit = {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        };
      } else {
        fetchInit = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            course_id: courseId,
            enrollment_id: latestEnrollment?.id || undefined,
            confirm_switch: confirmSwitch,
          }),
        };
      }

      const res = await fetch(`${API_ENDPOINTS.selectCourse}?lang=${lang}`, fetchInit);
      const payload = await res.json();
      if (res.ok && payload?.data) {
        const updatedLatest = Array.isArray(payload.data.enrollments) && payload.data.enrollments.length > 0
          ? payload.data.enrollments[0]
          : null;
        const awaitsAdmin = updatedLatest?.previous_level_approval_status === 'pending';

        setUser(payload.data);
        localStorage.setItem('student_user', JSON.stringify(payload.data));
        loadNotifications();
        setSwitchModalCourse(null);
        setProofModalCourse(null);
        setProofFile(null);
        setSelectingCourseId(null);
        setValidatedCourseId(courseId);

        if (awaitsAdmin) {
          toast.success(
            lang === 'en'
              ? 'Proof submitted! The school will verify your document before you can proceed to payment.'
              : lang === 'pt'
                ? 'Comprovante enviado! A escola verificará seu documento antes de liberar o pagamento.'
                : 'Justificatif envoyé ! L’école va vérifier votre document avant de vous permettre de poursuivre vers le paiement.'
          );
          window.setTimeout(() => {
            setValidatedCourseId(null);
          }, 900);
        } else {
          toast.success(
            lang === 'en'
              ? 'Course validated! Redirecting to payment...'
              : lang === 'pt'
                ? 'Curso validado! Redirecionando para o pagamento...'
                : 'Cours validé ! Redirection vers le paiement...'
          );
          window.setTimeout(() => {
            setValidatedCourseId(null);
            setActiveTab('payments');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }, 700);
        }
      } else {
        setSelectingCourseId(null);
        toast.error(payload?.message || 'Impossible de sélectionner ce cours.');
      }
    } catch {
      setSelectingCourseId(null);
      toast.error('Impossible de contacter le serveur.');
    }
  };

  const formationTitle = selectedCourse?.title || latestEnrollment?.level_name || pt.defaultLevel;
  const studyModeLabel =
    latestEnrollment?.study_mode === 'remote_home_country'
      ? pt.modeRemote
      : latestEnrollment?.study_mode === 'visitor_visa_brazil'
        ? lang === 'en'
          ? 'In-Person in Brazil (Visitor Visa)'
          : lang === 'pt'
            ? 'Presencial no Brasil (Visto de Visitante)'
            : 'Présentiel au Brésil (Visa Visiteur)'
        : pt.modeBrazil;
  const cityName = latestEnrollment?.city_name || 'Brasília';
  const cityState = latestEnrollment?.city_state || 'DF';
  const rhythmLabel =
    latestEnrollment?.rhythm === 'evening'
      ? pt.rhythmEvening
      : pt.rhythmDay;

  // Calcul dynamique des montants à partir des tarifs fixés par l'admin dans Filament (Tarifs & Scolarités)
  const currencyCode = latestEnrollment?.currency || adminOfferPrice?.currency || 'EUR';
  const serviceFee =
    latestEnrollment?.service_fee !== undefined ? Number(latestEnrollment.service_fee) : 150;
  const serviceFeePaid = Boolean(latestEnrollment?.service_fee_paid) || serviceFee <= 0;
  const totalPrice =
    (latestEnrollment?.total_price && Number(latestEnrollment.total_price) > 0
      ? Number(latestEnrollment.total_price)
      : adminOfferPrice?.total) || 500;

  const splitTotalPrice =
    (latestEnrollment?.split_total_price && Number(latestEnrollment.split_total_price) > 0
      ? Number(latestEnrollment.split_total_price)
      : totalPrice);

  const rawInstallments = latestEnrollment?.installments || [];
  const defaultInst2 = Math.floor(splitTotalPrice / 3 / 5) * 5 || Math.round((splitTotalPrice / 3) * 100) / 100;
  const defaultInst3 = defaultInst2;
  const defaultInst1 = Math.round((splitTotalPrice - defaultInst2 - defaultInst3) * 100) / 100;

  const inst1Amount = rawInstallments[0]?.amount ? Number(rawInstallments[0].amount) : defaultInst1;
  const inst2Amount = rawInstallments[1]?.amount ? Number(rawInstallments[1].amount) : defaultInst2;
  const inst3Amount = rawInstallments[2]?.amount ? Number(rawInstallments[2].amount) : defaultInst3;

  const inst1Status = rawInstallments[0]?.status || 'pending';
  const inst2Status = rawInstallments[1]?.status || 'pending';
  const inst3Status = rawInstallments[2]?.status || 'pending';
  const paidInstallmentsCount = [inst1Status, inst2Status, inst3Status].filter((s) => s === 'paid').length;

  const totalPaid = Number(latestEnrollment?.total_paid || 0);
  const remainingAmount =
    latestEnrollment?.remaining_amount !== undefined
      ? Number(latestEnrollment.remaining_amount)
      : Math.max(0, totalPrice - totalPaid);
  const isFullyPaid = Boolean(latestEnrollment?.is_fully_paid) || (totalPaid > 0 && remainingAmount <= 0.5);
  const hasPaidAtLeastOne = totalPaid > 0 || inst1Status === 'paid' || latestEnrollment?.status === 'active';

  const handleOpenSecureCertificate = () => {
    if (!latestEnrollment?.certificate_code) return;
    openSecureEnrollmentCertificate(
      {
        certificateCode: latestEnrollment.certificate_code,
        issuedAt: latestEnrollment.certificate_issued_at || new Date().toLocaleDateString('fr-FR'),
        studentName: fullName,
        studentEmail: user?.email || '',
        studentPhone: user?.profile?.phone || '—',
        studentRef: candidateNumber,
        birthDate: user?.profile?.birth_date || null,
        levelName: formationTitle,
        studyMode: studyModeLabel,
        cityLabel:
          latestEnrollment.study_mode === 'remote_home_country'
            ? '100 % En Ligne'
            : `${cityName} (${cityState}), Brésil`,
        rhythmLabel,
      },
      siteSettings,
      lang
    );
  };

  // Verrouiller le mode de règlement de scolarité dès que le 1er paiement de scolarité est effectué
  const confirmedPaymentsList = (latestEnrollment?.payments || []).filter((p) => p.purpose !== 'service_fee');
  const firstPaymentAmount = confirmedPaymentsList.length > 0 ? Number(confirmedPaymentsList[0].amount || 0) : 0;
  const lockedPlan: 'full' | 'installments' | null =
    confirmedPaymentsList.length > 0
      ? firstPaymentAmount >= totalPrice - 0.5
        ? 'full'
        : 'installments'
      : totalPaid > 0
        ? totalPaid >= totalPrice - 0.5
          ? 'full'
          : 'installments'
        : null;

  const effectivePaymentPlan: 'full' | 'installments' = lockedPlan ?? paymentPlanChoice;
  const levelCodeLabel = latestEnrollment?.level_code || formationTitle;

  const latestVisa = user?.visa_applications && user.visa_applications.length > 0
    ? user.visa_applications[user.visa_applications.length - 1]
    : null;
  const hasOfficialDocs = (user?.official_documents?.length || 0) > 0;
  const isCompletedEnrollment = latestEnrollment?.status === 'completed' || latestEnrollment?.status === 'validated';
  const isVisaGranted = latestVisa?.visa_outcome === 'granted';

  const nextLevelMap: Record<string, string> = {
    A1: 'A2',
    A2: 'B1',
    B1: 'B2',
    B2: 'CELPE-Bras',
    'CELPE-Bras': 'Université au Brésil',
  };
  const nextLevelCode = nextLevelMap[levelCodeLabel] || 'Niveau supérieur';

  // Statuts dynamiques des 6 étapes du parcours
  const step4Done = isCompletedEnrollment;
  const step6Done = isVisaGranted;
  const nextPendingInstallmentNo =
    inst1Status !== 'paid' ? 1 : inst2Status !== 'paid' ? 2 : inst3Status !== 'paid' ? 3 : null;

  const formatMoney = (val: number, curr = currencyCode, decimals = true) => {
    if (curr === 'XOF' || curr === 'FCFA') {
      return `${Math.round(val).toLocaleString('fr-FR')} FCFA`;
    }
    if (curr === 'BRL' || curr === 'R$') {
      const formattedBrl = decimals
        ? val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : val.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
      return `R$ ${formattedBrl}`;
    }
    const formatted = decimals
      ? val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : val.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
    return `${formatted} €`;
  };

  const payInst1ActionText =
    lang === 'en'
      ? `Pay ${formatMoney(inst1Amount)}`
      : lang === 'pt'
        ? `Pagar ${formatMoney(inst1Amount)}`
        : `Payer ${formatMoney(inst1Amount)}`;

  return (
    <div className="portal-layout-direct">
      {/* 1. SIDEBAR */}
      <aside className="portal-sidebar-direct">
        <div className="portal-sidebar-header">
          <Link to="/" className="portal-brand-link" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '38px', height: '38px', minWidth: '38px', borderRadius: '10px', background: '#ffffff', padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)' }}>
              <img
                src={siteSettings.logo_url || '/logo.png?v=2'}
                alt={siteSettings.site_name}
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', borderRadius: '8px' }}
              />
            </div>
            <span>{siteSettings.site_name}</span>
          </Link>
          <span className="portal-brand-badge">{pt.badgePortal}</span>
        </div>

        <nav className="portal-sidebar-menu">
          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="fa-solid fa-house-chimney"></i>
            <span>{pt.menuOverview}</span>
          </button>

          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <i className="fa-solid fa-id-card-clip"></i>
            <span>{pt.menuProfile}</span>
          </button>

          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'journey' ? 'active' : ''}`}
            onClick={() => setActiveTab('journey')}
          >
            <i className="fa-solid fa-route"></i>
            <span>{pt.menuJourney}</span>
          </button>

          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveTab('payments')}
          >
            <i className="fa-solid fa-credit-card"></i>
            <span>{pt.menuPayments}</span>
          </button>

          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            <i className="fa-solid fa-graduation-cap"></i>
            <span>{pt.menuCourses}</span>
          </button>

          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'visa' ? 'active' : ''}`}
            onClick={() => setActiveTab('visa')}
          >
            <i className="fa-solid fa-passport"></i>
            <span>{pt.menuVisa}</span>
          </button>

          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            <i className="fa-solid fa-calendar-days"></i>
            <span>{lang === 'en' ? 'Brazilian Culture' : lang === 'pt' ? 'Cultura Brasileira' : 'Culture Brésilienne'}</span>
          </button>

          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            <i className="fa-solid fa-comments"></i>
            <span>{pt.menuRequests}</span>
          </button>

          <button
            type="button"
            className={`portal-menu-link ${activeTab === 'refund' ? 'active' : ''}`}
            onClick={() => setActiveTab('refund')}
          >
            <i className="fa-solid fa-shield-halved"></i>
            <span>{pt.menuRefund}</span>
          </button>
        </nav>

        <div className="portal-sidebar-bottom">
          <div className="portal-user-brief">
            <div className="portal-user-brief-info">
              <div className="portal-avatar-letter">
                {initials.toUpperCase() || 'KL'}
              </div>
              <div className="portal-user-brief-text">
                <div className="name">{fullName || 'Komi Lakimi'}</div>
                <div className="ref">{candidateNumber}</div>
              </div>
            </div>
            <button
              type="button"
              className="portal-logout-action"
              onClick={handleLogout}
              title={pt.logout}
              aria-label={pt.logout}
            >
              <i className="fa-solid fa-arrow-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </aside>

      {/* 2. ESPACE CENTRAL */}
      <div className="portal-content-direct">
        <header className="portal-topbar-direct">
          <div className="portal-topbar-title">
            <h1>
              {activeTab === 'overview' && pt.topOverview}
              {activeTab === 'profile' && pt.topProfile}
              {activeTab === 'journey' && pt.topJourney}
              {activeTab === 'payments' && pt.topPayments}
              {activeTab === 'courses' && pt.topCourses}
              {activeTab === 'visa' && pt.topVisa}
              {activeTab === 'events' && (lang === 'en' ? 'Culture' : lang === 'pt' ? 'Cultura' : 'Culture')}
              {activeTab === 'requests' && pt.topRequests}
              {activeTab === 'refund' && pt.topRefund}
            </h1>
          </div>

          <div className="portal-topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', position: 'relative' }}>
            {/* Sélecteur de langue (FR / EN / PT) */}
            <select
              value={lang}
              onChange={(e) => {
                const nextLang = e.target.value as Language;
                if (typeof window !== 'undefined') {
                  sessionStorage.setItem('brasile_lang_chosen_session', '1');
                }
                setLang(nextLang);
              }}
              aria-label={lang === 'en' ? 'Language' : lang === 'pt' ? 'Idioma' : 'Langue'}
              title={lang === 'en' ? 'Language' : lang === 'pt' ? 'Idioma' : 'Langue'}
              style={{
                height: '38px',
                padding: '0 0.6rem',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#334155',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value="fr">🇫🇷 FR</option>
              <option value="en">🇬🇧 EN</option>
              <option value="pt">🇧🇷 PT</option>
            </select>

            {/* Icône Messages (Échanges Culture Brésilienne) dans la navbar */}
            <div ref={msgDropdownRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  const next = !isMsgMenuOpen;
                  setIsMsgMenuOpen(next);
                  setIsNotifOpen(false);
                  if (next) loadPortalEvents();
                }}
                aria-label="Messages"
                title={lang === 'en' ? 'Messages' : lang === 'pt' ? 'Mensagens' : 'Messages'}
                style={{
                  position: 'relative',
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  background: isMsgMenuOpen ? '#eff6ff' : '#ffffff',
                  color: isMsgMenuOpen ? '#0056d2' : '#334155',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                }}
              >
                <i className="fa-regular fa-comment-dots"></i>
                {totalUnreadEventMsgs > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      minWidth: '18px',
                      height: '18px',
                      padding: '0 4px',
                      borderRadius: '999px',
                      background: '#dc2626',
                      color: '#ffffff',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(220, 38, 38, 0.4)',
                    }}
                  >
                    {totalUnreadEventMsgs > 9 ? '9+' : totalUnreadEventMsgs}
                  </span>
                )}
              </button>

              {isMsgMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '46px',
                    right: 0,
                    width: 'min(360px, 88vw)',
                    maxHeight: '420px',
                    overflowY: 'auto',
                    background: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #cbd5e1',
                    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.2)',
                    zIndex: 1200,
                  }}
                >
                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      borderBottom: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      position: 'sticky',
                      top: 0,
                      background: '#ffffff',
                      zIndex: 2,
                    }}
                  >
                    <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>
                      {lang === 'en' ? 'Messages' : lang === 'pt' ? 'Mensagens' : 'Messages'}
                      {totalUnreadEventMsgs > 0 ? ` (${totalUnreadEventMsgs})` : ''}
                    </strong>
                  </div>

                  {eventThreads.length === 0 ? (
                    <div style={{ padding: '1.75rem 1rem', textAlign: 'center', color: '#64748b', fontSize: '0.84rem' }}>
                      {lang === 'en'
                        ? 'No active discussions yet.'
                        : lang === 'pt'
                        ? 'Nenhuma conversa ativa no momento.'
                        : 'Aucun échange en cours pour le moment.'}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {eventThreads.map((t) => (
                        <button
                          key={t.eventId}
                          type="button"
                          onClick={() => openEventChat(t.eventId)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            border: 'none',
                            borderBottom: '1px solid #f1f5f9',
                            background: t.unreadCount > 0 ? '#f0f7ff' : '#ffffff',
                            padding: '0.85rem 1rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '0.7rem',
                          }}
                        >
                          <div
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '50%',
                              background: t.unreadCount > 0 ? '#dbeafe' : '#f1f5f9',
                              color: t.unreadCount > 0 ? '#0056d2' : '#64748b',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              fontSize: '0.85rem',
                            }}
                          >
                            <i className="fa-solid fa-comments"></i>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                              <strong
                                style={{
                                  fontSize: '0.82rem',
                                  color: '#0f172a',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {t.title}
                              </strong>
                              {t.unreadCount > 0 && (
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0056d2', flexShrink: 0 }} />
                              )}
                            </div>
                            <p
                              style={{
                                margin: '3px 0 3px',
                                fontSize: '0.78rem',
                                color: '#475569',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {t.lastMsg
                                ? `${t.lastMsg.sender_role === 'student' ? 'Vous : ' : 'École : '}${t.lastMsg.message}`
                                : lang === 'en'
                                ? 'Discussion open — click to write'
                                : lang === 'pt'
                                ? 'Conversa aberta — clique para escrever'
                                : 'Échange ouvert — cliquez pour écrire'}
                            </p>
                            {t.lastMsg?.created_at && (
                              <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{t.lastMsg.created_at}</span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cloche de Notifications In-App */}
            <div ref={notifDropdownRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  const next = !isNotifOpen;
                  setIsNotifOpen(next);
                  if (next) loadNotifications();
                }}
                aria-label="Notifications"
                title="Notifications"
                style={{
                  position: 'relative',
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  background: isNotifOpen ? '#eff6ff' : '#ffffff',
                  color: isNotifOpen ? '#1d4ed8' : '#334155',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                }}
              >
                <i className="fa-regular fa-bell"></i>
                {unreadNotifCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      minWidth: '18px',
                      height: '18px',
                      padding: '0 4px',
                      borderRadius: '999px',
                      background: '#dc2626',
                      color: '#ffffff',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(220, 38, 38, 0.4)',
                    }}
                  >
                    {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '46px',
                    right: 0,
                    width: 'min(370px, 88vw)',
                    maxHeight: '440px',
                    overflowY: 'auto',
                    background: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #cbd5e1',
                    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.2)',
                    zIndex: 1200,
                  }}
                >
                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      borderBottom: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      position: 'sticky',
                      top: 0,
                      background: '#ffffff',
                      zIndex: 2,
                    }}
                  >
                    <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>
                      {lang === 'en' ? 'Notifications' : lang === 'pt' ? 'Notificações' : 'Notifications'}
                      {unreadNotifCount > 0 ? ` (${unreadNotifCount})` : ''}
                    </strong>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#2563eb',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'en' ? 'Mark all read' : lang === 'pt' ? 'Marcar todas lidas' : 'Tout marquer lu'}
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div style={{ padding: '1.75rem 1rem', textAlign: 'center', color: '#64748b', fontSize: '0.84rem' }}>
                      {lang === 'en'
                        ? 'No notifications yet.'
                        : lang === 'pt'
                          ? 'Nenhuma notificação no momento.'
                          : 'Aucune notification pour le moment.'}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {notifications.map((n) => {
                        const toneColor =
                          n.tone === 'success'
                            ? '#059669'
                            : n.tone === 'warning'
                              ? '#d97706'
                              : n.tone === 'danger'
                                ? '#dc2626'
                                : '#2563eb';
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleOpenNotification(n)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              border: 'none',
                              borderBottom: '1px solid #f1f5f9',
                              background: n.is_read ? '#ffffff' : '#f0f7ff',
                              padding: '0.85rem 1rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '0.7rem',
                            }}
                          >
                            <i className={`fa-solid ${n.icon || 'fa-bell'}`} style={{ color: toneColor, marginTop: '3px', fontSize: '0.95rem' }}></i>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                                <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>{n.title}</strong>
                                {!n.is_read && (
                                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#2563eb', flexShrink: 0 }} />
                                )}
                              </div>
                              <p style={{ margin: '3px 0 4px', fontSize: '0.77rem', color: '#475569', lineHeight: 1.45 }}>
                                {n.body}
                              </p>
                              {n.created_at && (
                                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{n.created_at}</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Barre mobile */}
        <div className="portal-mobile-nav-bar">
          <div className="portal-mobile-nav-scroll">
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <i className="fa-solid fa-house"></i>
              <span>{pt.menuOverview}</span>
            </button>
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <i className="fa-solid fa-user"></i>
              <span>{pt.mobileProfile}</span>
            </button>
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'journey' ? 'active' : ''}`}
              onClick={() => setActiveTab('journey')}
            >
              <i className="fa-solid fa-route"></i>
              <span>{pt.mobileJourney}</span>
            </button>
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'payments' ? 'active' : ''}`}
              onClick={() => setActiveTab('payments')}
            >
              <i className="fa-solid fa-credit-card"></i>
              <span>{pt.mobilePayments}</span>
            </button>
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'courses' ? 'active' : ''}`}
              onClick={() => setActiveTab('courses')}
            >
              <i className="fa-solid fa-graduation-cap"></i>
              <span>{pt.mobileCourses}</span>
            </button>
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'visa' ? 'active' : ''}`}
              onClick={() => setActiveTab('visa')}
            >
              <i className="fa-solid fa-passport"></i>
              <span>{pt.mobileVisa}</span>
            </button>
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'events' ? 'active' : ''}`}
              onClick={() => setActiveTab('events')}
            >
              <i className="fa-solid fa-calendar-days"></i>
              <span>{lang === 'en' ? 'Culture' : lang === 'pt' ? 'Cultura' : 'Culture'}</span>
            </button>
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'requests' ? 'active' : ''}`}
              onClick={() => setActiveTab('requests')}
            >
              <i className="fa-solid fa-comments"></i>
              <span>{pt.mobileRequests}</span>
            </button>
            <button
              type="button"
              className={`portal-mobile-nav-pill ${activeTab === 'refund' ? 'active' : ''}`}
              onClick={() => setActiveTab('refund')}
            >
              <i className="fa-solid fa-shield-halved"></i>
              <span>{pt.mobileRefund}</span>
            </button>
          </div>
        </div>

        <main className="portal-page-body">
          {/* ONGLET 1 : OVERVIEW — Dashboard dynamique style Coursera */}
          {activeTab === 'overview' && (() => {
            const firstName = (user?.profile?.first_name || fullName.split(' ')[0] || '').trim();
            const displayUniversity =
              selectedCourse?.university_name ||
              latestEnrollment?.target_university_name ||
              siteSettings.site_name ||
              (lang === 'en' ? 'School' : lang === 'pt' ? 'Escola' : 'École');
            const displayLocation = selectedCourse?.region || `${cityName}${cityState ? ` (${cityState})` : ''}`;
            const attendanceRate = latestEnrollment?.attendance?.rate_percent ?? 100;
            const unjustifiedAbsences = latestEnrollment?.attendance?.unjustified_absences ?? 0;
            const avgScore = latestEnrollment?.grades?.average_score ?? null;
            const hasCert = Boolean(latestEnrollment?.certificate_code);

            // Calcul exact synchronisé avec les 6 étapes de Mon Parcours
            const dashStepsDone =
              1 +
              (hasSelectedCourse ? 1 : 0) +
              (hasPaidAtLeastOne ? 1 : 0) +
              (step4Done || (avgScore !== null && avgScore >= 14) || hasCert ? 1 : 0) +
              (step4Done || (avgScore !== null && avgScore >= 14) || hasCert ? 1 : 0) +
              (step6Done || hasCert ? 1 : 0);
            const dashProgress = Math.round((dashStepsDone / 6) * 100);

            const balanceDue =
              (serviceFeePaid ? 0 : serviceFee) +
              (isFullyPaid ? 0 : remainingAmount > 0 ? remainingAmount : totalPrice);

            const nextAction = !hasSelectedCourse
              ? {
                label: lang === 'en' ? 'Choose a course' : lang === 'pt' ? 'Escolher um curso' : 'Choisir mon cours',
                tab: 'courses' as TabKey,
                subtitle:
                  lang === 'en'
                    ? 'Select a Portuguese course at a partner university to reserve your seat and unlock payment.'
                    : lang === 'pt'
                      ? 'Selecione um curso de português em uma universidade parceira para reservar sua vaga.'
                      : 'Sélectionnez un cours de portugais dans une université partenaire pour réserver votre place et débloquer le paiement.',
              }
              : !hasPaidAtLeastOne
                ? {
                  label: lang === 'en' ? 'Proceed to payment' : lang === 'pt' ? 'Ir para pagamento' : 'Procéder au paiement',
                  tab: 'payments' as TabKey,
                  subtitle:
                    lang === 'en'
                      ? 'Your seat is reserved. Complete your payment to unlock course materials and your official enrollment letter.'
                      : lang === 'pt'
                        ? 'Sua vaga está reservada. Conclua o pagamento para liberar os materiais e sua declaração oficial.'
                        : 'Votre place est réservée. Finalisez le paiement pour débloquer vos supports de cours et votre attestation officielle.',
                }
                : !isFullyPaid
                  ? {
                    label: lang === 'en' ? 'Open my course' : lang === 'pt' ? 'Acessar meu curso' : 'Accéder à mon cours',
                    tab: 'courses' as TabKey,
                    subtitle:
                      lang === 'en'
                        ? `Your enrollment is active (${paidInstallmentsCount}/3 installments confirmed). Next installment: #${nextPendingInstallmentNo}.`
                        : lang === 'pt'
                          ? `Sua matrícula está ativa (${paidInstallmentsCount}/3 parcelas confirmadas). Próxima parcela: nº ${nextPendingInstallmentNo}.`
                          : `Votre inscription est active (${paidInstallmentsCount}/3 tranches réglées). Prochaine échéance : Tranche ${nextPendingInstallmentNo}.`,
                  }
                  : {
                    label: lang === 'en' ? 'Open my course' : lang === 'pt' ? 'Acessar meu curso' : 'Accéder à mon cours',
                    tab: 'courses' as TabKey,
                    subtitle:
                      lang === 'en'
                        ? 'Your tuition is fully paid. All your course materials and official documents are available.'
                        : lang === 'pt'
                          ? 'Sua mensalidade está totalmente quitada. Todos os materiais e documentos estão disponíveis.'
                          : 'Votre scolarité est intégralement réglée. Tous vos supports de cours et documents officiels sont disponibles.',
                  };

            const adminDocs = user?.official_documents || [];
            const findDoc = (keywords: string[]) =>
              adminDocs.find((d) => keywords.some((k) => d.title.toLowerCase().includes(k)));
            const docAttestation = findDoc(['attestation', 'certificat', 'inscription']);
            const docContrat = findDoc(['contrat', 'garantie', 'remboursement']);
            const docFiche = findDoc(['fiche', 'candidature']);
            const docGuide = findDoc(['guide', 'installation', 'visa']);
            const matchedIds = new Set(
              [docAttestation, docContrat, docFiche, docGuide].filter(Boolean).map((d) => d!.id)
            );
            const extraDocs = adminDocs.filter((d) => !matchedIds.has(d.id));

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* En-tête personnel directement sur le fond (façon Coursera Home) */}
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                    {lang === 'en'
                      ? `Welcome back${firstName ? `, ${firstName}` : ''}`
                      : lang === 'pt'
                        ? `Olá${firstName ? `, ${firstName}` : ''}`
                        : `Bonjour${firstName ? `, ${firstName}` : ''}`}
                  </h2>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.92rem', color: '#475569' }}>
                    {nextAction.subtitle}
                  </p>
                </div>

                {/* Carte Principale "Mon Programme" façon Coursera My Learning */}
                <section
                  style={{
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'stretch',
                  }}
                >
                  {selectedCourse ? (
                    <>
                      {/* Vignette du cours (image admin ou image par défaut) */}
                      <div
                        style={{
                          flex: '0 0 220px',
                          minHeight: '150px',
                          background: selectedCourse.cover_image_url ? '#f1f5f9' : '#ffffff',
                          borderRight: '1px solid #f1f5f9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                        }}
                      >
                        <img
                          src={selectedCourse.cover_image_url || '/images/default-course-cover.jpg'}
                          alt={selectedCourse.title}
                          style={
                            selectedCourse.cover_image_url
                              ? { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }
                              : { width: '110px', height: '110px', objectFit: 'contain', display: 'block' }
                          }
                        />
                      </div>

                      {/* Infos & progression */}
                      <div
                        style={{
                          flex: '1 1 340px',
                          padding: '1.35rem 1.5rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          gap: '0.55rem',
                          minWidth: 0,
                        }}
                      >
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#475569' }}>
                          {selectedCourse.university_name} · {selectedCourse.region}
                        </div>
                        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.35 }}>
                          {selectedCourse.title}
                        </h3>

                        {/* Jauge de progression du parcours */}
                        <div style={{ maxWidth: '420px', marginTop: '0.25rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b', marginBottom: '0.35rem' }}>
                            <span>
                              {dashStepsDone} / 6{' '}
                              {lang === 'en' ? 'steps completed' : lang === 'pt' ? 'etapas concluídas' : 'étapes validées'}
                            </span>
                            <span style={{ fontWeight: 600, color: '#0f172a' }}>{dashProgress} %</span>
                          </div>
                          <div style={{ height: '6px', borderRadius: '999px', background: '#e2e8f0', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${dashProgress}%`,
                                height: '100%',
                                borderRadius: '999px',
                                background: dashProgress === 100 ? '#059669' : '#0056d2',
                              }}
                            />
                          </div>
                        </div>

                        {!hasPaidAtLeastOne && reservationSecondsLeft !== null && reservationSecondsLeft > 0 && (
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#b45309', marginTop: '0.15rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <i className="fa-regular fa-hourglass-half"></i>
                            <span>
                              {lang === 'en'
                                ? `Seat held for ${formatCountdown(reservationSecondsLeft)}`
                                : lang === 'pt'
                                  ? `Vaga reservada por ${formatCountdown(reservationSecondsLeft)}`
                                  : `Place réservée : ${formatCountdown(reservationSecondsLeft)}`}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Colonne action unique à droite */}
                      <div
                        style={{
                          flex: '0 0 auto',
                          padding: '1.35rem 1.5rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'flex-end',
                          gap: '0.6rem',
                          borderLeft: '1px solid #f1f5f9',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveTab(nextAction.tab)}
                          style={{
                            background: '#0056d2',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '0.68rem 1.35rem',
                            fontSize: '0.86rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span>{nextAction.label}</span>
                          <i className="fa-solid fa-arrow-right" style={{ fontSize: '0.76rem' }}></i>
                        </button>
                        {!isFullyPaid && hasPaidAtLeastOne && (
                          <button
                            type="button"
                            onClick={() => setActiveTab('payments')}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#475569',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              textDecoration: 'underline',
                              padding: 0,
                            }}
                          >
                            {lang === 'en' ? 'View installments' : lang === 'pt' ? 'Ver parcelas' : 'Voir mes échéances'}
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        padding: '1.5rem',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1rem',
                      }}
                    >
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700, color: '#0f172a' }}>
                          {lang === 'en'
                            ? 'No course selected yet'
                            : lang === 'pt'
                              ? 'Nenhum curso selecionado ainda'
                              : 'Aucun cours sélectionné pour le moment'}
                        </h3>
                        <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                          {lang === 'en'
                            ? `Browse available programs at ${displayUniversity} or our other partner universities.`
                            : lang === 'pt'
                              ? `Explore os programas disponíveis na ${displayUniversity} ou em outras universidades parceiras.`
                              : `Découvrez les programmes disponibles à ${displayUniversity} ou dans nos autres universités partenaires.`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('courses')}
                        style={{
                          background: '#0056d2',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '0.68rem 1.35rem',
                          fontSize: '0.86rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                        }}
                      >
                        <span>{nextAction.label}</span>
                        <i className="fa-solid fa-arrow-right" style={{ fontSize: '0.76rem' }}></i>
                      </button>
                    </div>
                  )}
                </section>

                {/* 4 indicateurs clés dynamiques et sobres (cliquables) */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab('journey')}
                    style={{
                      textAlign: 'left',
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1.1rem 1.25rem',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>
                      {lang === 'en' ? 'Progress' : lang === 'pt' ? 'Progresso' : 'Parcours'}
                    </div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
                      {dashStepsDone} / 6
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem' }}>
                      {dashProgress} % {lang === 'en' ? 'completed' : lang === 'pt' ? 'concluído' : 'validé'}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('payments')}
                    style={{
                      textAlign: 'left',
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1.1rem 1.25rem',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>
                      {lang === 'en' ? 'Balance due' : lang === 'pt' ? 'Saldo a pagar' : 'Reste à régler'}
                    </div>
                    <div
                      style={{
                        fontSize: '1.35rem',
                        fontWeight: 800,
                        color: balanceDue <= 0 && hasSelectedCourse ? '#059669' : '#0f172a',
                        marginTop: '0.25rem',
                      }}
                    >
                      {!hasSelectedCourse
                        ? '—'
                        : balanceDue <= 0
                          ? lang === 'en' ? 'Paid ✓' : lang === 'pt' ? 'Quitado ✓' : 'Réglé ✓'
                          : formatMoney(balanceDue)}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem' }}>
                      {totalPaid > 0
                        ? `${lang === 'en' ? 'Paid:' : lang === 'pt' ? 'Pago:' : 'Déjà payé :'} ${formatMoney(totalPaid)}`
                        : lang === 'en' ? 'Full or 3 installments' : lang === 'pt' ? 'À vista ou em 3x' : 'Comptant ou en 3 tranches'}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    style={{
                      textAlign: 'left',
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1.1rem 1.25rem',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>
                      {lang === 'en' ? 'Attendance' : lang === 'pt' ? 'Frequência' : 'Assiduité'}
                    </div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
                      {attendanceRate} %
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem' }}>
                      {unjustifiedAbsences}{' '}
                      {lang === 'en' ? 'unjustified absence(s)' : lang === 'pt' ? 'falta(s) sem justificativa' : 'absence(s) non justifiée(s)'}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    style={{
                      textAlign: 'left',
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1.1rem 1.25rem',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>
                      {lang === 'en' ? 'Average grade' : lang === 'pt' ? 'Média geral' : 'Moyenne générale'}
                    </div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
                      {avgScore !== null ? `${avgScore.toFixed(1)} / 20` : '— / 20'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem' }}>
                      {lang === 'en' ? 'Passing threshold: 14/20' : lang === 'pt' ? 'Mínimo: 14/20' : 'Seuil de réussite : 14/20'}
                    </div>
                  </button>
                </div>

                {/* Grille 2 colonnes sobre : Dossier académique + Documents officiels */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: '1.25rem',
                    alignItems: 'start',
                  }}
                >
                  {/* Colonne 1 : Informations du dossier */}
                  <section
                    style={{
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1.25rem 1.4rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                        {pt.academicFileTitle}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#0056d2',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        {lang === 'en' ? 'View all' : lang === 'pt' ? 'Ver tudo' : 'Voir tout'}
                      </button>
                    </div>

                    {[
                      { label: pt.propHolder, value: fullName },
                      { label: pt.propStudentId, value: candidateNumber },
                      { label: lang === 'en' ? 'University' : lang === 'pt' ? 'Universidade' : 'Université', value: displayUniversity },
                      { label: pt.propHostCity, value: displayLocation },
                      { label: pt.propMode, value: studyModeLabel },
                      { label: pt.propRhythm, value: rhythmLabel },
                    ].map((row, idx) => (
                      <div
                        key={row.label}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '1rem',
                          padding: '0.68rem 0',
                          borderTop: idx > 0 ? '1px solid #f1f5f9' : 'none',
                          fontSize: '0.84rem',
                        }}
                      >
                        <span style={{ color: '#64748b' }}>{row.label}</span>
                        <span style={{ color: '#0f172a', fontWeight: 600, textAlign: 'right' }}>{row.value}</span>
                      </div>
                    ))}
                  </section>

                  {/* Colonne 2 : Documents & Attestations (lignes propres séparées par filets, zéro carte imbriquée) */}
                  <section
                    style={{
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1.25rem 1.4rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                        {pt.docsTitle}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('visa')}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#0056d2',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        {lang === 'en' ? 'Manage' : lang === 'pt' ? 'Gerenciar' : 'Voir tout'}
                      </button>
                    </div>

                    {/* 1. Attestation d'inscription */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.72rem 0' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}>
                          {docAttestation?.title || pt.doc1Title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                          {hasPaidAtLeastOne && latestEnrollment?.certificate_code
                            ? `QR Code · ${latestEnrollment.certificate_code}`
                            : docAttestation?.issued_at
                              ? `Délivrée le ${docAttestation.issued_at}`
                              : pt.doc1Sub}
                        </div>
                      </div>
                      {hasPaidAtLeastOne && latestEnrollment?.certificate_code ? (
                        <button
                          type="button"
                          onClick={handleOpenSecureCertificate}
                          style={{
                            background: '#0056d2',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {pt.download}
                        </button>
                      ) : docAttestation?.file_url ? (
                        <a
                          href={docAttestation.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          style={{
                            background: '#0056d2',
                            color: '#ffffff',
                            borderRadius: '8px',
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            textDecoration: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {pt.download}
                        </a>
                      ) : (
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: hasPaidAtLeastOne ? '#0056d2' : '#94a3b8', whiteSpace: 'nowrap' }}>
                          {hasPaidAtLeastOne
                            ? lang === 'en' ? 'In progress' : lang === 'pt' ? 'Em emissão' : 'En cours'
                            : pt.doc1Badge}
                        </span>
                      )}
                    </div>

                    {/* 2. Contrat & Garantie 85 % */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.72rem 0', borderTop: '1px solid #f1f5f9' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}>
                          {docContrat?.title || pt.doc2Title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                          {docContrat?.issued_at ? `Délivré le ${docContrat.issued_at}` : pt.doc2Sub}
                        </div>
                      </div>
                      {docContrat?.file_url ? (
                        <a
                          href={docContrat.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          style={{
                            border: '1px solid #cbd5e1',
                            color: '#0f172a',
                            borderRadius: '8px',
                            padding: '0.38rem 0.78rem',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            textDecoration: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {pt.download}
                        </a>
                      ) : (
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                          {lang === 'en' ? 'Pending' : lang === 'pt' ? 'Em preparação' : 'En préparation'}
                        </span>
                      )}
                    </div>

                    {/* 3. Fiche de candidature */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.72rem 0', borderTop: '1px solid #f1f5f9' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}>
                          {docFiche?.title || pt.doc3Title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                          {docFiche?.issued_at ? `Délivrée le ${docFiche.issued_at}` : `Réf ${candidateNumber}`}
                        </div>
                      </div>
                      {docFiche?.file_url ? (
                        <a
                          href={docFiche.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          style={{
                            border: '1px solid #cbd5e1',
                            color: '#0f172a',
                            borderRadius: '8px',
                            padding: '0.38rem 0.78rem',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            textDecoration: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {pt.download}
                        </a>
                      ) : (
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                          {lang === 'en' ? 'Pending' : lang === 'pt' ? 'Em preparação' : 'En préparation'}
                        </span>
                      )}
                    </div>

                    {/* 4. Guide d'installation & Visa */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.72rem 0', borderTop: '1px solid #f1f5f9' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}>
                          {docGuide?.title || pt.doc4Title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                          {docGuide?.issued_at ? `Délivré le ${docGuide.issued_at}` : pt.doc4Sub}
                        </div>
                      </div>
                      {docGuide?.file_url ? (
                        <a
                          href={docGuide.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          style={{
                            border: '1px solid #cbd5e1',
                            color: '#0f172a',
                            borderRadius: '8px',
                            padding: '0.38rem 0.78rem',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            textDecoration: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {pt.consult}
                        </a>
                      ) : (
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                          {lang === 'en' ? 'Pending' : lang === 'pt' ? 'Em preparação' : 'En préparation'}
                        </span>
                      )}
                    </div>

                    {/* Autres documents officiels envoyés par l'école */}
                    {extraDocs.map((doc) => (
                      <div
                        key={doc.id}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.72rem 0', borderTop: '1px solid #f1f5f9' }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}>{doc.title}</div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                            {doc.issued_at ? `Envoyé le ${doc.issued_at}` : 'Document officiel'}
                          </div>
                        </div>
                        {doc.file_url && (
                          <a
                            href={doc.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            style={{
                              border: '1px solid #cbd5e1',
                              color: '#0f172a',
                              borderRadius: '8px',
                              padding: '0.38rem 0.78rem',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              textDecoration: 'none',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {pt.download}
                          </a>
                        )}
                      </div>
                    ))}
                  </section>
                </div>
              </div>
            );
          })()}

          {/* ONGLET 2 : PROFILE */}
          {activeTab === 'profile' && (
            <div className="portal-section-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <h3 className="portal-section-card-title" style={{ margin: 0 }}>
                  <i className="fa-solid fa-id-card-clip"></i>
                  <span>{pt.profileTitle}</span>
                </h3>
                {!isEditingProfile && (
                  <button
                    type="button"
                    className="portal-action-btn"
                    style={{ background: '#0f172a', padding: '0.5rem 1rem', fontSize: '0.82rem' }}
                    onClick={startEditProfile}
                  >
                    <i className="fa-solid fa-pen-to-square"></i>{' '}
                    {lang === 'en' ? 'Edit my information' : lang === 'pt' ? 'Editar minhas informações' : 'Modifier mes informations'}
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form
                  onSubmit={handleSaveProfile}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    background: '#f8fafc',
                    padding: '1.25rem',
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>{pt.propFirstName} *</label>
                      <input
                        type="text"
                        required
                        value={editFirstName}
                        onChange={(e) => setEditFirstName(e.target.value)}
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.88rem' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>{pt.propLastName} *</label>
                      <input
                        type="text"
                        required
                        value={editLastName}
                        onChange={(e) => setEditLastName(e.target.value)}
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.88rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                        {lang === 'en' ? 'Date of Birth' : lang === 'pt' ? 'Data de nascimento' : 'Date de naissance'}
                      </label>
                      <input
                        type="date"
                        value={editBirthDate}
                        onChange={(e) => setEditBirthDate(e.target.value)}
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.88rem' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>{pt.propPhone}</label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.88rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>{pt.propCountryIso}</label>
                      <input
                        type="text"
                        maxLength={2}
                        value={editCountryCode}
                        onChange={(e) => setEditCountryCode(e.target.value.toUpperCase())}
                        placeholder="Ex: SN, TG, CI, BJ"
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.88rem' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>{pt.propRhythm}</label>
                      <select
                        value={editRhythm}
                        onChange={(e) => setEditRhythm(e.target.value as 'day' | 'evening')}
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.88rem' }}
                      >
                        <option value="day">
                          {pt.rhythmDay}
                          {latestEnrollment?.day_schedule_label ? ` (${latestEnrollment.day_schedule_label})` : ''}
                          {latestEnrollment?.evening_enabled && latestEnrollment?.day_price
                            ? ` — ${formatMoney(Number(latestEnrollment.day_price))}`
                            : ''}
                        </option>
                        <option value="evening">
                          {pt.rhythmEvening}
                          {latestEnrollment?.evening_schedule_label ? ` (${latestEnrollment.evening_schedule_label})` : ''}
                          {latestEnrollment?.evening_enabled && latestEnrollment?.evening_price
                            ? ` — ${formatMoney(Number(latestEnrollment.evening_price))}`
                            : ''}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                      {lang === 'en' ? 'Study Purpose' : lang === 'pt' ? 'Objetivo de estudo' : 'Objet d’étude'}
                    </label>
                    <select
                      value={editStudyPurpose}
                      onChange={(e) => setEditStudyPurpose(e.target.value)}
                      style={{ padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.88rem' }}
                    >
                      <option value="social">Social</option>
                      <option value="professionnel">
                        {lang === 'en' ? 'Professional' : lang === 'pt' ? 'Profissional' : 'Professionnel'}
                      </option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      style={{
                        padding: '0.55rem 1rem',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#334155',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'en' ? 'Cancel' : lang === 'pt' ? 'Cancelar' : 'Annuler'}
                    </button>
                    <button
                      type="submit"
                      className="portal-action-btn"
                      style={{ background: '#059669' }}
                      disabled={isSavingProfile}
                    >
                      <i className="fa-solid fa-check"></i>{' '}
                      {isSavingProfile
                        ? lang === 'en' ? 'Saving...' : lang === 'pt' ? 'Salvando...' : 'Enregistrement...'
                        : lang === 'en' ? 'Save Changes' : lang === 'pt' ? 'Salvar Alterações' : 'Enregistrer les modifications'}
                    </button>
                  </div>
                </form>
              ) : (
                <table className="portal-clean-table">
                  <tbody>
                    <tr>
                      <td className="prop">{pt.propFirstName}</td>
                      <td className="val">{firstName}</td>
                    </tr>
                    <tr>
                      <td className="prop">{pt.propLastName}</td>
                      <td className="val">{lastName}</td>
                    </tr>
                    {user?.profile?.birth_date && (
                      <tr>
                        <td className="prop">{lang === 'en' ? 'Date of Birth' : lang === 'pt' ? 'Data de nascimento' : 'Date de naissance'}</td>
                        <td className="val">{String(user.profile.birth_date).slice(0, 10).split('-').reverse().join('/')}</td>
                      </tr>
                    )}
                    <tr>
                      <td className="prop">{pt.propEmail}</td>
                      <td className="val">{user?.email || 'komlakimi@gmail.com'}</td>
                    </tr>
                    <tr>
                      <td className="prop">{pt.propPhone}</td>
                      <td className="val">{user?.profile?.phone || '+228 90 0998898'}</td>
                    </tr>
                    <tr>
                      <td className="prop">{pt.propCountryIso}</td>
                      <td className="val">{user?.profile?.country_code || 'TG (Togo)'}</td>
                    </tr>
                    <tr>
                      <td className="prop">{pt.propFutureProject}</td>
                      <td className="val">{pt.valFutureProject}</td>
                    </tr>
                    <tr>
                      <td className="prop">{pt.propMode}</td>
                      <td className="val">{studyModeLabel}</td>
                    </tr>
                    <tr>
                      <td className="prop">{pt.propHostCity}</td>
                      <td className="val">{cityName} ({cityState})</td>
                    </tr>
                    <tr>
                      <td className="prop">{pt.propRhythm}</td>
                      <td className="val">{rhythmLabel}</td>
                    </tr>
                    <tr>
                      <td className="prop">{pt.propRegDate}</td>
                      <td className="val">{latestEnrollment?.enrolled_at || '05/11/2026'}</td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* ONGLET 3 : JOURNEY — Parcours dynamique style Coursera */}
          {activeTab === 'journey' && (() => {
            const targetUniDisplay =
              selectedCourse?.university_name ||
              latestEnrollment?.target_university_name ||
              cityName;
            const attendanceRate = latestEnrollment?.attendance?.rate_percent ?? 100;
            const unjustifiedAbsences = latestEnrollment?.attendance?.unjustified_absences ?? 0;
            const avgScore = latestEnrollment?.grades?.average_score ?? null;
            const hasCert = Boolean(latestEnrollment?.certificate_code);

            const s2Done = hasSelectedCourse;
            const s3Done = hasPaidAtLeastOne;
            const s4Done = step4Done || (avgScore !== null && avgScore >= 14) || hasCert;
            const s5Done = step4Done || (avgScore !== null && avgScore >= 14) || hasCert;
            const s6Done = step6Done || hasCert;

            type JourneyStepItem = {
              num: number;
              title: string;
              desc: string;
              meta?: string;
              state: 'completed' | 'active' | 'pending';
              statusLabel: string;
              actionLabel?: string;
              onAction?: () => void;
            };

            const journeySteps: JourneyStepItem[] = [
              {
                num: 1,
                title:
                  lang === 'en'
                    ? 'Registration & Student File'
                    : lang === 'pt'
                      ? 'Inscrição e Abertura do Processo'
                      : 'Inscription et création du dossier',
                desc:
                  lang === 'en'
                    ? `Account created and academic profile registered (${studyModeLabel} · ${targetUniDisplay}).`
                    : lang === 'pt'
                      ? `Conta criada e perfil acadêmico registrado (${studyModeLabel} · ${targetUniDisplay}).`
                      : `Compte créé et dossier enregistré (${studyModeLabel} · ${targetUniDisplay}).`,
                state: 'completed',
                statusLabel: lang === 'en' ? 'Completed' : lang === 'pt' ? 'Concluída' : 'Validée',
              },
              {
                num: 2,
                title:
                  lang === 'en'
                    ? 'University Course Selection'
                    : lang === 'pt'
                      ? 'Escolha do Curso Universitário'
                      : 'Choix du cours universitaire',
                desc: s2Done && selectedCourse
                  ? `${selectedCourse.title} — ${selectedCourse.university_name} (${selectedCourse.region}).`
                  : lang === 'en'
                    ? 'Select a Portuguese course at your partner university or another available Brazilian city to reserve your seat.'
                    : lang === 'pt'
                      ? 'Selecione um curso de português na sua universidade parceira ou em outra cidade disponível para reservar sua vaga.'
                      : 'Sélectionnez un programme de portugais dans votre université partenaire ou une autre ville disponible pour réserver votre place.',
                state: s2Done ? 'completed' : 'active',
                statusLabel: s2Done
                  ? lang === 'en' ? 'Completed' : lang === 'pt' ? 'Concluída' : 'Validée'
                  : lang === 'en' ? 'Action required' : lang === 'pt' ? 'Ação necessária' : 'En cours',
                actionLabel: !s2Done
                  ? lang === 'en' ? 'Choose a course' : lang === 'pt' ? 'Escolher curso' : 'Choisir mon cours'
                  : undefined,
                onAction: !s2Done ? () => setActiveTab('courses') : undefined,
              },
              {
                num: 3,
                title:
                  lang === 'en'
                    ? 'Tuition Payment & Official Enrollment Letter'
                    : lang === 'pt'
                      ? 'Pagamento e Declaração Oficial de Matrícula'
                      : 'Règlement et attestation officielle',
                desc: s3Done
                  ? isFullyPaid
                    ? lang === 'en'
                      ? `Full tuition confirmed (${formatMoney(totalPaid)}). Your official documents and course access are unlocked.`
                      : lang === 'pt'
                        ? `Mensalidade integral confirmada (${formatMoney(totalPaid)}). Documentos oficiais e acesso ao curso liberados.`
                        : `Scolarité intégralement réglée (${formatMoney(totalPaid)}). Vos attestations officielles et supports de cours sont débloqués.`
                    : lang === 'en'
                      ? `${paidInstallmentsCount}/3 installments confirmed (${formatMoney(totalPaid)}). Course access and enrollment letter are active.`
                      : lang === 'pt'
                        ? `${paidInstallmentsCount}/3 parcelas confirmadas (${formatMoney(totalPaid)}). Acesso ao curso e declaração liberados.`
                        : `${paidInstallmentsCount}/3 tranches confirmées (${formatMoney(totalPaid)}). Votre accès aux cours et vos attestations sont actifs.`
                  : s2Done
                    ? lang === 'en'
                      ? 'Pay in full or in 3 monthly installments by card, bank transfer, or Mobile Money to confirm your seat and generate your official letter.'
                      : lang === 'pt'
                        ? 'Pague à vista ou em 3 parcelas por cartão, transferência ou Mobile Money para confirmar sua vaga e emitir sua declaração oficial.'
                        : 'Réglez comptant ou en 3 tranches (carte, virement ou Mobile Money) pour confirmer votre place et générer votre attestation officielle.'
                    : lang === 'en'
                      ? 'Unlocks as soon as you select your university course.'
                      : lang === 'pt'
                        ? 'Liberado assim que você selecionar seu curso universitário.'
                        : 'Débloqué dès que vous aurez sélectionné votre cours universitaire.',
                meta:
                  s2Done && !s3Done && reservationSecondsLeft !== null && reservationSecondsLeft > 0
                    ? lang === 'en'
                      ? `Seat held for ${formatCountdown(reservationSecondsLeft)}`
                      : lang === 'pt'
                        ? `Vaga reservada por ${formatCountdown(reservationSecondsLeft)}`
                        : `Place réservée : ${formatCountdown(reservationSecondsLeft)}`
                    : undefined,
                state: s3Done ? 'completed' : s2Done ? 'active' : 'pending',
                statusLabel: s3Done
                  ? isFullyPaid
                    ? lang === 'en' ? 'Fully paid' : lang === 'pt' ? 'Quitado' : 'Réglé'
                    : `${paidInstallmentsCount}/3`
                  : s2Done
                    ? lang === 'en' ? 'Payment due' : lang === 'pt' ? 'Aguardando pagamento' : 'En cours'
                    : lang === 'en' ? 'Upcoming' : lang === 'pt' ? 'Em breve' : 'À venir',
                actionLabel: s2Done && !s3Done
                  ? lang === 'en' ? 'Proceed to payment' : lang === 'pt' ? 'Ir para pagamento' : 'Procéder au paiement'
                  : s3Done && !isFullyPaid
                    ? lang === 'en' ? 'Manage installments' : lang === 'pt' ? 'Ver parcelas' : 'Voir mes échéances'
                    : undefined,
                onAction:
                  (s2Done && !s3Done) || (s3Done && !isFullyPaid)
                    ? () => setActiveTab('payments')
                    : undefined,
              },
              {
                num: 4,
                title:
                  lang === 'en'
                    ? 'Classes, Course Materials & Attendance'
                    : lang === 'pt'
                      ? 'Aulas, Materiais e Frequência'
                      : 'Début des cours, supports et assiduité',
                desc: s3Done
                  ? lang === 'en'
                    ? `Live attendance: ${attendanceRate}% (${unjustifiedAbsences} unjustified absence(s)). Maximum allowed by the school: 4 hours.`
                    : lang === 'pt'
                      ? `Frequência atual: ${attendanceRate}% (${unjustifiedAbsences} falta(s) não justificada(s)). Limite máximo definido pela escola: 4 horas.`
                      : `Assiduité actuelle : ${attendanceRate} % (${unjustifiedAbsences} absence(s) non justifiée(s)). Limite maximale définie par l’école : 4 heures.`
                  : lang === 'en'
                    ? 'Access your PDF/audio materials, live class link, and timetable once your first payment is confirmed.'
                    : lang === 'pt'
                      ? 'Acesse seus materiais PDF/áudio, link de aula online e horários assim que o primeiro pagamento for confirmado.'
                      : 'Accédez à vos supports PDF/audio, votre lien de visioconférence et votre emploi du temps dès validation du premier règlement.',
                state: s4Done ? 'completed' : s3Done ? 'active' : 'pending',
                statusLabel: s4Done
                  ? lang === 'en' ? 'Completed' : lang === 'pt' ? 'Concluída' : 'Validée'
                  : s3Done
                    ? lang === 'en' ? 'In progress' : lang === 'pt' ? 'Em andamento' : 'En cours'
                    : lang === 'en' ? 'After payment' : lang === 'pt' ? 'Após pagamento' : 'Après paiement',
                actionLabel: s3Done
                  ? lang === 'en' ? 'Open my course' : lang === 'pt' ? 'Acessar curso' : 'Accéder à mon cours'
                  : undefined,
                onAction: s3Done ? () => setActiveTab('courses') : undefined,
              },
              {
                num: 5,
                title:
                  lang === 'en'
                    ? `Exams & ${levelCodeLabel} Validation`
                    : lang === 'pt'
                      ? `Provas e Validação do ${levelCodeLabel}`
                      : `Examens et validation du niveau ${levelCodeLabel}`,
                desc:
                  avgScore !== null
                    ? lang === 'en'
                      ? `Current average: ${avgScore.toFixed(2)} / 20. Passing threshold defined by the school: 14 / 20.`
                      : lang === 'pt'
                        ? `Média atual: ${avgScore.toFixed(2)} / 20. Nota mínima definida pela escola: 14 / 20.`
                        : `Moyenne actuelle : ${avgScore.toFixed(2)} / 20. Seuil de réussite défini par l’école : 14 / 20.`
                    : lang === 'en'
                      ? 'Regular class assessments. A minimum average of 14/20 defined by the school is required to validate the level.'
                      : lang === 'pt'
                        ? 'Avaliações regulares em aula. Média mínima de 14/20 definida pela escola para validar o nível.'
                        : 'Évaluations régulières en classe. Une moyenne minimale de 14/20 définie par l’école est requise pour valider le niveau.',
                state: s5Done ? 'completed' : s3Done && !s4Done ? 'pending' : 'pending',
                statusLabel: s5Done
                  ? lang === 'en' ? 'Validated' : lang === 'pt' ? 'Validado' : 'Validée'
                  : avgScore !== null
                    ? `${avgScore.toFixed(1)} / 20`
                    : lang === 'en' ? 'Upcoming' : lang === 'pt' ? 'Em breve' : 'À venir',
              },
              {
                num: 6,
                title:
                  lang === 'en'
                    ? `Official Certificate, Visa & Progression to ${nextLevelCode}`
                    : lang === 'pt'
                      ? `Certificado Oficial, Visto e Progressão para ${nextLevelCode}`
                      : `Certificat officiel, visa et passage vers ${nextLevelCode}`,
                desc: s6Done
                  ? lang === 'en'
                    ? `Official certificate issued${latestEnrollment?.certificate_code ? ` (${latestEnrollment.certificate_code})` : ''}. Ready for ${nextLevelCode} or university admission.`
                    : lang === 'pt'
                      ? `Certificado oficial emitido${latestEnrollment?.certificate_code ? ` (${latestEnrollment.certificate_code})` : ''}. Pronto para o ${nextLevelCode} ou ingresso universitário.`
                      : `Certificat officiel délivré${latestEnrollment?.certificate_code ? ` (${latestEnrollment.certificate_code})` : ''}. Vous pouvez poursuivre vers ${nextLevelCode}.`
                  : lang === 'en'
                    ? 'Download your consular enrollment documents and, after validating your exams, your official certificate to continue to the next level.'
                    : lang === 'pt'
                      ? 'Baixe seus documentos consulares de matrícula e, após aprovação nas provas, seu certificado oficial para avançar ao próximo nível.'
                      : 'Téléchargez vos attestations consulaires et, après validation des examens, votre certificat officiel pour poursuivre vers le niveau supérieur.',
                state: s6Done ? 'completed' : hasOfficialDocs || s5Done ? 'active' : 'pending',
                statusLabel: s6Done
                  ? lang === 'en' ? 'Issued' : lang === 'pt' ? 'Emitido' : 'Délivré'
                  : hasOfficialDocs
                    ? lang === 'en' ? 'Documents ready' : lang === 'pt' ? 'Documentos prontos' : 'Documents prêts'
                    : lang === 'en' ? 'Upcoming' : lang === 'pt' ? 'Em breve' : 'À venir',
                actionLabel: hasOfficialDocs || s6Done
                  ? lang === 'en' ? 'View documents' : lang === 'pt' ? 'Ver documentos' : 'Voir mes documents'
                  : undefined,
                onAction: hasOfficialDocs || s6Done ? () => setActiveTab('visa') : undefined,
              },
            ];

            const completedCount = journeySteps.filter((s) => s.state === 'completed').length;
            const progressPercent = Math.round((completedCount / journeySteps.length) * 100);
            const currentStep = journeySteps.find((s) => s.state === 'active') || journeySteps[journeySteps.length - 1];

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* En-tête directement sur le fond */}
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                    {pt.journeyTabTitle}
                  </h2>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.92rem', color: '#475569' }}>
                    {pt.journeyTabLead}
                  </p>
                </div>

                {/* Barre de progression globale façon Coursera */}
                <section
                  style={{
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    padding: '1.25rem 1.5rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      marginBottom: '0.9rem',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                        {completedCount} / {journeySteps.length}{' '}
                        {lang === 'en' ? 'steps completed' : lang === 'pt' ? 'etapas concluídas' : 'étapes validées'}
                        <span style={{ color: '#64748b', fontWeight: 500, marginLeft: '0.5rem' }}>
                          ({progressPercent} %)
                        </span>
                      </div>
                      {currentStep && currentStep.state === 'active' && (
                        <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '3px' }}>
                          {lang === 'en' ? 'Next step:' : lang === 'pt' ? 'Próxima etapa:' : 'Étape en cours :'}{' '}
                          <strong style={{ color: '#0f172a' }}>{currentStep.title}</strong>
                        </div>
                      )}
                    </div>

                    {currentStep?.actionLabel && currentStep.onAction && (
                      <button
                        type="button"
                        onClick={currentStep.onAction}
                        style={{
                          background: '#0056d2',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '0.6rem 1.2rem',
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                        }}
                      >
                        <span>{currentStep.actionLabel}</span>
                        <i className="fa-solid fa-arrow-right" style={{ fontSize: '0.76rem' }}></i>
                      </button>
                    )}
                  </div>

                  <div style={{ height: '8px', borderRadius: '999px', background: '#e2e8f0', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${progressPercent}%`,
                        height: '100%',
                        borderRadius: '999px',
                        background: progressPercent === 100 ? '#059669' : '#0056d2',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                </section>

                {/* Liste unique des 6 étapes séparées par de fins filets (style modules Coursera, zéro carte dans carte) */}
                <section
                  style={{
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                  }}
                >
                  {journeySteps.map((step, idx) => {
                    const isCompleted = step.state === 'completed';
                    const isActive = step.state === 'active';

                    return (
                      <div
                        key={step.num}
                        style={{
                          padding: '1.25rem 1.5rem',
                          borderTop: idx > 0 ? '1px solid #f1f5f9' : 'none',
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '1rem',
                          background: isActive ? '#f8fafc' : '#ffffff',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: '1 1 380px', minWidth: 0 }}>
                          {/* Indicateur d'étape sobre */}
                          <span
                            style={{
                              width: '30px',
                              height: '30px',
                              borderRadius: '50%',
                              flexShrink: 0,
                              marginTop: '1px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              background: isCompleted ? '#059669' : isActive ? '#0056d2' : '#f1f5f9',
                              color: isCompleted || isActive ? '#ffffff' : '#64748b',
                            }}
                          >
                            {isCompleted ? <i className="fa-solid fa-check"></i> : step.num}
                          </span>

                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: step.state === 'pending' ? '#475569' : '#0f172a' }}>
                              {step.title}
                            </div>
                            <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: '#64748b', lineHeight: 1.55 }}>
                              {step.desc}
                            </p>
                            {step.meta && (
                              <div style={{ marginTop: '0.45rem', fontSize: '0.8rem', fontWeight: 600, color: '#b45309', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <i className="fa-regular fa-hourglass-half"></i>
                                <span>{step.meta}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexShrink: 0 }}>
                          <span
                            style={{
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              color: isCompleted ? '#059669' : isActive ? '#0056d2' : '#94a3b8',
                            }}
                          >
                            {step.statusLabel}
                          </span>

                          {step.actionLabel && step.onAction && (
                            <button
                              type="button"
                              onClick={step.onAction}
                              style={{
                                background: isActive ? '#0056d2' : '#ffffff',
                                color: isActive ? '#ffffff' : '#0f172a',
                                border: isActive ? 'none' : '1px solid #cbd5e1',
                                borderRadius: '8px',
                                padding: '0.48rem 0.95rem',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {step.actionLabel}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </section>
              </div>
            );
          })()}

          {/* ONGLET 4 : PAYMENTS — Design épuré type Coursera Checkout */}
          {activeTab === 'payments' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {/* En-tête directement sur le fond (zéro carte conteneur) */}
              <div>
                <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                  {pt.payTabTitle}
                </h2>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.92rem', color: '#475569' }}>
                  {!hasSelectedCourse
                    ? lang === 'en'
                      ? 'Select a program first to view your tuition schedule and unlock payment.'
                      : lang === 'pt'
                        ? 'Selecione um programa primeiro para ver o plano de pagamento.'
                        : 'Sélectionnez d’abord un programme pour consulter votre échéancier et régler votre inscription.'
                    : isFullyPaid && (!serviceFee || serviceFeePaid)
                      ? lang === 'en'
                        ? 'All your registration and tuition fees are fully paid. Your receipts are available below.'
                        : lang === 'pt'
                          ? 'Todas as suas taxas e mensalidades estão quitadas. Seus recibos estão disponíveis abaixo.'
                          : 'Tous vos frais de service et de scolarité sont intégralement réglés. Vos reçus sont disponibles ci-dessous.'
                      : lang === 'en'
                        ? 'Complete your service fee and choose how you would like to pay your tuition.'
                        : lang === 'pt'
                          ? 'Conclua a taxa de serviço e escolha como deseja pagar sua mensalidade.'
                          : 'Réglez vos frais de service et choisissez votre mode de paiement pour la scolarité.'}
                </p>
              </div>

              {!hasSelectedCourse ? (
                <div
                  style={{
                    padding: '2.5rem 1.75rem',
                    borderRadius: '12px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    textAlign: 'center',
                    maxWidth: '520px',
                  }}
                >
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: '#f1f5f9',
                      color: '#334155',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.2rem',
                      margin: '0 auto 1rem',
                    }}
                  >
                    <i className="fa-solid fa-graduation-cap"></i>
                  </div>
                  <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.08rem', fontWeight: 700, color: '#0f172a' }}>
                    {lang === 'en'
                      ? 'Select your course before proceeding to payment'
                      : lang === 'pt'
                        ? 'Selecione seu curso antes de prosseguir para o pagamento'
                        : 'Sélectionnez votre cours avant de procéder au paiement'}
                  </h3>
                  <p style={{ margin: '0 0 1.35rem', fontSize: '0.88rem', color: '#64748b', lineHeight: 1.55 }}>
                    {lang === 'en'
                      ? 'Tuition fees depend on the course and partner university you choose.'
                      : lang === 'pt'
                        ? 'O valor do curso depende da universidade parceira e do programa escolhido.'
                        : 'Le tarif dépend du cours et de l’université partenaire que vous choisissez.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    style={{
                      background: '#0056d2',
                      color: '#ffffff',
                      padding: '0.68rem 1.4rem',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {lang === 'en'
                      ? 'Browse Courses'
                      : lang === 'pt'
                        ? 'Ver Cursos'
                        : 'Choisir mon cours'}
                  </button>
                </div>
              ) : latestEnrollment?.previous_level_approval_status === 'pending' ||
                latestEnrollment?.previous_level_approval_status === 'rejected' ? (
                <div
                  style={{
                    padding: '2.25rem 1.75rem',
                    borderRadius: '12px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    maxWidth: '580px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.85rem' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '10px',
                        background: latestEnrollment.previous_level_approval_status === 'rejected' ? '#fef2f2' : '#fffbeb',
                        color: latestEnrollment.previous_level_approval_status === 'rejected' ? '#dc2626' : '#b45309',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.15rem',
                        flexShrink: 0,
                      }}
                    >
                      <i
                        className={`fa-solid ${latestEnrollment.previous_level_approval_status === 'rejected'
                            ? 'fa-circle-xmark'
                            : 'fa-hourglass-half'
                          }`}
                      ></i>
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700, color: '#0f172a' }}>
                        {latestEnrollment.previous_level_approval_status === 'rejected'
                          ? lang === 'en'
                            ? 'Previous level proof not validated'
                            : lang === 'pt'
                              ? 'Comprovante de nível não validado'
                              : 'Justificatif de niveau précédent non validé'
                          : lang === 'en'
                            ? 'Awaiting school verification'
                            : lang === 'pt'
                              ? 'Aguardando validação da escola'
                              : 'Justificatif en cours de vérification par l’école'}
                      </h3>
                      {selectedCourse && (
                        <div style={{ fontSize: '0.83rem', color: '#64748b', marginTop: '2px' }}>
                          {selectedCourse.title} · {selectedCourse.university_name}
                        </div>
                      )}
                    </div>
                  </div>

                  <p style={{ margin: '0 0 1.15rem', fontSize: '0.88rem', color: '#475569', lineHeight: 1.55 }}>
                    {latestEnrollment.previous_level_approval_status === 'rejected'
                      ? latestEnrollment.previous_level_rejection_reason ||
                      (lang === 'en'
                        ? 'Your submitted document could not be validated. Please upload a clear official certificate or select a lower level.'
                        : lang === 'pt'
                          ? 'Seu documento não pôde ser validado. Envie um novo comprovante ou escolha outro nível.'
                          : 'Votre justificatif n’a pas pu être validé par l’école. Veuillez soumettre un nouveau document ou choisir un autre niveau.')
                      : lang === 'en'
                        ? 'The school is reviewing your previous level certificate. As soon as it is approved, you will be notified and payment will unlock automatically.'
                        : lang === 'pt'
                          ? 'A escola está analisando seu certificado do nível anterior. Assim que for aprovado, você será notificado e o pagamento será liberado.'
                          : 'L’école vérifie actuellement votre justificatif de niveau précédent. Dès validation par l’équipe, vous recevrez une notification et vous pourrez poursuivre vers le paiement.'}
                  </p>

                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    style={{
                      background: '#0056d2',
                      color: '#ffffff',
                      padding: '0.62rem 1.25rem',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {latestEnrollment.previous_level_approval_status === 'rejected'
                      ? lang === 'en' ? 'Submit a new document' : lang === 'pt' ? 'Enviar novo comprovante' : 'Soumettre un nouveau justificatif'
                      : lang === 'en' ? 'Back to courses' : lang === 'pt' ? 'Voltar aos cursos' : 'Retour à Mes Cours'}
                  </button>
                </div>
              ) : (
                (() => {
                  const summaryCover = selectedCourse?.cover_image_url || null;
                  const pendingServiceFee = serviceFee > 0 && !serviceFeePaid ? serviceFee : 0;
                  const fullTuitionDue = remainingAmount > 0 ? remainingAmount : totalPrice;
                  const fullCombinedAmount = Math.round((fullTuitionDue + pendingServiceFee) * 100) / 100;
                  const inst1CombinedAmount = Math.round((inst1Amount + pendingServiceFee) * 100) / 100;

                  const installmentsList = [
                    {
                      key: 'inst1',
                      title: pt.inst1Title,
                      amount: inst1Status === 'paid' ? inst1Amount : inst1CombinedAmount,
                      serviceFeeIncluded: inst1Status === 'paid' ? 0 : pendingServiceFee,
                      status: inst1Status,
                      canPay: inst1Status !== 'paid',
                      dueText:
                        inst1Status === 'paid' && rawInstallments[0]?.paid_at
                          ? `${lang === 'en' ? 'Paid on' : lang === 'pt' ? 'Pago em' : 'Réglée le'} ${rawInstallments[0].paid_at}`
                          : pt.inst1Due,
                      desc:
                        inst1Status !== 'paid' && pendingServiceFee > 0
                          ? lang === 'en'
                            ? `Includes ${formatMoney(pendingServiceFee)} service fee + ${formatMoney(inst1Amount)} tuition (2 separate invoices issued).`
                            : lang === 'pt'
                            ? `Inclui ${formatMoney(pendingServiceFee)} de taxa de serviço + ${formatMoney(inst1Amount)} de mensalidade (2 faturas emitidas).`
                            : `Inclut ${formatMoney(pendingServiceFee)} de frais de service + ${formatMoney(inst1Amount)} de scolarité (2 factures distinctes délivrées).`
                          : pt.inst1Desc,
                      actionLabel:
                        inst1Status !== 'paid' && pendingServiceFee > 0
                          ? lang === 'en'
                            ? `Pay ${formatMoney(inst1CombinedAmount)}`
                            : lang === 'pt'
                            ? `Pagar ${formatMoney(inst1CombinedAmount)}`
                            : `Payer ${formatMoney(inst1CombinedAmount)}`
                          : payInst1ActionText,
                    },
                    {
                      key: 'inst2',
                      title: pt.inst2Title,
                      amount: inst2Amount,
                      serviceFeeIncluded: 0,
                      status: inst2Status,
                      canPay: inst1Status === 'paid' && inst2Status !== 'paid',
                      dueText: pt.inst2Due,
                      desc: pt.inst2Desc,
                      actionLabel:
                        lang === 'en'
                          ? `Pay ${formatMoney(inst2Amount)}`
                          : lang === 'pt'
                            ? `Pagar ${formatMoney(inst2Amount)}`
                            : `Payer ${formatMoney(inst2Amount)}`,
                    },
                    {
                      key: 'inst3',
                      title: pt.inst3Title,
                      amount: inst3Amount,
                      serviceFeeIncluded: 0,
                      status: inst3Status,
                      canPay: inst2Status === 'paid' && inst3Status !== 'paid',
                      dueText: pt.inst3Due,
                      desc:
                        lang === 'en'
                          ? `Final balance for ${formationTitle}.`
                          : lang === 'pt'
                            ? `Saldo final do curso ${formationTitle}.`
                            : `Solde final de la formation ${formationTitle}.`,
                      actionLabel:
                        lang === 'en'
                          ? `Pay ${formatMoney(inst3Amount)}`
                          : lang === 'pt'
                            ? `Pagar ${formatMoney(inst3Amount)}`
                            : `Payer ${formatMoney(inst3Amount)}`,
                    },
                  ];

                  return (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '1.5rem',
                        alignItems: 'flex-start',
                      }}
                    >
                      {/* COLONNE PRINCIPALE : Règlement unique combiné (Frais de service + Scolarité -> 2 factures) */}
                      <div style={{ flex: '1 1 500px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {/* Règlement unique : Frais de service + Scolarité */}
                        <section
                          style={{
                            background: '#ffffff',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                            padding: '1.35rem 1.5rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                              {pendingServiceFee > 0
                                ? lang === 'en'
                                  ? 'Registration & Tuition Payment'
                                  : lang === 'pt'
                                  ? 'Pagamento de Matrícula e Mensalidade'
                                  : 'Règlement inscription et scolarité'
                                : lang === 'en'
                                ? 'Tuition Payment'
                                : lang === 'pt'
                                ? 'Mensalidades / Ensino'
                                : 'Frais de scolarité'}
                            </h3>
                            {serviceFee > 0 && serviceFeePaid && (
                              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#059669' }}>
                                <i className="fa-solid fa-circle-check" style={{ marginRight: '4px' }}></i>
                                {lang === 'en' ? 'Service fees paid' : lang === 'pt' ? 'Taxa de serviço paga' : 'Frais de service payés'}
                              </span>
                            )}
                          </div>
                          <p style={{ margin: '0 0 1.1rem', fontSize: '0.84rem', color: '#64748b' }}>
                            {pendingServiceFee > 0
                              ? lang === 'en'
                                ? `Service fees (${formatMoney(pendingServiceFee)}) and tuition are paid together in a single payment. Two separate invoices will be generated automatically.`
                                : lang === 'pt'
                                ? `A taxa de serviço (${formatMoney(pendingServiceFee)}) e a mensalidade são pagas juntas em um único pagamento. Duas faturas separadas serão emitidas.`
                                : `Les frais de service (${formatMoney(pendingServiceFee)}) et la scolarité sont réglés ensemble en un seul paiement. Deux factures distinctes sont générées automatiquement.`
                              : pt.payModeLabel}
                          </p>

                          {/* Sélecteur sobre style Coursera (boutons radio neutres) */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                            <button
                              type="button"
                              disabled={lockedPlan === 'installments'}
                              onClick={() => {
                                if (lockedPlan !== 'installments') setPaymentPlanChoice('full');
                              }}
                              style={{
                                textAlign: 'left',
                                padding: '0.95rem 1.05rem',
                                borderRadius: '10px',
                                border: effectivePaymentPlan === 'full' ? '1.5px solid #0056d2' : '1px solid #e2e8f0',
                                background: lockedPlan === 'installments' ? '#f8fafc' : '#ffffff',
                                opacity: lockedPlan === 'installments' ? 0.5 : 1,
                                cursor: lockedPlan === 'installments' ? 'not-allowed' : 'pointer',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.3rem' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>
                                  <span
                                    style={{
                                      width: '16px',
                                      height: '16px',
                                      borderRadius: '50%',
                                      border: effectivePaymentPlan === 'full' ? '5px solid #0056d2' : '1.5px solid #94a3b8',
                                      display: 'inline-block',
                                      flexShrink: 0,
                                    }}
                                  ></span>
                                  {pt.payModeFullTitle}
                                </span>
                              </div>
                              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', paddingLeft: '1.5rem' }}>
                                {formatMoney(fullCombinedAmount)}
                              </div>
                              <div style={{ fontSize: '0.77rem', color: '#64748b', marginTop: '0.2rem', paddingLeft: '1.5rem' }}>
                                {pt.payModeFullSub}
                              </div>
                            </button>

                            <button
                              type="button"
                              disabled={lockedPlan === 'full'}
                              onClick={() => {
                                if (lockedPlan !== 'full') setPaymentPlanChoice('installments');
                              }}
                              style={{
                                textAlign: 'left',
                                padding: '0.95rem 1.05rem',
                                borderRadius: '10px',
                                border: effectivePaymentPlan === 'installments' ? '1.5px solid #0056d2' : '1px solid #e2e8f0',
                                background: lockedPlan === 'full' ? '#f8fafc' : '#ffffff',
                                opacity: lockedPlan === 'full' ? 0.5 : 1,
                                cursor: lockedPlan === 'full' ? 'not-allowed' : 'pointer',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.3rem' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>
                                  <span
                                    style={{
                                      width: '16px',
                                      height: '16px',
                                      borderRadius: '50%',
                                      border: effectivePaymentPlan === 'installments' ? '5px solid #0056d2' : '1.5px solid #94a3b8',
                                      display: 'inline-block',
                                      flexShrink: 0,
                                    }}
                                  ></span>
                                  {pt.payModeSplitTitle}
                                </span>
                              </div>
                              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0f172a', paddingLeft: '1.5rem' }}>
                                {formatMoney(inst1CombinedAmount, currencyCode, false)} + {formatMoney(inst2Amount, currencyCode, false)} + {formatMoney(inst3Amount, currencyCode, false)}
                              </div>
                              <div style={{ fontSize: '0.77rem', color: '#64748b', marginTop: '0.2rem', paddingLeft: '1.5rem' }}>
                                {pt.payModeSplitSub}
                              </div>
                            </button>
                          </div>

                          {/* Contenu selon le mode choisi (lignes séparées par hairlines, ZÉRO carte imbriquée) */}
                          {effectivePaymentPlan === 'full' ? (
                            <div style={{ paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                                <div>
                                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a' }}>
                                    {pt.fullCardTitle}
                                  </div>
                                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                                    {pendingServiceFee > 0 && !isFullyPaid
                                      ? lang === 'en'
                                        ? `Includes ${formatMoney(pendingServiceFee)} service fee + ${formatMoney(fullTuitionDue)} tuition (2 separate invoices generated).`
                                        : lang === 'pt'
                                        ? `Inclui ${formatMoney(pendingServiceFee)} de taxa de serviço + ${formatMoney(fullTuitionDue)} de mensalidade (2 faturas emitidas).`
                                        : `Inclut ${formatMoney(pendingServiceFee)} de frais de service + ${formatMoney(fullTuitionDue)} de scolarité (2 factures distinctes délivrées).`
                                      : hasPaidAtLeastOne && !isFullyPaid
                                      ? `${lang === 'en' ? 'Already paid:' : lang === 'pt' ? 'Já pago:' : 'Déjà payé :'} ${formatMoney(totalPaid)} · ${lang === 'en' ? 'Remaining balance' : lang === 'pt' ? 'Saldo restante' : 'Solde restant'}`
                                      : pt.fullCardDesc}
                                  </div>
                                </div>
                                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: isFullyPaid && pendingServiceFee === 0 ? '#059669' : '#0f172a' }}>
                                  {isFullyPaid && pendingServiceFee === 0 ? formatMoney(totalPrice) : formatMoney(fullCombinedAmount)}
                                </div>
                              </div>

                              {isFullyPaid && pendingServiceFee === 0 ? (
                                <div style={{ marginTop: '1rem', fontSize: '0.88rem', fontWeight: 700, color: '#059669' }}>
                                  <i className="fa-solid fa-circle-check" style={{ marginRight: '6px' }}></i>
                                  {lang === 'en' ? 'Fully Paid' : lang === 'pt' ? 'Totalmente Pago' : 'Scolarité intégralement réglée'}
                                </div>
                              ) : (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.1rem' }}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openAltPaymentModal(
                                        fullCombinedAmount,
                                        `${pt.fullCardTitle} — ${formationTitle}`,
                                        currencyCode,
                                        pendingServiceFee > 0 ? 'combined_initial' : 'level_fee',
                                        pendingServiceFee
                                      )
                                    }
                                    style={{
                                      background: 'transparent',
                                      border: 'none',
                                      padding: '0.4rem 0.2rem',
                                      fontSize: '0.82rem',
                                      fontWeight: 600,
                                      color: '#475569',
                                      cursor: 'pointer',
                                      textDecoration: 'underline',
                                    }}
                                  >
                                    {altMethodLabel}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isProcessingStripe}
                                    onClick={() =>
                                      handleStripePayment(
                                        fullCombinedAmount,
                                        `${pt.fullCardTitle} — ${formationTitle}`,
                                        currencyCode,
                                        pendingServiceFee > 0 ? 'combined_initial' : 'level_fee',
                                        pendingServiceFee
                                      )
                                    }
                                    style={{
                                      background: '#0056d2',
                                      color: '#ffffff',
                                      border: 'none',
                                      borderRadius: '8px',
                                      padding: '0.65rem 1.35rem',
                                      fontSize: '0.86rem',
                                      fontWeight: 700,
                                      cursor: isProcessingStripe ? 'default' : 'pointer',
                                    }}
                                  >
                                    {isProcessingStripe
                                      ? pt.stripeLoading
                                      : lang === 'en'
                                      ? `Pay ${formatMoney(fullCombinedAmount)}`
                                      : lang === 'pt'
                                      ? `Pagar ${formatMoney(fullCombinedAmount)}`
                                      : `Payer ${formatMoney(fullCombinedAmount)}`}
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div style={{ borderTop: '1px solid #f1f5f9' }}>
                              {installmentsList.map((inst, idx) => (
                                <div
                                  key={inst.key}
                                  style={{
                                    padding: '1rem 0',
                                    borderBottom: idx < installmentsList.length - 1 ? '1px solid #f1f5f9' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    flexWrap: 'wrap',
                                    gap: '0.85rem',
                                  }}
                                >
                                  <div style={{ flex: '1 1 240px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                                      <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{inst.title}</strong>
                                      <span
                                        style={{
                                          fontSize: '0.76rem',
                                          fontWeight: 600,
                                          color:
                                            inst.status === 'paid'
                                              ? '#059669'
                                              : inst.canPay
                                                ? '#0056d2'
                                                : '#94a3b8',
                                        }}
                                      >
                                        {inst.status === 'paid'
                                          ? lang === 'en'
                                            ? '✓ Paid'
                                            : lang === 'pt'
                                              ? '✓ Pago'
                                              : '✓ Payée'
                                          : inst.canPay
                                            ? pt.inst1Badge
                                            : pt.j5Tag}
                                      </span>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                                      {inst.dueText} · {inst.desc}
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '1.08rem', fontWeight: 800, color: inst.status === 'paid' ? '#059669' : '#0f172a' }}>
                                      {formatMoney(inst.amount)}
                                    </span>

                                    {inst.canPay && (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            openAltPaymentModal(
                                              inst.amount,
                                              `${inst.title} — ${formationTitle}`,
                                              currencyCode,
                                              inst.serviceFeeIncluded > 0 ? 'combined_initial' : 'level_fee',
                                              inst.serviceFeeIncluded
                                            )
                                          }
                                          style={{
                                            background: 'transparent',
                                            border: 'none',
                                            padding: '0.35rem 0.15rem',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            color: '#475569',
                                            cursor: 'pointer',
                                            textDecoration: 'underline',
                                          }}
                                        >
                                          {altMethodLabel}
                                        </button>
                                        <button
                                          type="button"
                                          disabled={isProcessingStripe}
                                          onClick={() =>
                                            handleStripePayment(
                                              inst.amount,
                                              `${inst.title} — ${formationTitle}`,
                                              currencyCode,
                                              inst.serviceFeeIncluded > 0 ? 'combined_initial' : 'level_fee',
                                              inst.serviceFeeIncluded
                                            )
                                          }
                                          style={{
                                            background: '#0056d2',
                                            color: '#ffffff',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '0.56rem 1.1rem',
                                            fontSize: '0.83rem',
                                            fontWeight: 700,
                                            cursor: isProcessingStripe ? 'default' : 'pointer',
                                            whiteSpace: 'nowrap',
                                          }}
                                        >
                                          {isProcessingStripe ? pt.stripeLoading : inst.actionLabel}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}

                              {/* Note discrète sur le règlement de l'école (sans bandeau rouge agressif) */}
                              <p style={{ margin: '0.85rem 0 0', fontSize: '0.78rem', color: '#64748b', lineHeight: 1.5 }}>
                                <i className="fa-solid fa-circle-info" style={{ marginRight: '6px', color: '#94a3b8' }}></i>
                                {pt.payWarning}
                              </p>
                            </div>
                          )}
                        </section>

                        {/* Suivi des paiements Mobile Money en cours (masqué si tout est déjà intégralement soldé) */}
                        {!(isFullyPaid && (!serviceFee || serviceFeePaid)) &&
                          latestEnrollment?.pending_mobile_money_payments &&
                          latestEnrollment.pending_mobile_money_payments.length > 0 && (
                            <section
                              style={{
                                background: '#ffffff',
                                borderRadius: '12px',
                                border: '1px solid #e2e8f0',
                                padding: '1.25rem 1.5rem',
                              }}
                            >
                              <h4 style={{ fontSize: '0.94rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.75rem' }}>
                                {lang === 'en'
                                  ? 'Pending Mobile Money Transactions (Moov / Mixx)'
                                  : lang === 'pt'
                                    ? 'Pagamentos Mobile Money em acompanhamento'
                                    : 'Suivi de vos paiements Mobile Money (Moov / Mixx)'}
                              </h4>
                              <div>
                                {latestEnrollment.pending_mobile_money_payments.map((mp, idx) => {
                                  const isRejected = mp.status === 'failed';
                                  const isUnderReview = mp.status === 'awaiting_confirmation';
                                  return (
                                    <div
                                      key={mp.id}
                                      style={{
                                        padding: '0.75rem 0',
                                        borderTop: idx > 0 ? '1px solid #f1f5f9' : 'none',
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: '0.75rem',
                                      }}
                                    >
                                      <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                                          <strong style={{ fontFamily: '"Courier New", monospace', fontSize: '0.86rem', color: '#0f172a' }}>
                                            {mp.reference}
                                          </strong>
                                          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: isRejected ? '#dc2626' : isUnderReview ? '#d97706' : '#0056d2' }}>
                                            {isRejected
                                              ? lang === 'en' ? 'Not validated' : lang === 'pt' ? 'Não validado' : 'Non validé'
                                              : isUnderReview
                                                ? lang === 'en' ? 'Under review' : lang === 'pt' ? 'Em verificação' : 'Vérification en cours'
                                                : lang === 'en' ? 'Pending' : lang === 'pt' ? 'Pendente' : 'En attente'}
                                          </span>
                                          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                                            {Math.round(mp.amount).toLocaleString('fr-FR')} FCFA
                                          </span>
                                        </div>
                                        {mp.rejection_reason && (
                                          <div style={{ fontSize: '0.78rem', color: '#dc2626', marginTop: '0.2rem' }}>
                                            {mp.rejection_reason}
                                          </div>
                                        )}
                                      </div>

                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <button
                                          type="button"
                                          disabled={verifyingMmRef === mp.reference}
                                          onClick={() => handleVerifyMobileMoney(mp.reference)}
                                          style={{
                                            padding: '0.42rem 0.8rem',
                                            borderRadius: '8px',
                                            border: '1px solid #cbd5e1',
                                            background: '#ffffff',
                                            color: '#0f172a',
                                            fontSize: '0.78rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                          }}
                                        >
                                          {verifyingMmRef === mp.reference
                                            ? '...'
                                            : lang === 'en' ? 'Check status' : lang === 'pt' ? 'Verificar status' : 'Vérifier'}
                                        </button>
                                        <a
                                          href={mp.checkout_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          style={{
                                            padding: '0.42rem 0.8rem',
                                            borderRadius: '8px',
                                            background: isRejected ? '#dc2626' : '#0056d2',
                                            color: '#ffffff',
                                            fontSize: '0.78rem',
                                            fontWeight: 600,
                                            textDecoration: 'none',
                                          }}
                                        >
                                          {isRejected
                                            ? lang === 'en' ? 'Retry' : lang === 'pt' ? 'Tentar novamente' : 'Relancer'
                                            : lang === 'en' ? 'Open payment' : lang === 'pt' ? 'Abrir pagamento' : 'Finaliser / Reçu'}
                                        </a>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </section>
                          )}

                        {/* Historique des paiements confirmés */}
                        {latestEnrollment?.payments && latestEnrollment.payments.length > 0 && (
                          <section
                            style={{
                              background: '#ffffff',
                              borderRadius: '12px',
                              border: '1px solid #e2e8f0',
                              padding: '1.25rem 1.5rem',
                            }}
                          >
                            <h4 style={{ fontSize: '0.94rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.75rem' }}>
                              {lang === 'en' ? 'Confirmed Payments' : lang === 'pt' ? 'Pagamentos Confirmados' : 'Historique des paiements'}
                            </h4>
                            <div>
                              {latestEnrollment.payments.map((p, idx) => {
                                const isServiceFeePayment = p.purpose === 'service_fee';
                                const tuitionIdx = latestEnrollment.payments!
                                  .slice(0, idx + 1)
                                  .filter((item) => item.purpose !== 'service_fee').length;
                                const purposeLabel = isServiceFeePayment
                                  ? lang === 'en'
                                    ? 'Service & Registration Fees'
                                    : lang === 'pt'
                                      ? 'Taxa de Serviço & Matrícula'
                                      : 'Frais de Service & Démarches'
                                  : `${formationTitle} — ${confirmedPaymentsList.length === 1 && p.amount >= totalPrice - 0.5
                                    ? lang === 'en'
                                      ? 'Full Tuition'
                                      : lang === 'pt'
                                        ? 'Mensalidade Integral'
                                        : 'Scolarité Complète'
                                    : `${lang === 'en' ? 'Installment' : lang === 'pt' ? 'Parcela' : 'Tranche'} ${tuitionIdx}`
                                  }`;

                                return (
                                  <div
                                    key={p.id}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      flexWrap: 'wrap',
                                      gap: '0.65rem',
                                      fontSize: '0.84rem',
                                      padding: '0.75rem 0',
                                      borderTop: idx > 0 ? '1px solid #f1f5f9' : 'none',
                                    }}
                                  >
                                    <div>
                                      <strong style={{ color: '#0f172a' }}>{formatMoney(p.amount, p.currency)}</strong>
                                      <span style={{ color: '#64748b', marginLeft: '0.5rem' }}>
                                        {isServiceFeePayment
                                          ? lang === 'en' ? 'Service Fees' : lang === 'pt' ? 'Taxa de Serviço' : 'Frais de service'
                                          : lang === 'en' ? 'Tuition' : lang === 'pt' ? 'Scolaridade' : 'Scolarité'}
                                        {' · '}
                                        {p.method === 'bank_transfer' ? 'Virement bancaire' : 'Carte bancaire'}
                                      </span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', color: '#64748b', fontSize: '0.8rem' }}>
                                      <span>
                                        {p.confirmed_at || 'Confirmé'} · <span style={{ color: '#059669', fontWeight: 600 }}>Encaissé</span>
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          openOfficialReceipt(
                                            {
                                              receiptNumber: `REC-${new Date().getFullYear()}-${String(p.id).padStart(5, '0')}`,
                                              date: p.confirmed_at || new Date().toLocaleDateString('fr-FR'),
                                              studentName: fullName,
                                              studentPhone: user?.profile?.phone || '',
                                              studentEmail: user?.email || '',
                                              amountFormatted: formatMoney(p.amount, p.currency),
                                              amountNumber: Number(p.amount),
                                              currency: p.currency,
                                              paymentMethod: p.method,
                                              gatewayReference: p.gateway_reference,
                                              purpose: purposeLabel,
                                            },
                                            siteSettings,
                                            lang
                                          )
                                        }
                                        style={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '5px',
                                          padding: '0.35rem 0.7rem',
                                          borderRadius: '8px',
                                          border: '1px solid #cbd5e1',
                                          background: '#ffffff',
                                          color: '#0f172a',
                                          fontWeight: 600,
                                          fontSize: '0.76rem',
                                          cursor: 'pointer',
                                        }}
                                      >
                                        <i className="fa-solid fa-file-arrow-down" style={{ color: '#0056d2' }}></i>
                                        <span>{lang === 'en' ? 'Receipt' : lang === 'pt' ? 'Recibo' : 'Reçu'}</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </section>
                        )}

                        {/* Note virement bancaire directement sur le fond (masquée si tout est déjà soldé) */}
                        {!(isFullyPaid && (!serviceFee || serviceFeePaid)) && (
                          <div style={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.55, padding: '0 0.25rem' }}>
                            <strong style={{ color: '#334155', display: 'block', marginBottom: '0.2rem' }}>{pt.wireTitle}</strong>
                            {pt.wireDesc}
                          </div>
                        )}
                      </div>

                      {/* COLONNE DROITE : Récapitulatif du programme façon Coursera Checkout */}
                      {selectedCourse && (
                        <aside
                          style={{
                            flex: '0 1 340px',
                            width: '100%',
                            background: '#ffffff',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                            overflow: 'hidden',
                            position: 'sticky',
                            top: '1.25rem',
                          }}
                        >
                          <div
                            style={{
                              height: '136px',
                              background: summaryCover ? '#f1f5f9' : '#ffffff',
                              borderBottom: '1px solid #f1f5f9',
                              overflow: 'hidden',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <img
                              src={summaryCover || '/images/default-course-cover.jpg'}
                              alt={selectedCourse.title}
                              style={
                                summaryCover
                                  ? { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }
                                  : { width: '104px', height: '104px', objectFit: 'contain', display: 'block' }
                              }
                            />
                          </div>

                          <div style={{ padding: '1.15rem 1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.4rem' }}>
                              <span
                                style={{
                                  width: '20px',
                                  height: '20px',
                                  borderRadius: '5px',
                                  background: '#f1f5f9',
                                  color: '#334155',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.65rem',
                                  flexShrink: 0,
                                }}
                              >
                                <i className="fa-solid fa-building-columns"></i>
                              </span>
                              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>
                                {selectedCourse.university_name}
                              </span>
                            </div>

                            <h3 style={{ margin: '0 0 0.35rem', fontSize: '1rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.35 }}>
                              {selectedCourse.title}
                            </h3>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                              {selectedCourse.region}
                              {selectedCourse.duration_label ? ` · ${selectedCourse.duration_label}` : ''}
                            </div>

                            {!hasPaidAtLeastOne && reservationSecondsLeft !== null && reservationSecondsLeft > 0 && (
                              <div style={{ marginTop: '0.75rem', fontSize: '0.79rem', color: '#b45309', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <i className="fa-regular fa-hourglass-half"></i>
                                <span>
                                  {lang === 'en'
                                    ? `Seat held for ${formatCountdown(reservationSecondsLeft)}`
                                    : lang === 'pt'
                                      ? `Vaga reservada por ${formatCountdown(reservationSecondsLeft)}`
                                      : `Place réservée : ${formatCountdown(reservationSecondsLeft)}`}
                                </span>
                              </div>
                            )}

                            <div
                              style={{
                                marginTop: '1rem',
                                paddingTop: '0.9rem',
                                borderTop: '1px solid #f1f5f9',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.5rem',
                                fontSize: '0.84rem',
                              }}
                            >
                              {serviceFee > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                                  <span>{lang === 'en' ? 'Service fees' : lang === 'pt' ? 'Taxa de serviço' : 'Frais de service'}</span>
                                  <span style={{ fontWeight: 600, color: serviceFeePaid ? '#059669' : '#0f172a' }}>
                                    {serviceFeePaid ? '✓ Payé' : formatMoney(serviceFee)}
                                  </span>
                                </div>
                              )}
                              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                                <span>{lang === 'en' ? 'Tuition' : lang === 'pt' ? 'Mensalidade' : 'Scolarité'}</span>
                                <span style={{ fontWeight: 600, color: '#0f172a' }}>{formatMoney(totalPrice)}</span>
                              </div>
                              {totalPaid > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
                                  <span>{lang === 'en' ? 'Already paid' : lang === 'pt' ? 'Já pago' : 'Déjà réglé'}</span>
                                  <span style={{ fontWeight: 600 }}>- {formatMoney(totalPaid)}</span>
                                </div>
                              )}
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  paddingTop: '0.6rem',
                                  marginTop: '0.25rem',
                                  borderTop: '1px solid #f1f5f9',
                                  fontSize: '0.96rem',
                                  fontWeight: 800,
                                  color: '#0f172a',
                                }}
                              >
                                <span>{lang === 'en' ? 'Balance due' : lang === 'pt' ? 'Saldo restante' : 'Reste à régler'}</span>
                                <span>
                                  {formatMoney(
                                    (serviceFeePaid ? 0 : serviceFee) +
                                    (isFullyPaid ? 0 : remainingAmount > 0 ? remainingAmount : totalPrice)
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        </aside>
                      )}
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* ONGLET 5 : COURSES — Design épuré inspiré Coursera */}
          {activeTab === 'courses' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* En-tête directement sur le fond de page (pas de carte autour) */}
              <div>
                <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                  {pt.coursesTabTitle}
                </h2>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.92rem', color: '#475569' }}>
                  {selectedCourse
                    ? lang === 'en'
                      ? 'Your program is reserved. Proceed to payment to unlock your course materials.'
                      : lang === 'pt'
                        ? 'Seu programa está reservado. Prossiga para o pagamento para liberar os materiais.'
                        : 'Votre programme est réservé. Passez au paiement pour débloquer vos supports de cours.'
                    : lang === 'en'
                      ? 'Choose a Portuguese program at your university or another Brazilian partner university to unlock payment.'
                      : lang === 'pt'
                        ? 'Escolha um programa de português na sua universidade ou em outra universidade parceira para liberar o pagamento.'
                        : 'Choisissez un programme de portugais dans votre université ou dans une autre université partenaire pour débloquer le paiement.'}
                </p>

                {/* Barre de résumé uniquement quand un cours est déjà sélectionné */}
                {selectedCourse && (
                  <div
                    style={{
                      marginTop: '1rem',
                      padding: '1rem 1.25rem',
                      borderRadius: '12px',
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '10px',
                          background:
                            latestEnrollment?.previous_level_approval_status === 'rejected'
                              ? '#fef2f2'
                              : latestEnrollment?.previous_level_approval_status === 'pending'
                                ? '#fffbeb'
                                : '#ecfdf5',
                          color:
                            latestEnrollment?.previous_level_approval_status === 'rejected'
                              ? '#dc2626'
                              : latestEnrollment?.previous_level_approval_status === 'pending'
                                ? '#b45309'
                                : '#059669',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.05rem',
                          flexShrink: 0,
                        }}
                      >
                        <i
                          className={`fa-solid ${latestEnrollment?.previous_level_approval_status === 'rejected'
                              ? 'fa-circle-xmark'
                              : latestEnrollment?.previous_level_approval_status === 'pending'
                                ? 'fa-hourglass-half'
                                : 'fa-circle-check'
                            }`}
                        ></i>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#0f172a' }}>
                          {selectedCourse.title}
                        </div>
                        <div style={{ fontSize: '0.83rem', color: '#64748b', marginTop: '2px' }}>
                          {selectedCourse.university_name} · {selectedCourse.region} ·{' '}
                          <strong style={{ color: '#0f172a' }}>{formatMoney(selectedCourse.price, selectedCourse.currency)}</strong>
                        </div>
                        {latestEnrollment?.previous_level_approval_status === 'pending' && (
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#b45309', marginTop: '4px' }}>
                            {lang === 'en'
                              ? 'Pending verification of your previous level certificate by the school.'
                              : lang === 'pt'
                                ? 'Aguardando verificação do seu comprovante de nível pela escola.'
                                : 'En attente de validation de votre justificatif de niveau précédent par l’école.'}
                          </div>
                        )}
                        {latestEnrollment?.previous_level_approval_status === 'rejected' && (
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#dc2626', marginTop: '4px' }}>
                            {lang === 'en' ? 'Proof rejected:' : lang === 'pt' ? 'Comprovante recusado:' : 'Justificatif refusé :'}{' '}
                            {latestEnrollment.previous_level_rejection_reason || ''}
                          </div>
                        )}
                      </div>
                    </div>
                    {latestEnrollment?.previous_level_approval_status === 'pending' ? (
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#b45309' }}>
                        {lang === 'en' ? 'Awaiting validation' : lang === 'pt' ? 'Aguardando validação' : 'Validation en cours'}
                      </span>
                    ) : latestEnrollment?.previous_level_approval_status === 'rejected' ? (
                      <button
                        type="button"
                        onClick={() => {
                          const reqPrev = getRequiredPreviousLevel(latestEnrollment?.level_code) || 'A1';
                          setProofFile(null);
                          setProofModalCourse({
                            id: selectedCourse.id,
                            title: selectedCourse.title,
                            university_name: selectedCourse.university_name,
                            level_code: latestEnrollment?.level_code,
                            requiredPrevLevel: reqPrev,
                            confirmSwitch: false,
                          });
                        }}
                        style={{
                          background: '#0056d2',
                          color: '#ffffff',
                          padding: '0.6rem 1.15rem',
                          borderRadius: '8px',
                          fontWeight: 700,
                          fontSize: '0.84rem',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'en' ? 'Upload new proof' : lang === 'pt' ? 'Enviar novo comprovante' : 'Renvoyer un justificatif'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('payments')}
                        style={{
                          background: '#0056d2',
                          color: '#ffffff',
                          padding: '0.62rem 1.25rem',
                          borderRadius: '8px',
                          fontWeight: 700,
                          fontSize: '0.86rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <span>
                          {lang === 'en' ? 'Proceed to Payment' : lang === 'pt' ? 'Ir para Pagamento' : 'Aller au paiement'}
                        </span>
                        <i className="fa-solid fa-arrow-right" style={{ fontSize: '0.78rem' }}></i>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {(() => {
                const targetUniFullName =
                  latestEnrollment?.target_university_name ||
                  (universityCourses.length > 0 ? universityCourses[0].university_name : null);

                const renderCourseraCard = (
                  course: (typeof universityCourses)[number]
                ) => {
                  const isPicked = selectedCourse?.id === course.id;
                  const isFull =
                    course.remaining_seats !== null &&
                    course.remaining_seats !== undefined &&
                    course.remaining_seats <= 0 &&
                    !isPicked;
                  const coverUrl = course.cover_image_url || null;

                  return (
                    <article
                      key={course.id}
                      style={{
                        background: '#ffffff',
                        borderRadius: '12px',
                        border: isPicked ? '1.5px solid #059669' : '1px solid #e2e8f0',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
                        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 10px 24px rgba(15, 23, 42, 0.09)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(15, 23, 42, 0.05)';
                      }}
                    >
                      {/* Image de couverture définie par l'administrateur ou image par défaut */}
                      <div
                        style={{
                          position: 'relative',
                          height: '148px',
                          background: coverUrl ? '#f1f5f9' : '#ffffff',
                          borderBottom: '1px solid #f1f5f9',
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img
                          src={coverUrl || '/images/default-course-cover.jpg'}
                          alt={course.title}
                          loading="lazy"
                          style={
                            coverUrl
                              ? { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }
                              : { width: '112px', height: '112px', objectFit: 'contain', display: 'block' }
                          }
                        />
                        {(() => {
                          const isOnline = course.study_mode === 'remote_home_country';
                          const modeLabel = isOnline
                            ? lang === 'en' || lang === 'pt'
                              ? 'Online'
                              : 'En ligne'
                            : lang === 'en'
                              ? 'In-Person'
                              : lang === 'pt'
                                ? 'Presencial'
                                : 'Présentiel';
                          return (
                            <span
                              style={{
                                position: 'absolute',
                                top: '10px',
                                left: '10px',
                                background: isOnline ? 'rgba(37, 99, 235, 0.9)' : 'rgba(5, 150, 105, 0.9)',
                                backdropFilter: 'blur(4px)',
                                color: '#ffffff',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                padding: '0.22rem 0.55rem',
                                borderRadius: '6px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              <i
                                className={`fa-solid ${isOnline ? 'fa-laptop' : 'fa-building-columns'}`}
                                style={{ fontSize: '0.68rem' }}
                              ></i>
                              <span>{modeLabel}</span>
                            </span>
                          );
                        })()}
                        {course.level_code && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '10px',
                              right: '10px',
                              background: 'rgba(15, 23, 42, 0.78)',
                              backdropFilter: 'blur(4px)',
                              color: '#ffffff',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              padding: '0.22rem 0.55rem',
                              borderRadius: '6px',
                            }}
                          >
                            {course.level_code}
                          </span>
                        )}
                      </div>

                      {/* Corps de la carte */}
                      <div style={{ padding: '1rem 1.15rem 1.15rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        {/* Université partenaire (icône + nom complet) */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.55rem' }}>
                          <span
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '5px',
                              background: '#f1f5f9',
                              border: '1px solid #e2e8f0',
                              color: '#334155',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.68rem',
                              flexShrink: 0,
                            }}
                          >
                            <i className="fa-solid fa-building-columns"></i>
                          </span>
                          <span
                            style={{
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              color: '#475569',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                            title={course.university_name}
                          >
                            {course.university_name}
                          </span>
                        </div>

                        {/* Titre du cours */}
                        <h4
                          style={{
                            margin: '0 0 0.45rem',
                            fontSize: '1rem',
                            fontWeight: 700,
                            color: '#0f172a',
                            lineHeight: 1.35,
                          }}
                        >
                          {course.title}
                        </h4>

                        {/* Description concise (2 lignes max) */}
                        {course.description && (
                          <p
                            style={{
                              margin: '0 0 0.85rem',
                              fontSize: '0.82rem',
                              color: '#64748b',
                              lineHeight: 1.48,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {course.description}
                          </p>
                        )}

                        {/* Métadonnées discrètes en bas du corps */}
                        <div
                          style={{
                            marginTop: 'auto',
                            paddingTop: '0.6rem',
                            fontSize: '0.78rem',
                            color: '#64748b',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.25rem',
                          }}
                        >
                          <div>
                            {course.region}
                            {course.duration_label ? ` · ${course.duration_label}` : ''}
                          </div>
                          {(course.start_date || (course.remaining_seats !== null && course.remaining_seats !== undefined)) && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                              {course.start_date && (
                                <span>
                                  {lang === 'en' ? 'Starts' : lang === 'pt' ? 'Início' : 'Rentrée'} {course.start_date}
                                </span>
                              )}
                              {course.start_date && course.remaining_seats !== null && course.remaining_seats !== undefined && (
                                <span>·</span>
                              )}
                              {course.remaining_seats !== null && course.remaining_seats !== undefined && (
                                <span
                                  style={{
                                    color: isFull ? '#dc2626' : course.remaining_seats <= 3 ? '#d97706' : '#059669',
                                    fontWeight: 600,
                                  }}
                                >
                                  {isFull
                                    ? lang === 'en'
                                      ? 'Full'
                                      : lang === 'pt'
                                        ? 'Esgotado'
                                        : 'Complet'
                                    : `${course.remaining_seats} ${lang === 'en' ? 'seats' : lang === 'pt' ? 'vagas' : 'places'
                                    }`}
                                </span>
                              )}
                            </div>
                          )}
                          {(() => {
                            const reqPrev = getRequiredPreviousLevel(course.level_code);
                            if (!reqPrev) return null;
                            const hasInternal = hasInternalLevelValidated(reqPrev);
                            return (
                              <div
                                style={{
                                  marginTop: '0.2rem',
                                  fontSize: '0.76rem',
                                  fontWeight: 600,
                                  color: hasInternal ? '#059669' : '#b45309',
                                }}
                              >
                                <i className={`fa-solid ${hasInternal ? 'fa-circle-check' : 'fa-file-shield'}`} style={{ marginRight: '5px' }}></i>
                                {hasInternal
                                  ? lang === 'en'
                                    ? `Level ${reqPrev} validated ✓`
                                    : lang === 'pt'
                                      ? `Nível ${reqPrev} validado ✓`
                                      : `Niveau ${reqPrev} validé ✓`
                                  : lang === 'en'
                                    ? `Prerequisite: ${reqPrev} proof required`
                                    : lang === 'pt'
                                      ? `Pré-requisito: comprovante ${reqPrev} obrigatório`
                                      : `Prérequis : justificatif ${reqPrev} obligatoire`}
                              </div>
                            );
                          })()}
                        </div>

                        {/* Pied de carte : Prix + Bouton */}
                        <div
                          style={{
                            marginTop: '0.9rem',
                            paddingTop: '0.85rem',
                            borderTop: '1px solid #f1f5f9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                          }}
                        >
                          <span style={{ fontSize: '1.08rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.01em' }}>
                            {formatMoney(course.price, course.currency)}
                          </span>

                          <button
                            type="button"
                            disabled={
                              isPicked ||
                              isFull ||
                              selectingCourseId !== null ||
                              validatedCourseId !== null
                            }
                            onClick={() => handleRequestSelectCourse(course)}
                            style={{
                              background:
                                validatedCourseId === course.id || isPicked
                                  ? '#059669'
                                  : isFull
                                    ? '#cbd5e1'
                                    : '#0056d2',
                              color: '#ffffff',
                              opacity: selectingCourseId !== null && selectingCourseId !== course.id ? 0.5 : 1,
                              cursor:
                                isPicked || isFull || selectingCourseId !== null
                                  ? 'default'
                                  : 'pointer',
                              borderRadius: '8px',
                              padding: '0.52rem 1rem',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              border: 'none',
                              whiteSpace: 'nowrap',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                            }}
                          >
                            {selectingCourseId === course.id ? (
                              <>
                                <i className="fa-solid fa-spinner fa-spin"></i>
                                <span>
                                  {lang === 'en' ? 'Validating...' : lang === 'pt' ? 'Validando...' : 'Validation...'}
                                </span>
                              </>
                            ) : validatedCourseId === course.id ? (
                              <>
                                <i className="fa-solid fa-circle-check"></i>
                                <span>
                                  {lang === 'en' ? 'Validated' : lang === 'pt' ? 'Validado' : 'Validé'}
                                </span>
                              </>
                            ) : isFull ? (
                              lang === 'en' ? 'Full' : lang === 'pt' ? 'Esgotado' : 'Complet'
                            ) : isPicked ? (
                              lang === 'en' ? 'Selected ✓' : lang === 'pt' ? 'Selecionado ✓' : 'Sélectionné ✓'
                            ) : lang === 'en' ? (
                              'Enroll'
                            ) : lang === 'pt' ? (
                              'Escolher'
                            ) : (
                              'Choisir'
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                };

                return (
                  <>
                    {/* SECTION 1 : Votre université (directement sur le fond, zéro carte conteneur) */}
                    <div>
                      <div style={{ marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                          {lang === 'en'
                            ? `Courses at ${targetUniFullName || 'Your University'}`
                            : lang === 'pt'
                              ? `Cursos na ${targetUniFullName || 'Sua Universidade'}`
                              : `Cours à ${targetUniFullName || 'votre université'}`}
                        </h3>
                      </div>

                      {isLoadingCourses ? (
                        <div style={{ padding: '1rem 0', color: '#64748b', fontSize: '0.9rem' }}>
                          <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                          {lang === 'en' ? 'Loading courses...' : lang === 'pt' ? 'Carregando cursos...' : 'Chargement des cours...'}
                        </div>
                      ) : universityCourses.length === 0 ? (
                        <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
                          {lang === 'en'
                            ? 'No course is currently available at this university. Browse our other partner universities below.'
                            : lang === 'pt'
                              ? 'Nenhum curso disponível nesta universidade no momento. Veja nossas outras universidades parceiras abaixo.'
                              : 'Aucun cours spécifique n’est disponible dans cette université pour le moment. Découvrez nos autres universités partenaires ci-dessous.'}
                        </p>
                      ) : (
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                            gap: '1.25rem',
                          }}
                        >
                          {universityCourses.map((course) => renderCourseraCard(course))}
                        </div>
                      )}
                    </div>

                    {/* SECTION 2 : Autres universités partenaires (directement sur le fond, filtres plats) */}
                    {suggestedCourses.length > 0 && (
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                            marginBottom: '1rem',
                          }}
                        >
                          <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                            {lang === 'en'
                              ? 'Explore Other Partner Universities'
                              : lang === 'pt'
                                ? 'Explorar Outras Universidades Parceiras'
                                : 'Autres universités partenaires'}
                          </h3>
                        </div>

                        {(() => {
                          const uniOptions = Array.from(
                            new Set(suggestedCourses.map((c) => c.university_name).filter(Boolean))
                          ).sort((a, b) => a.localeCompare(b));
                          const regionOptions = Array.from(
                            new Set(suggestedCourses.map((c) => c.region).filter(Boolean))
                          ).sort((a, b) => a.localeCompare(b));
                          const levelOptions = Array.from(
                            new Set(suggestedCourses.map((c) => c.level_code).filter((v): v is string => Boolean(v)))
                          );
                          const filteredSuggestions = suggestedCourses.filter((c) => {
                            if (filterUni && c.university_name !== filterUni) return false;
                            if (filterRegion && c.region !== filterRegion) return false;
                            if (filterLevel && c.level_code !== filterLevel) return false;
                            return true;
                          });
                          const hasActiveFilters = Boolean(filterUni || filterRegion || filterLevel);

                          return (
                            <>
                              {/* Filtres plats directement sur la page (style Coursera) */}
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  alignItems: 'center',
                                  gap: '0.65rem',
                                  marginBottom: '1.25rem',
                                }}
                              >
                                <select
                                  value={filterUni}
                                  onChange={(e) => setFilterUni(e.target.value)}
                                  aria-label="Filtrer par université"
                                  style={{
                                    padding: '0.52rem 0.85rem',
                                    borderRadius: '8px',
                                    border: '1px solid #cbd5e1',
                                    background: '#ffffff',
                                    fontSize: '0.84rem',
                                    fontWeight: 500,
                                    color: '#0f172a',
                                    minWidth: '220px',
                                  }}
                                >
                                  <option value="">
                                    {lang === 'en' ? 'All universities' : lang === 'pt' ? 'Todas as universidades' : 'Toutes les universités'}
                                  </option>
                                  {uniOptions.map((u) => (
                                    <option key={u} value={u}>
                                      {u}
                                    </option>
                                  ))}
                                </select>

                                <select
                                  value={filterRegion}
                                  onChange={(e) => setFilterRegion(e.target.value)}
                                  aria-label="Filtrer par région"
                                  style={{
                                    padding: '0.52rem 0.85rem',
                                    borderRadius: '8px',
                                    border: '1px solid #cbd5e1',
                                    background: '#ffffff',
                                    fontSize: '0.84rem',
                                    fontWeight: 500,
                                    color: '#0f172a',
                                  }}
                                >
                                  <option value="">
                                    {lang === 'en' ? 'All cities' : lang === 'pt' ? 'Todas as cidades' : 'Toutes les villes'}
                                  </option>
                                  {regionOptions.map((r) => (
                                    <option key={r} value={r}>
                                      {r}
                                    </option>
                                  ))}
                                </select>

                                {levelOptions.length > 0 && (
                                  <select
                                    value={filterLevel}
                                    onChange={(e) => setFilterLevel(e.target.value)}
                                    aria-label="Filtrer par niveau CECRL"
                                    style={{
                                      padding: '0.52rem 0.85rem',
                                      borderRadius: '8px',
                                      border: '1px solid #cbd5e1',
                                      background: '#ffffff',
                                      fontSize: '0.84rem',
                                      fontWeight: 500,
                                      color: '#0f172a',
                                    }}
                                  >
                                    <option value="">
                                      {lang === 'en' ? 'All levels' : lang === 'pt' ? 'Todos os níveis' : 'Tous les niveaux'}
                                    </option>
                                    {levelOptions.map((l) => (
                                      <option key={l} value={l}>
                                        {l}
                                      </option>
                                    ))}
                                  </select>
                                )}

                                {hasActiveFilters && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFilterUni('');
                                      setFilterRegion('');
                                      setFilterLevel('');
                                    }}
                                    style={{
                                      background: 'transparent',
                                      border: 'none',
                                      color: '#0056d2',
                                      fontSize: '0.83rem',
                                      fontWeight: 600,
                                      cursor: 'pointer',
                                      padding: '0.4rem 0.5rem',
                                    }}
                                  >
                                    {lang === 'en' ? 'Clear filters' : lang === 'pt' ? 'Limpar filtros' : 'Effacer les filtres'}
                                  </button>
                                )}

                                <span style={{ marginLeft: 'auto', fontSize: '0.82rem', color: '#64748b' }}>
                                  {filteredSuggestions.length}{' '}
                                  {lang === 'en'
                                    ? filteredSuggestions.length > 1 ? 'courses' : 'course'
                                    : lang === 'pt'
                                      ? filteredSuggestions.length > 1 ? 'cursos' : 'curso'
                                      : 'cours'}
                                </span>
                              </div>

                              {filteredSuggestions.length === 0 ? (
                                <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
                                  {lang === 'en'
                                    ? 'No course matches these filters.'
                                    : lang === 'pt'
                                      ? 'Nenhum curso corresponde a estes filtros.'
                                      : 'Aucun cours ne correspond à ces filtres.'}
                                </p>
                              ) : (
                                <div
                                  style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                                    gap: '1.25rem',
                                  }}
                                >
                                  {filteredSuggestions.map((course) => renderCourseraCard(course))}
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </>
                );
              })()}

              {/* Modale de confirmation : abandonner le cours actuel pour suivre un autre cours */}
              {switchModalCourse && selectedCourse && (
                <div
                  onClick={() => {
                    if (selectingCourseId === null) setSwitchModalCourse(null);
                  }}
                  style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.55)',
                    backdropFilter: 'blur(3px)',
                    zIndex: 1340,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1.25rem',
                  }}
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      width: 'min(500px, 100%)',
                      background: '#ffffff',
                      borderRadius: '14px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
                      padding: '1.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.85rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#0f172a' }}>
                        {lang === 'en'
                          ? 'Leave your current course?'
                          : lang === 'pt'
                            ? 'Deixar o seu curso atual?'
                            : 'Abandonner votre cours actuel ?'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSwitchModalCourse(null)}
                        aria-label="Fermer"
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: '1px solid #e2e8f0',
                          background: '#ffffff',
                          color: '#475569',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>

                    <p style={{ margin: '0 0 0.85rem', fontSize: '0.88rem', color: '#475569', lineHeight: 1.55 }}>
                      {lang === 'en'
                        ? 'You cannot take two courses at the same time. Choosing this new program will replace your current course.'
                        : lang === 'pt'
                          ? 'Você não pode fazer dois cursos ao mesmo tempo. Ao escolher este novo curso, você deixará o curso atual.'
                          : 'Vous ne pouvez pas suivre deux cours en même temps. Si vous choisissez ce nouveau programme, vous abandonnez votre cours actuel.'}
                    </p>

                    <div
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '0.85rem 1rem',
                        marginBottom: '1.1rem',
                        fontSize: '0.83rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.45rem',
                      }}
                    >
                      <div>
                        <span style={{ color: '#64748b' }}>
                          {lang === 'en' ? 'Current course (will be left): ' : lang === 'pt' ? 'Curso atual (será deixado): ' : 'Cours actuel (abandonné) : '}
                        </span>
                        <strong style={{ color: '#0f172a' }}>{selectedCourse.title}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b' }}>
                          {lang === 'en' ? 'New course: ' : lang === 'pt' ? 'Novo curso: ' : 'Nouveau cours : '}
                        </span>
                        <strong style={{ color: '#0056d2' }}>{switchModalCourse.title}</strong>
                      </div>
                      {hasPaidAtLeastOne && (
                        <div style={{ color: '#b45309', fontWeight: 600, marginTop: '0.2rem' }}>
                          <i className="fa-solid fa-circle-info" style={{ marginRight: '5px' }}></i>
                          {lang === 'en'
                            ? 'A payment is already active on your current course. Confirm only if you truly wish to leave it for the new course.'
                            : lang === 'pt'
                              ? 'Já existe um pagamento ativo no seu curso atual. Confirme apenas se deseja realmente deixá-lo.'
                              : 'Un paiement est déjà actif sur votre cours actuel. Confirmez uniquement si vous décidez de le laisser pour suivre le nouveau cours.'}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setSwitchModalCourse(null)}
                        style={{
                          padding: '0.58rem 1rem',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#334155',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'en' ? 'Keep current course' : lang === 'pt' ? 'Manter curso atual' : 'Garder mon cours actuel'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const target = switchModalCourse;
                          setSwitchModalCourse(null);
                          proceedAfterSwitchCheck(target, true);
                        }}
                        style={{
                          padding: '0.58rem 1.2rem',
                          borderRadius: '8px',
                          border: 'none',
                          background: '#0056d2',
                          color: '#ffffff',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'en'
                          ? 'Leave & choose this course'
                          : lang === 'pt'
                            ? 'Deixar e escolher este curso'
                            : 'Abandonner l’ancien et continuer'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Détail des notes enregistrées dans exam_results */}
              {proofModalCourse && (
                <div
                  onClick={() => {
                    if (selectingCourseId === null) {
                      setProofModalCourse(null);
                      setProofFile(null);
                    }
                  }}
                  style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.55)',
                    backdropFilter: 'blur(3px)',
                    zIndex: 1350,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1.25rem',
                  }}
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      width: 'min(520px, 100%)',
                      background: '#ffffff',
                      borderRadius: '14px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
                      padding: '1.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.85rem' }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#0f172a' }}>
                          {lang === 'en'
                            ? `Proof of Level ${proofModalCourse.requiredPrevLevel} Required`
                            : lang === 'pt'
                              ? `Comprovante do Nível ${proofModalCourse.requiredPrevLevel} Obrigatório`
                              : `Preuve de validation du niveau ${proofModalCourse.requiredPrevLevel} requise`}
                        </h3>
                        <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: '#64748b', lineHeight: 1.5 }}>
                          {lang === 'en'
                            ? `To enroll in "${proofModalCourse.title}" (${proofModalCourse.level_code}), you must upload your official ${proofModalCourse.requiredPrevLevel} certificate or diploma.`
                            : lang === 'pt'
                              ? `Para escolher "${proofModalCourse.title}" (${proofModalCourse.level_code}), é obrigatório enviar o certificado oficial do nível ${proofModalCourse.requiredPrevLevel}.`
                              : `Pour vous inscrire à « ${proofModalCourse.title} » (${proofModalCourse.level_code}), vous devez obligatoirement fournir une preuve officielle de validation du niveau ${proofModalCourse.requiredPrevLevel} (attestation ou diplôme).`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectingCourseId === null) {
                            setProofModalCourse(null);
                            setProofFile(null);
                          }
                        }}
                        aria-label="Fermer"
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: '1px solid #e2e8f0',
                          background: '#ffffff',
                          color: '#475569',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>

                    {latestEnrollment?.previous_level_certificate_url && !proofFile && (
                      <div
                        style={{
                          marginBottom: '0.9rem',
                          padding: '0.75rem 0.9rem',
                          borderRadius: '10px',
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          fontSize: '0.82rem',
                        }}
                      >
                        <span style={{ color: '#059669', fontWeight: 600 }}>
                          <i className="fa-solid fa-circle-check" style={{ marginRight: '6px' }}></i>
                          {lang === 'en'
                            ? 'A previous certificate is already on file.'
                            : lang === 'pt'
                              ? 'Um comprovante já está registrado no seu processo.'
                              : 'Un justificatif est déjà enregistré sur votre dossier.'}
                        </span>
                        <a
                          href={latestEnrollment.previous_level_certificate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#0056d2', fontWeight: 600, textDecoration: 'underline', whiteSpace: 'nowrap' }}
                        >
                          {lang === 'en' ? 'View' : lang === 'pt' ? 'Ver' : 'Consulter'}
                        </a>
                      </div>
                    )}

                    <label
                      style={{
                        display: 'block',
                        padding: '1.15rem 1rem',
                        borderRadius: '10px',
                        border: '1.5px dashed #cbd5e1',
                        background: '#f8fafc',
                        textAlign: 'center',
                        cursor: 'pointer',
                        marginBottom: '1.15rem',
                      }}
                    >
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setProofFile(f);
                        }}
                      />
                      <i className="fa-solid fa-cloud-arrow-up" style={{ fontSize: '1.4rem', color: '#0056d2', marginBottom: '0.45rem', display: 'block' }}></i>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a' }}>
                        {proofFile
                          ? proofFile.name
                          : lang === 'en'
                            ? `Upload your ${proofModalCourse.requiredPrevLevel} certificate (PDF, JPG, PNG)`
                            : lang === 'pt'
                              ? `Enviar certificado do nível ${proofModalCourse.requiredPrevLevel} (PDF, JPG, PNG)`
                              : `Téléverser votre attestation ${proofModalCourse.requiredPrevLevel} (PDF, JPG, PNG)`}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '0.2rem' }}>
                        {lang === 'en' ? 'Maximum size: 10 MB' : lang === 'pt' ? 'Tamanho máximo: 10 MB' : 'Taille maximale : 10 Mo'}
                      </div>
                    </label>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.65rem' }}>
                      <button
                        type="button"
                        disabled={selectingCourseId !== null}
                        onClick={() => {
                          setProofModalCourse(null);
                          setProofFile(null);
                        }}
                        style={{
                          padding: '0.58rem 1rem',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#334155',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'en' ? 'Cancel' : lang === 'pt' ? 'Cancelar' : 'Annuler'}
                      </button>

                      <button
                        type="button"
                        disabled={
                          selectingCourseId !== null ||
                          (!proofFile && !latestEnrollment?.previous_level_certificate_url)
                        }
                        onClick={() => handleSelectCourse(proofModalCourse.id, proofFile, Boolean(proofModalCourse.confirmSwitch))}
                        style={{
                          padding: '0.58rem 1.2rem',
                          borderRadius: '8px',
                          border: 'none',
                          background:
                            !proofFile && !latestEnrollment?.previous_level_certificate_url
                              ? '#cbd5e1'
                              : '#0056d2',
                          color: '#ffffff',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          cursor:
                            !proofFile && !latestEnrollment?.previous_level_certificate_url
                              ? 'not-allowed'
                              : 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                        }}
                      >
                        {selectingCourseId === proofModalCourse.id ? (
                          <>
                            <i className="fa-solid fa-spinner fa-spin"></i>
                            <span>{lang === 'en' ? 'Validating...' : lang === 'pt' ? 'Validando...' : 'Validation...'}</span>
                          </>
                        ) : (
                          <span>
                            {lang === 'en'
                              ? 'Confirm & Select Course'
                              : lang === 'pt'
                                ? 'Enviar e Selecionar Curso'
                                : 'Valider et choisir ce cours'}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {latestEnrollment?.grades?.results && latestEnrollment.grades.results.length > 0 && (
                <div style={{ marginBottom: '1.25rem', padding: '1rem 1.15rem', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: '0 0 0.65rem', fontSize: '0.88rem', fontWeight: 750, color: '#0f172a' }}>
                    <i className="fa-solid fa-list-check" style={{ marginRight: '6px', color: '#059669' }}></i>
                    {lang === 'en' ? 'Exam Results' : lang === 'pt' ? 'Notas & Avaliações' : 'Vos résultats d’examens'}
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {latestEnrollment.grades.results.map((r) => (
                      <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', padding: '0.55rem 0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.83rem' }}>
                        <div>
                          <strong style={{ color: '#0f172a' }}>{r.exam_title}</strong>
                          {r.comment && <span style={{ color: '#64748b', marginLeft: '8px' }}>— {r.comment}</span>}
                        </div>
                        <span style={{ fontWeight: 800, color: r.score >= 10 ? '#059669' : '#dc2626' }}>
                          {r.score} / 20
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Détail des absences enregistrées dans absences */}
              {latestEnrollment?.attendance?.recent_absences && latestEnrollment.attendance.recent_absences.length > 0 && (
                <div style={{ marginBottom: '1.25rem', padding: '1rem 1.15rem', borderRadius: '12px', background: '#fff7ed', border: '1px solid #fed7aa' }}>
                  <h4 style={{ margin: '0 0 0.65rem', fontSize: '0.88rem', fontWeight: 750, color: '#9a3412' }}>
                    <i className="fa-regular fa-calendar-xmark" style={{ marginRight: '6px' }}></i>
                    {lang === 'en' ? 'Recorded Absences' : lang === 'pt' ? 'Faltas Registradas' : 'Relevé d’absences'}
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {latestEnrollment.attendance.recent_absences.map((a) => (
                      <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', padding: '0.5rem 0.85rem', borderRadius: '8px', fontSize: '0.82rem' }}>
                        <span>
                          <strong>{a.date}</strong> · {a.minutes} min
                          {a.note ? ` — ${a.note}` : ''}
                        </span>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', background: a.is_justified ? '#d1fae5' : '#fee2e2', color: a.is_justified ? '#065f46' : '#991b1b' }}>
                          {a.is_justified
                            ? lang === 'en' ? 'Justified' : lang === 'pt' ? 'Justificada' : 'Justifiée'
                            : lang === 'en' ? 'Unjustified' : lang === 'pt' ? 'Não justificada' : 'Non justifiée'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="portal-warning-box">
                <i className="fa-solid fa-triangle-exclamation"></i>
                <div>{pt.coursesWarning}</div>
              </div>
            </div>
          )}

          {/* ONGLET 6 : VISA — Design épuré style Coursera */}
          {activeTab === 'visa' && (() => {
            const adminDocs = user?.official_documents || [];
            const findDoc = (keywords: string[]) =>
              adminDocs.find((d) =>
                keywords.some((k) => d.title.toLowerCase().includes(k))
              );

            const docAttestation = findDoc(['attestation', 'certificat', 'inscription']);
            const docContrat = findDoc(['contrat', 'garantie', 'remboursement']);
            const docFiche = findDoc(['fiche', 'candidature']);
            const docGuide = findDoc(['guide', 'installation', 'visa']);

            const matchedIds = new Set(
              [docAttestation, docContrat, docFiche, docGuide]
                .filter(Boolean)
                .map((d) => d!.id)
            );
            const extraDocs = adminDocs.filter((d) => !matchedIds.has(d.id));

            type VisaDocRow = {
              key: string;
              icon: string;
              title: string;
              subtitle: string;
              fileUrl?: string | null;
              onClick?: () => void;
              buttonLabel?: string;
              statusLabel?: string;
              statusColor?: string;
            };

            const rows: VisaDocRow[] = [];

            if (hasPaidAtLeastOne && latestEnrollment?.certificate_code) {
              rows.push({
                key: 'qr-cert',
                icon: 'fa-qrcode',
                title: pt.doc1Title,
                subtitle:
                  lang === 'en'
                    ? `Verified QR Code · Ref: ${latestEnrollment.certificate_code}`
                    : lang === 'pt'
                      ? `QR Code Verificado · Ref: ${latestEnrollment.certificate_code}`
                      : `Sécurisée par QR Code · Réf : ${latestEnrollment.certificate_code}`,
                onClick: handleOpenSecureCertificate,
                buttonLabel: `${pt.download} (PDF)`,
              });
              if (docAttestation?.file_url) {
                rows.push({
                  key: 'att-file',
                  icon: 'fa-file-lines',
                  title: docAttestation.title,
                  subtitle: docAttestation.issued_at ? `Délivrée le ${docAttestation.issued_at}` : pt.doc1Sub,
                  fileUrl: docAttestation.file_url,
                  buttonLabel: pt.download,
                });
              }
            } else if (docAttestation?.file_url) {
              rows.push({
                key: 'att-file',
                icon: 'fa-file-lines',
                title: docAttestation.title,
                subtitle: docAttestation.issued_at ? `Délivrée le ${docAttestation.issued_at}` : pt.doc1Sub,
                fileUrl: docAttestation.file_url,
                buttonLabel: pt.download,
              });
            } else {
              rows.push({
                key: 'att-pending',
                icon: 'fa-file-lines',
                title: pt.doc1Title,
                subtitle: pt.doc1Sub,
                statusLabel: hasPaidAtLeastOne
                  ? lang === 'en' ? 'In progress' : lang === 'pt' ? 'Em emissão' : 'En cours d’émission'
                  : pt.doc1Badge,
                statusColor: hasPaidAtLeastOne ? '#0056d2' : '#94a3b8',
              });
            }

            rows.push({
              key: 'contrat',
              icon: 'fa-file-shield',
              title: docContrat?.title || pt.doc2Title,
              subtitle: docContrat?.issued_at ? `Délivré le ${docContrat.issued_at}` : pt.doc2Sub,
              fileUrl: docContrat?.file_url || null,
              buttonLabel: docContrat?.file_url ? pt.download : undefined,
              statusLabel: !docContrat?.file_url
                ? lang === 'en' ? 'In preparation' : lang === 'pt' ? 'Em preparação' : 'En préparation'
                : undefined,
              statusColor: '#94a3b8',
            });

            rows.push({
              key: 'fiche',
              icon: 'fa-file-contract',
              title: docFiche?.title || pt.doc3Title,
              subtitle: docFiche?.issued_at ? `Délivrée le ${docFiche.issued_at}` : `Réf ${candidateNumber}`,
              fileUrl: docFiche?.file_url || null,
              buttonLabel: docFiche?.file_url ? pt.download : undefined,
              statusLabel: !docFiche?.file_url
                ? lang === 'en' ? 'In preparation' : lang === 'pt' ? 'Em preparação' : 'En préparation'
                : undefined,
              statusColor: '#94a3b8',
            });

            rows.push({
              key: 'guide',
              icon: 'fa-book-open',
              title: docGuide?.title || pt.doc4Title,
              subtitle: docGuide?.issued_at ? `Délivré le ${docGuide.issued_at}` : pt.doc4Sub,
              fileUrl: docGuide?.file_url || null,
              buttonLabel: docGuide?.file_url ? pt.consult : undefined,
              statusLabel: !docGuide?.file_url
                ? lang === 'en' ? 'In preparation' : lang === 'pt' ? 'Em preparação' : 'En préparation'
                : undefined,
              statusColor: '#94a3b8',
            });

            extraDocs.forEach((doc) => {
              rows.push({
                key: `extra-${doc.id}`,
                icon: 'fa-file-circle-check',
                title: doc.title,
                subtitle: doc.issued_at ? `Envoyé le ${doc.issued_at}` : 'Document officiel',
                fileUrl: doc.file_url || null,
                buttonLabel: doc.file_url ? pt.download : undefined,
              });
            });

            const readyCount = rows.filter((r) => Boolean(r.fileUrl || r.onClick)).length;

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* En-tête directement sur le fond */}
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                    {pt.visaTabTitle}
                  </h2>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.92rem', color: '#475569', maxWidth: '72ch' }}>
                    {pt.visaInfo}
                  </p>
                </div>

                {/* Barre d'action sobre si aucun paiement n'a encore été effectué */}
                {!hasPaidAtLeastOne && (
                  <div
                    style={{
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1.1rem 1.35rem',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.94rem', fontWeight: 700, color: '#0f172a' }}>
                        {!hasSelectedCourse
                          ? lang === 'en'
                            ? 'Select your course to start your consular file'
                            : lang === 'pt'
                              ? 'Selecione seu curso para iniciar o processo consular'
                              : 'Sélectionnez votre cours pour lancer votre dossier consulaire'
                          : lang === 'en'
                            ? 'Complete your first payment to unlock official documents'
                            : lang === 'pt'
                              ? 'Conclua o primeiro pagamento para liberar os documentos oficiais'
                              : 'Finalisez votre premier règlement pour débloquer vos attestations officielles'}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                        {readyCount} / {rows.length}{' '}
                        {lang === 'en' ? 'documents available' : lang === 'pt' ? 'documentos disponíveis' : 'documents disponibles'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab(hasSelectedCourse ? 'payments' : 'courses')}
                      style={{
                        background: '#0056d2',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.6rem 1.2rem',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                      }}
                    >
                      <span>
                        {!hasSelectedCourse
                          ? lang === 'en' ? 'Choose a course' : lang === 'pt' ? 'Escolher curso' : 'Choisir mon cours'
                          : lang === 'en' ? 'Proceed to payment' : lang === 'pt' ? 'Ir para pagamento' : 'Procéder au paiement'}
                      </span>
                      <i className="fa-solid fa-arrow-right" style={{ fontSize: '0.76rem' }}></i>
                    </button>
                  </div>
                )}

                {/* Liste unique des pièces officielles séparées par de fins filets (zéro carte imbriquée) */}
                <section
                  style={{
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                  }}
                >
                  {rows.map((row, idx) => (
                    <div
                      key={row.key}
                      style={{
                        padding: '1.15rem 1.4rem',
                        borderTop: idx > 0 ? '1px solid #f1f5f9' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '1rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem', minWidth: 0, flex: '1 1 300px' }}>
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            color: row.fileUrl || row.onClick ? '#0056d2' : '#64748b',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1rem',
                            flexShrink: 0,
                          }}
                        >
                          <i className={`fa-solid ${row.icon}`}></i>
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.94rem', fontWeight: 700, color: '#0f172a' }}>
                            {row.title}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                            {row.subtitle}
                          </div>
                        </div>
                      </div>

                      <div style={{ flexShrink: 0 }}>
                        {row.onClick ? (
                          <button
                            type="button"
                            onClick={row.onClick}
                            style={{
                              background: '#0056d2',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '8px',
                              padding: '0.5rem 1rem',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                            }}
                          >
                            <i className="fa-solid fa-download" style={{ fontSize: '0.76rem' }}></i>
                            <span>{row.buttonLabel}</span>
                          </button>
                        ) : row.fileUrl ? (
                          <a
                            href={row.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            style={{
                              background: '#0056d2',
                              color: '#ffffff',
                              borderRadius: '8px',
                              padding: '0.5rem 1rem',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                            }}
                          >
                            <i className="fa-solid fa-download" style={{ fontSize: '0.76rem' }}></i>
                            <span>{row.buttonLabel}</span>
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: row.statusColor || '#94a3b8' }}>
                            {row.statusLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </section>
              </div>
            );
          })()}

          {/* ONGLET ÉVÉNEMENTS & INVITATIONS — Design épuré style Coursera */}
          {activeTab === 'events' && (() => {
            const getEventStatusMeta = (part: (typeof portalEvents)[number]['participation']) => {
              if (!part) return null;
              switch (part.status) {
                case 'confirmed':
                  return {
                    label: lang === 'en' ? 'Confirmed ✓' : lang === 'pt' ? 'Confirmado ✓' : 'Confirmé ✓',
                    color: '#059669',
                  };
                case 'pending':
                  return {
                    label: lang === 'en' ? 'Pending review' : lang === 'pt' ? 'Em análise' : 'En attente',
                    color: '#b45309',
                  };
                case 'accepted':
                  return {
                    label: lang === 'en' ? 'Accepted — Chat open' : lang === 'pt' ? 'Aceito — Chat aberto' : 'Acceptée — Échange ouvert',
                    color: '#0056d2',
                  };
                case 'payment_sent':
                  return {
                    label: lang === 'en' ? 'Payment ready' : lang === 'pt' ? 'Pagamento liberado' : 'Paiement à régler',
                    color: '#0056d2',
                  };
                case 'paid':
                  return {
                    label: lang === 'en' ? 'Paid — Preparing' : lang === 'pt' ? 'Pago — Preparando' : 'Payé — En préparation',
                    color: '#059669',
                  };
                case 'invitation_sent':
                  return {
                    label: lang === 'en' ? 'Invitation ready ✓' : lang === 'pt' ? 'Convite disponível ✓' : 'Invitation envoyée ✓',
                    color: '#059669',
                  };
                default:
                  return { label: part.status, color: '#475569' };
              }
            };

            const parseEventDateBadge = (startsAt?: string | null) => {
              if (!startsAt) return null;
              const match = startsAt.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
              if (!match) return null;
              const monthsFr = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEP', 'OCT', 'NOV', 'DÉC'];
              const mIdx = Math.max(0, Math.min(11, parseInt(match[2], 10) - 1));
              return { day: match[1], month: monthsFr[mIdx], year: match[3] };
            };

            const activeDetailEvent = activeEventDetailId
              ? portalEvents.find((e) => e.id === activeEventDetailId) || null
              : null;
            const visibleEvents = showAllEvents ? portalEvents : portalEvents.slice(0, 3);

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* En-tête directement sur le fond */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                      {lang === 'en' ? 'Culture' : lang === 'pt' ? 'Cultura' : 'Culture'}
                    </h2>
                    <p style={{ margin: '0.35rem 0 0', fontSize: '0.92rem', color: '#475569' }}>
                      {lang === 'en'
                        ? 'Discover cultural meetings, online webinars, and official invitations organized by the school.'
                        : lang === 'pt'
                        ? 'Descubra encontros culturais, eventos online e convites oficiais organizados pela escola.'
                        : 'Découvrez les rencontres culturelles, webinaires et invitations officielles organisés par l’école.'}
                    </p>
                  </div>
                  {portalEvents.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setShowAllEvents((prev) => !prev)}
                      style={{
                        background: '#ffffff',
                        color: '#0056d2',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '0.52rem 1rem',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {showAllEvents
                        ? lang === 'en'
                          ? 'Show latest 3'
                          : lang === 'pt'
                          ? 'Ver os 3 últimos'
                          : 'Afficher les 3 derniers'
                        : lang === 'en'
                        ? `View all (${portalEvents.length})`
                        : lang === 'pt'
                        ? `Ver todos (${portalEvents.length})`
                        : `Voir tous les événements (${portalEvents.length})`}
                    </button>
                  )}
                </div>

                {isLoadingEvents ? (
                  <div style={{ padding: '1.5rem 0', color: '#64748b', fontSize: '0.9rem' }}>
                    <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                    {lang === 'en' ? 'Loading...' : lang === 'pt' ? 'Carregando...' : 'Chargement...'}
                  </div>
                ) : portalEvents.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
                    {lang === 'en' ? 'No events published yet.' : lang === 'pt' ? 'Nenhum evento publicado.' : 'Aucun événement publié pour le moment.'}
                  </p>
                ) : (
                  <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                      gap: '1.25rem',
                      alignItems: 'stretch',
                    }}
                  >
                    {visibleEvents.map((ev) => {
                      const part = ev.participation;
                      const statusMeta = getEventStatusMeta(part);
                      const dateBadge = parseEventDateBadge(ev.starts_at);
                      const modalityLabel = ev.requires_invitation
                        ? ev.allow_exchange
                          ? lang === 'en'
                            ? 'Invitation with discussion'
                            : lang === 'pt'
                              ? 'Convite com discussão'
                              : 'Invitation avec échange'
                          : lang === 'en'
                            ? 'Invitation via direct payment'
                            : lang === 'pt'
                              ? 'Convite por pagamento direto'
                              : 'Invitation par paiement direct'
                        : lang === 'en'
                          ? 'Open access · No invitation required'
                          : lang === 'pt'
                            ? 'Acesso livre · Sem convite'
                            : 'Accès libre · Sans invitation';

                      return (
                        <article
                          key={ev.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setEventModalTab('details');
                            setActiveEventDetailId(ev.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setEventModalTab('details');
                              setActiveEventDetailId(ev.id);
                            }
                          }}
                          style={{
                            background: '#ffffff',
                            borderRadius: '12px',
                            border: part ? '1.5px solid #0056d2' : '1px solid #e2e8f0',
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                            height: '100%',
                            cursor: 'pointer',
                            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
                            transition: 'transform 0.18s ease, box-shadow 0.18s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.boxShadow = '0 10px 24px rgba(15, 23, 42, 0.09)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 1px 3px rgba(15, 23, 42, 0.05)';
                          }}
                        >
                          {/* Couverture (image admin si présente, sinon bandeau calendrier sobre dédié aux événements) */}
                          <div
                            onClick={() => setActiveEventDetailId(ev.id)}
                            style={{
                              position: 'relative',
                              height: '148px',
                              background: ev.cover_image_url
                                ? '#f1f5f9'
                                : 'linear-gradient(135deg, #f8fafc 0%, #eef2f7 100%)',
                              borderBottom: '1px solid #f1f5f9',
                              overflow: 'hidden',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              flexShrink: 0,
                            }}
                          >
                            {ev.cover_image_url ? (
                              <img
                                src={ev.cover_image_url}
                                alt={ev.title}
                                loading="lazy"
                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                              />
                            ) : dateBadge ? (
                              <div
                                style={{
                                  width: '74px',
                                  borderRadius: '12px',
                                  background: '#ffffff',
                                  border: '1px solid #e2e8f0',
                                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
                                  overflow: 'hidden',
                                  textAlign: 'center',
                                }}
                              >
                                <div style={{ background: '#0056d2', color: '#ffffff', fontSize: '0.68rem', fontWeight: 700, padding: '0.22rem 0', letterSpacing: '0.06em' }}>
                                  {dateBadge.month}
                                </div>
                                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.15, padding: '0.32rem 0 0.1rem' }}>
                                  {dateBadge.day}
                                </div>
                                <div style={{ fontSize: '0.66rem', color: '#64748b', paddingBottom: '0.3rem', fontWeight: 600 }}>
                                  {dateBadge.year}
                                </div>
                              </div>
                            ) : (
                              <i className={`fa-solid ${ev.event_type === 'online' ? 'fa-video' : 'fa-calendar-days'}`} style={{ fontSize: '2.1rem', color: '#94a3b8' }}></i>
                            )}
                            <span
                              style={{
                                position: 'absolute',
                                top: '10px',
                                left: '10px',
                                background: ev.event_type === 'online' ? 'rgba(37, 99, 235, 0.9)' : 'rgba(5, 150, 105, 0.9)',
                                backdropFilter: 'blur(4px)',
                                color: '#ffffff',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                padding: '0.22rem 0.58rem',
                                borderRadius: '6px',
                              }}
                            >
                              {ev.event_type === 'online'
                                ? lang === 'en' ? 'Online' : lang === 'pt' ? 'Online' : 'En ligne'
                                : lang === 'en' ? 'In-Person' : lang === 'pt' ? 'Presencial' : 'Présentiel'}
                            </span>
                          </div>

                          {/* Corps de la carte (hauteur uniforme) */}
                          <div style={{ padding: '1rem 1.15rem 1.15rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                fontWeight: 600,
                                color: '#64748b',
                                marginBottom: '0.45rem',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                              title={[ev.starts_at, ev.location].filter(Boolean).join(' · ')}
                            >
                              {[ev.starts_at, ev.location].filter(Boolean).join(' · ')}
                            </div>

                            <h4
                              onClick={() => setActiveEventDetailId(ev.id)}
                              style={{
                                margin: '0 0 0.45rem',
                                fontSize: '1rem',
                                fontWeight: 700,
                                color: '#0f172a',
                                lineHeight: 1.35,
                                cursor: 'pointer',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                minHeight: '2.7em',
                              }}
                            >
                              {ev.title}
                            </h4>

                            {ev.description && (
                              <p
                                style={{
                                  margin: '0 0 0.85rem',
                                  fontSize: '0.82rem',
                                  color: '#64748b',
                                  lineHeight: 1.5,
                                  display: '-webkit-box',
                                  WebkitLineClamp: 3,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                }}
                              >
                                {ev.description}
                              </p>
                            )}

                            <div style={{ marginTop: 'auto', fontSize: '0.78rem', color: '#475569', paddingTop: '0.35rem' }}>
                              {modalityLabel}
                            </div>

                            {/* Pied de carte aligné sur toutes les cartes */}
                            <div
                              style={{
                                marginTop: '0.85rem',
                                paddingTop: '0.85rem',
                                borderTop: '1px solid #f1f5f9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.65rem',
                              }}
                            >
                              <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                                {ev.requires_invitation && ev.invitation_price
                                  ? formatMoney(ev.invitation_price, ev.currency || currencyCode)
                                  : lang === 'en' ? 'Free' : lang === 'pt' ? 'Gratuito' : 'Gratuit'}
                              </span>

                              {part ? (
                                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: statusMeta?.color || '#0056d2' }}>
                                  {statusMeta?.label}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={requestingEventId === ev.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRequestEvent(ev.id);
                                  }}
                                  style={{
                                    background: '#0056d2',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '0.52rem 1rem',
                                    fontSize: '0.82rem',
                                    fontWeight: 700,
                                    cursor: requestingEventId === ev.id ? 'default' : 'pointer',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {requestingEventId === ev.id ? (
                                    <i className="fa-solid fa-spinner fa-spin"></i>
                                  ) : ev.requires_invitation ? (
                                    lang === 'en' ? 'Request' : lang === 'pt' ? 'Solicitar' : 'Demander'
                                  ) : (
                                    lang === 'en' ? 'Join' : lang === 'pt' ? 'Participar' : 'Participer'
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  {!showAllEvents && portalEvents.length > 3 && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.25rem' }}>
                      <button
                        type="button"
                        onClick={() => setShowAllEvents(true)}
                        style={{
                          background: '#0056d2',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '0.62rem 1.35rem',
                          fontSize: '0.86rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'en'
                          ? `View all events (${portalEvents.length})`
                          : lang === 'pt'
                          ? `Ver todos os eventos (${portalEvents.length})`
                          : `Voir tous les événements (${portalEvents.length})`}
                      </button>
                    </div>
                  )}
                  </>
                )}

                {/* MODALE DE DÉTAILS COMPLETS DE L'ÉVÉNEMENT (Confirmation, Visio, Paiement, Invitation, Échange) */}
                {activeDetailEvent && (() => {
                  const ev = activeDetailEvent;
                  const part = ev.participation;
                  const statusMeta = getEventStatusMeta(part);
                  const dateBadge = parseEventDateBadge(ev.starts_at);

                  return (
                    <div
                      onClick={() => setActiveEventDetailId(null)}
                      style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.55)',
                        backdropFilter: 'blur(3px)',
                        zIndex: 1300,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1.25rem',
                      }}
                    >
                      <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          width: 'min(640px, 100%)',
                          maxHeight: '90vh',
                          overflowY: 'auto',
                          background: '#ffffff',
                          borderRadius: '14px',
                          border: '1px solid #e2e8f0',
                          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
                        }}
                      >
                        {/* Couverture + bouton fermer */}
                        <div
                          style={{
                            position: 'relative',
                            height: ev.cover_image_url ? '190px' : '110px',
                            background: ev.cover_image_url ? '#f1f5f9' : 'linear-gradient(135deg, #f8fafc 0%, #eef2f7 100%)',
                            borderBottom: '1px solid #f1f5f9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                          }}
                        >
                          {ev.cover_image_url ? (
                            <img src={ev.cover_image_url} alt={ev.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : dateBadge ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#0f172a' }}>
                              <div style={{ width: '54px', borderRadius: '10px', background: '#ffffff', border: '1px solid #e2e8f0', overflow: 'hidden', textAlign: 'center' }}>
                                <div style={{ background: '#0056d2', color: '#ffffff', fontSize: '0.62rem', fontWeight: 700, padding: '2px 0' }}>{dateBadge.month}</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: 800, padding: '3px 0' }}>{dateBadge.day}</div>
                              </div>
                              <div>
                                <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{ev.starts_at}</div>
                                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                                  {ev.event_type === 'online'
                                    ? lang === 'en' ? 'Online event' : lang === 'pt' ? 'Evento online' : 'Événement en ligne'
                                    : lang === 'en' ? 'In-person event' : lang === 'pt' ? 'Evento presencial' : 'Événement en présentiel'}
                                </div>
                              </div>
                            </div>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => setActiveEventDetailId(null)}
                            aria-label="Fermer"
                            style={{
                              position: 'absolute',
                              top: '12px',
                              right: '12px',
                              width: '34px',
                              height: '34px',
                              borderRadius: '50%',
                              border: '1px solid #e2e8f0',
                              background: '#ffffff',
                              color: '#334155',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.95rem',
                            }}
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </div>

                        {/* Barre d'onglets si l'échange avec l'école est activé : Détails & Paiement | Échange avec l'école */}
                        {part?.can_chat && (
                          <div
                            style={{
                              display: 'flex',
                              borderBottom: '1px solid #e2e8f0',
                              padding: '0 1.5rem',
                              gap: '1.5rem',
                              background: '#ffffff',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setEventModalTab('details')}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                borderBottom: eventModalTab === 'details' ? '2px solid #0056d2' : '2px solid transparent',
                                padding: '0.85rem 0.15rem',
                                fontSize: '0.86rem',
                                fontWeight: 700,
                                color: eventModalTab === 'details' ? '#0056d2' : '#64748b',
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'en' ? 'Details & Payment' : lang === 'pt' ? 'Detalhes e Pagamento' : 'Détails & Paiement'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEventModalTab('chat')}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                borderBottom: eventModalTab === 'chat' ? '2px solid #0056d2' : '2px solid transparent',
                                padding: '0.85rem 0.15rem',
                                fontSize: '0.86rem',
                                fontWeight: 700,
                                color: eventModalTab === 'chat' ? '#0056d2' : '#64748b',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.45rem',
                              }}
                            >
                              <span>
                                {lang === 'en' ? 'Discussion with school' : lang === 'pt' ? 'Conversa com a escola' : 'Échange avec l’école'}
                              </span>
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  padding: '0.1rem 0.45rem',
                                  borderRadius: '999px',
                                  background: eventModalTab === 'chat' ? '#dbeafe' : '#f1f5f9',
                                  color: eventModalTab === 'chat' ? '#0056d2' : '#475569',
                                }}
                              >
                                {part.messages.length}
                              </span>
                            </button>
                          </div>
                        )}

                        {/* Contenu détaillé OU Fil de discussion plein espace */}
                        {part?.can_chat && eventModalTab === 'chat' ? (
                          <div style={{ padding: '1.25rem 1.5rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                              <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{ev.title}</strong>
                              {statusMeta && (
                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: statusMeta.color }}>
                                  {statusMeta.label}
                                </span>
                              )}
                            </div>

                            <div
                              style={{
                                height: '360px',
                                maxHeight: '52vh',
                                overflowY: 'auto',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.6rem',
                                padding: '1rem',
                                background: '#f8fafc',
                                borderRadius: '10px',
                                border: '1px solid #e2e8f0',
                              }}
                            >
                              {part.messages.length === 0 ? (
                                <div style={{ fontSize: '0.84rem', color: '#64748b', margin: 'auto', textAlign: 'center', maxWidth: '38ch' }}>
                                  {lang === 'en'
                                    ? 'Send a message to discuss the invitation details with the school.'
                                    : lang === 'pt'
                                    ? 'Envie uma mensagem para combinar os detalhes do convite com a escola.'
                                    : 'Envoyez un message ci-dessous pour discuter des modalités de votre invitation avec l’école.'}
                                </div>
                              ) : (
                                part.messages.map((m) => (
                                  <div
                                    key={m.id}
                                    style={{
                                      alignSelf: m.sender_role === 'student' ? 'flex-end' : 'flex-start',
                                      maxWidth: '80%',
                                      padding: '0.65rem 0.9rem',
                                      borderRadius: '12px',
                                      background: m.sender_role === 'student' ? '#0056d2' : '#ffffff',
                                      color: m.sender_role === 'student' ? '#ffffff' : '#0f172a',
                                      border: m.sender_role === 'student' ? 'none' : '1px solid #e2e8f0',
                                      fontSize: '0.85rem',
                                      lineHeight: 1.45,
                                    }}
                                  >
                                    <div style={{ fontSize: '0.7rem', opacity: 0.78, marginBottom: '3px', fontWeight: 600 }}>
                                      {m.sender_role === 'student' ? 'Vous' : 'École'} {m.created_at ? `· ${m.created_at}` : ''}
                                    </div>
                                    <div>{m.message}</div>
                                  </div>
                                ))
                              )}
                              <div ref={chatBottomRef} />
                            </div>

                            <div style={{ display: 'flex', gap: '0.55rem' }}>
                              <input
                                type="text"
                                value={eventMessageDrafts[part.id] || ''}
                                onChange={(e) => setEventMessageDrafts((prev) => ({ ...prev, [part.id]: e.target.value }))}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleSendEventMsg(part.id, ev.id);
                                  }
                                }}
                                placeholder={lang === 'en' ? 'Write your message...' : lang === 'pt' ? 'Escreva sua mensagem...' : 'Écrivez votre message...'}
                                style={{ flex: 1, padding: '0.62rem 0.9rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.86rem' }}
                              />
                              <button
                                type="button"
                                disabled={sendingMsgParticipationId === part.id}
                                onClick={() => handleSendEventMsg(part.id, ev.id)}
                                style={{ padding: '0.62rem 1.2rem', borderRadius: '8px', border: 'none', background: '#0056d2', color: '#ffffff', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer' }}
                              >
                                {sendingMsgParticipationId === part.id ? '...' : lang === 'en' ? 'Send' : lang === 'pt' ? 'Enviar' : 'Envoyer'}
                              </button>
                            </div>
                          </div>
                        ) : (
                        <div style={{ padding: '1.4rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>
                                {ev.event_type === 'online'
                                  ? lang === 'en' ? 'Online' : lang === 'pt' ? 'Online' : 'En ligne'
                                  : lang === 'en' ? 'In-Person' : lang === 'pt' ? 'Presencial' : 'Présentiel'}
                                {ev.starts_at ? ` · ${ev.starts_at}` : ''}
                              </span>
                              {statusMeta && (
                                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: statusMeta.color }}>
                                  {statusMeta.label}
                                </span>
                              )}
                            </div>

                            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.22rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.3 }}>
                              {ev.title}
                            </h3>

                            {ev.location && (
                              <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: '0.6rem' }}>
                                <i className="fa-solid fa-location-dot" style={{ marginRight: '6px', color: '#64748b' }}></i>
                                {ev.location}
                              </div>
                            )}

                            {ev.description && (
                              <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: 1.6 }}>
                                {ev.description}
                              </p>
                            )}
                          </div>

                          {/* Infos pratiques & tarif */}
                          <div
                            style={{
                              paddingTop: '0.95rem',
                              borderTop: '1px solid #f1f5f9',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '0.75rem',
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                                {ev.requires_invitation
                                  ? ev.allow_exchange
                                    ? lang === 'en' ? 'Invitation with discussion' : lang === 'pt' ? 'Convite com discussão' : 'Invitation avec échange'
                                    : lang === 'en' ? 'Invitation via direct payment' : lang === 'pt' ? 'Convite por pagamento direto' : 'Invitation par paiement direct'
                                  : lang === 'en' ? 'Open access · No invitation required' : lang === 'pt' ? 'Acesso livre · Sem convite' : 'Accès libre · Sans invitation'}
                              </div>
                              <div style={{ fontSize: '1.12rem', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                                {ev.requires_invitation && ev.invitation_price
                                  ? formatMoney(ev.invitation_price, ev.currency || currencyCode)
                                  : lang === 'en' ? 'Free' : lang === 'pt' ? 'Gratuito' : 'Gratuit'}
                              </div>
                            </div>

                            {!part && (
                              <button
                                type="button"
                                disabled={requestingEventId === ev.id}
                                onClick={() => handleRequestEvent(ev.id)}
                                style={{
                                  background: '#0056d2',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '8px',
                                  padding: '0.62rem 1.25rem',
                                  fontSize: '0.86rem',
                                  fontWeight: 700,
                                  cursor: requestingEventId === ev.id ? 'default' : 'pointer',
                                }}
                              >
                                {requestingEventId === ev.id
                                  ? '...'
                                  : ev.requires_invitation
                                    ? lang === 'en' ? 'Request to participate' : lang === 'pt' ? 'Solicitar participação' : 'Demander à participer'
                                    : lang === 'en' ? 'Confirm participation' : lang === 'pt' ? 'Confirmar participação' : 'Confirmer ma participation'}
                              </button>
                            )}
                          </div>

                          {/* Détails de confirmation / accès quand déjà inscrit */}
                          {part && (
                            <div style={{ paddingTop: '0.95rem', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                              {/* Message clair sur l'étape actuelle */}
                              <div style={{ fontSize: '0.84rem', color: '#334155', background: '#f8fafc', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                {part.status === 'confirmed'
                                  ? lang === 'en'
                                    ? 'Your participation is confirmed. Keep this date in your calendar and use the access details below.'
                                    : lang === 'pt'
                                      ? 'Sua participação está confirmada. Guarde esta data e utilize os detalhes de acesso abaixo.'
                                      : 'Votre participation est bien confirmée. Notez la date et utilisez les informations d’accès ci-dessous le jour de l’événement.'
                                  : part.status === 'pending'
                                    ? lang === 'en'
                                      ? 'Your participation request has been sent to the school. You will be notified as soon as it is reviewed.'
                                      : lang === 'pt'
                                        ? 'Sua solicitação foi enviada à escola. Você será notificado assim que for analisada.'
                                        : 'Votre demande de participation a bien été transmise à l’école. Vous recevrez une notification dès qu’elle sera traitée.'
                                    : part.status === 'accepted'
                                      ? lang === 'en'
                                        ? 'Your request was accepted. Use the chat below to discuss your invitation details before payment.'
                                        : lang === 'pt'
                                          ? 'Sua solicitação foi aceita. Use o chat abaixo para combinar os detalhes antes do pagamento.'
                                          : 'Votre demande a été acceptée. Échangez ci-dessous avec l’école sur les modalités de votre invitation.'
                                      : part.status === 'payment_sent'
                                        ? lang === 'en'
                                          ? 'Your payment link is ready. Complete the payment to receive your official invitation document.'
                                          : lang === 'pt'
                                            ? 'Seu link de pagamento está pronto. Conclua o pagamento para receber o convite oficial.'
                                            : 'Votre lien de paiement est prêt. Finalisez le règlement pour recevoir votre fiche d’invitation officielle.'
                                        : part.status === 'paid'
                                          ? lang === 'en'
                                            ? 'Payment confirmed! The school is preparing your official invitation document.'
                                            : lang === 'pt'
                                              ? 'Pagamento confirmado! A escola está preparando seu documento oficial de convite.'
                                              : 'Paiement confirmé ! L’école prépare actuellement votre document d’invitation officiel.'
                                          : lang === 'en'
                                            ? 'Your official invitation document is ready to download below.'
                                            : lang === 'pt'
                                              ? 'Seu documento oficial de convite está pronto para download abaixo.'
                                              : 'Votre document officiel d’invitation est prêt au téléchargement ci-dessous.'}
                              </div>

                              {/* Lien visio direct si confirmé */}
                              {ev.meeting_url && ['confirmed', 'paid', 'invitation_sent'].includes(part.status) && (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                                      {lang === 'en' ? 'Online access link' : lang === 'pt' ? 'Link de acesso online' : 'Lien de visioconférence'}
                                    </div>
                                    <div style={{ fontSize: '0.76rem', color: '#64748b', wordBreak: 'break-all', marginTop: '2px' }}>
                                      {ev.meeting_url}
                                    </div>
                                  </div>
                                  <a
                                    href={ev.meeting_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ padding: '0.5rem 1rem', borderRadius: '8px', background: '#0056d2', color: '#ffffff', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap' }}
                                  >
                                    {lang === 'en' ? 'Join event' : lang === 'pt' ? 'Entrar no evento' : 'Rejoindre'}
                                  </a>
                                </div>
                              )}

                              {/* Paiement d'invitation : lien envoyé par l'admin OU paiement par carte bancaire si aucun lien envoyé */}
                              {part.payment_link && !['paid', 'invitation_sent'].includes(part.status) ? (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                  <div>
                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                                      {lang === 'en' ? 'Invitation payment link' : lang === 'pt' ? 'Link de pagamento do convite' : 'Lien de règlement de l’invitation'}
                                    </div>
                                    {part.payment_reference && (
                                      <div style={{ fontSize: '0.76rem', color: '#64748b', fontFamily: '"Courier New", monospace', marginTop: '2px' }}>
                                        Réf : {part.payment_reference}
                                      </div>
                                    )}
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <a
                                      href={part.payment_link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{ padding: '0.5rem 1rem', borderRadius: '8px', background: '#0056d2', color: '#ffffff', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' }}
                                    >
                                      {lang === 'en' ? 'Pay now' : lang === 'pt' ? 'Pagar agora' : 'Payer via le lien'}
                                    </a>
                                    {part.payment_reference && (
                                      <button
                                        type="button"
                                        disabled={verifyingEventPayId === part.id}
                                        onClick={() => handleVerifyEventPay(part.id)}
                                        style={{ padding: '0.48rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                                      >
                                        {verifyingEventPayId === part.id ? '...' : lang === 'en' ? 'Check' : lang === 'pt' ? 'Verificar' : 'Vérifier'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ) : part.can_pay_by_card ? (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                  <div>
                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                                      {lang === 'en' ? 'Pay for your invitation by card' : lang === 'pt' ? 'Pagar convite com cartão' : 'Régler votre invitation par carte bancaire'}
                                    </div>
                                    <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                                      {ev.invitation_price ? formatMoney(ev.invitation_price, ev.currency || currencyCode) : ''}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={payingEventCardId === part.id}
                                    onClick={() => handleEventCardPay(part.id)}
                                    style={{
                                      padding: '0.52rem 1.05rem',
                                      borderRadius: '8px',
                                      border: 'none',
                                      background: '#0056d2',
                                      color: '#ffffff',
                                      fontSize: '0.82rem',
                                      fontWeight: 700,
                                      cursor: payingEventCardId === part.id ? 'default' : 'pointer',
                                    }}
                                  >
                                    {payingEventCardId === part.id
                                      ? '...'
                                      : lang === 'en'
                                      ? 'Pay by card'
                                      : lang === 'pt'
                                      ? 'Pagar com cartão'
                                      : 'Payer par carte'}
                                  </button>
                                </div>
                              ) : null}

                              {/* Document d'invitation téléchargeable */}
                              {part.invitation_document_url && (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                  <div>
                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                                      {lang === 'en' ? 'Official Invitation Document' : lang === 'pt' ? 'Documento Oficial de Convite' : 'Fiche officielle d’invitation'}
                                    </div>
                                    <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                                      {part.invitation_sent_at ? `Envoyée le ${part.invitation_sent_at}` : ev.title}
                                      {part.admin_note ? ` · ${part.admin_note}` : ''}
                                    </div>
                                  </div>
                                  <a
                                    href={part.invitation_document_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download
                                    style={{ padding: '0.5rem 1rem', borderRadius: '8px', background: '#059669', color: '#ffffff', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' }}
                                  >
                                    <i className="fa-solid fa-download" style={{ marginRight: '6px' }}></i>
                                    {pt.download}
                                  </a>
                                </div>
                              )}

                              {/* Accès rapide à l'onglet Échange si activé */}
                              {part.can_chat && (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                  <div>
                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                                      {lang === 'en' ? 'Discussion with the school' : lang === 'pt' ? 'Conversa com a escola' : 'Échange avec l’école'}
                                    </div>
                                    <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                                      {part.messages.length}{' '}
                                      {lang === 'en' ? 'message(s)' : lang === 'pt' ? 'mensagem(ns)' : 'message(s)'}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setEventModalTab('chat')}
                                    style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0056d2', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                                  >
                                    {lang === 'en' ? 'Open chat' : lang === 'pt' ? 'Abrir conversa' : 'Ouvrir la conversation'}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* ONGLET 7 : REQUESTS */}
          {activeTab === 'requests' && (
            <div className="portal-section-card">
              <h3 className="portal-section-card-title">
                <i className="fa-solid fa-comments"></i>
                <span>{pt.reqTabTitle}</span>
              </h3>

              <div className="portal-info-box" style={{ marginBottom: '1.25rem' }}>
                {pt.reqInfo}
              </div>

              {/* Formulaire d'envoi d'une nouvelle demande avec pièce jointe */}
              <form
                onSubmit={handleCreateRequest}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '1.15rem 1.25rem',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.85rem',
                }}
              >
                <div style={{ fontWeight: 750, fontSize: '0.92rem', color: '#0f172a' }}>
                  <i className="fa-solid fa-paper-plane" style={{ color: '#059669', marginRight: '6px' }}></i>
                  {lang === 'en'
                    ? 'Submit a New Request to Administration'
                    : lang === 'pt'
                      ? 'Enviar uma Nova Solicitação à Administração'
                      : 'Envoyer une nouvelle demande à l’administration'}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                      {lang === 'en' ? 'Request Type *' : lang === 'pt' ? 'Tipo de Solicitação *' : 'Type de demande *'}
                    </label>
                    <select
                      value={reqType}
                      onChange={(e) => setReqType(e.target.value as any)}
                      style={{
                        padding: '0.6rem 0.75rem',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        fontSize: '0.86rem',
                        color: '#0f172a',
                      }}
                    >
                      <option value="other">{lang === 'en' ? 'General / Administrative Request' : lang === 'pt' ? 'Solicitação Administrativa' : 'Demande administrative / Autre'}</option>
                      <option value="city_change">{lang === 'en' ? 'Host City Change' : lang === 'pt' ? 'Mudança de Cidade' : 'Changement de Ville d’Accueil'}</option>
                      <option value="a1_brazil">{lang === 'en' ? 'Early A1 Admission in Brazil' : lang === 'pt' ? 'Admissão A1 Presencial no Brasil' : 'Inscription Anticipée A1 Présentiel Brésil'}</option>
                      <option value="offer_access">{lang === 'en' ? 'Special Offer / Exception' : lang === 'pt' ? 'Oferta Especial / Exceção' : 'Demande de dérogation / Offre spéciale'}</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                      {lang === 'en' ? 'Subject *' : lang === 'pt' ? 'Assunto *' : 'Objet de votre demande *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={reqSubject}
                      onChange={(e) => setReqSubject(e.target.value)}
                      placeholder={lang === 'en' ? 'E.g. Passport update or city transfer' : lang === 'pt' ? 'Ex: Atualização de documento' : 'Ex: Demande d’attestation ou changement de ville'}
                      style={{
                        padding: '0.6rem 0.75rem',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        fontSize: '0.86rem',
                        color: '#0f172a',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                    {lang === 'en' ? 'Detailed Message *' : lang === 'pt' ? 'Mensagem detalhada *' : 'Message détaillé *'}
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reqMessage}
                    onChange={(e) => setReqMessage(e.target.value)}
                    placeholder={lang === 'en' ? 'Explain your request clearly...' : lang === 'pt' ? 'Descreva sua solicitação...' : 'Expliquez clairement votre demande à l’administration...'}
                    style={{
                      padding: '0.65rem 0.75rem',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      fontSize: '0.86rem',
                      color: '#0f172a',
                      resize: 'vertical',
                      fontFamily: 'inherit',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem' }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '0.5rem 0.85rem',
                      borderRadius: '10px',
                      border: reqFile ? '1px solid #10b981' : '1px dashed #94a3b8',
                      background: reqFile ? '#ecfdf5' : '#ffffff',
                      color: reqFile ? '#065f46' : '#334155',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <i className={reqFile ? 'fa-solid fa-file-circle-check' : 'fa-solid fa-paperclip'}></i>
                    <span>
                      {reqFile
                        ? reqFile.name
                        : lang === 'en'
                          ? 'Attach a supporting document (PDF, JPG, PNG)'
                          : lang === 'pt'
                            ? 'Anexar documento (PDF, JPG, PNG)'
                            : 'Joindre un document justificatif (PDF, JPG, PNG)'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                      style={{ display: 'none' }}
                      onChange={(e) => setReqFile(e.target.files?.[0] || null)}
                    />
                  </label>

                  <button
                    type="submit"
                    className="portal-action-btn"
                    style={{ background: '#059669' }}
                    disabled={isSendingReq}
                  >
                    <i className="fa-solid fa-paper-plane"></i>{' '}
                    {isSendingReq
                      ? lang === 'en' ? 'Sending...' : lang === 'pt' ? 'Enviando...' : 'Envoi en cours...'
                      : lang === 'en' ? 'Send Request' : lang === 'pt' ? 'Enviar Solicitação' : 'Envoyer ma demande'}
                  </button>
                </div>
              </form>

              {/* Liste des demandes envoyées et retours de l'école */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {studentRequests.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b', fontSize: '0.86rem', border: '1px dashed #cbd5e1', borderRadius: '12px' }}>
                    {lang === 'en'
                      ? 'You have not submitted any requests yet.'
                      : lang === 'pt'
                        ? 'Você ainda não enviou nenhuma solicitação.'
                        : 'Vous n’avez pas encore envoyé de demande à l’administration.'}
                  </div>
                ) : (
                  studentRequests.map((req) => {
                    const statusMap: Record<string, { label: string; bg: string; color: string }> = {
                      open: { label: lang === 'en' ? 'In Review' : lang === 'pt' ? 'Em Análise' : 'En cours d’examen', bg: '#fef3c7', color: '#92400e' },
                      awaiting_student: { label: lang === 'en' ? 'Info Needed' : lang === 'pt' ? 'Aguardando Aluno' : 'Attente retour', bg: '#e0f2fe', color: '#075985' },
                      approved: { label: lang === 'en' ? 'Approved' : lang === 'pt' ? 'Aprovada' : 'Approuvée', bg: '#d1fae5', color: '#065f46' },
                      rejected: { label: lang === 'en' ? 'Rejected' : lang === 'pt' ? 'Recusada' : 'Refusée', bg: '#fee2e2', color: '#991b1b' },
                      cancelled: { label: lang === 'en' ? 'Cancelled' : lang === 'pt' ? 'Cancelada' : 'Annulée', bg: '#f1f5f9', color: '#475569' },
                    };
                    const st = statusMap[req.status] || statusMap.open;

                    return (
                      <div
                        key={req.id}
                        style={{
                          padding: '1rem 1.15rem',
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          background: '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.65rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <div>
                            <div style={{ fontWeight: 750, fontSize: '0.92rem', color: '#0f172a' }}>
                              {req.reference} : {req.subject}
                            </div>
                            <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                              {lang === 'en' ? 'Submitted on' : lang === 'pt' ? 'Enviada em' : 'Envoyée le'} {req.created_at || '—'}
                            </div>
                          </div>
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background: st.bg,
                              color: st.color,
                            }}
                          >
                            {st.label}
                          </span>
                        </div>

                        {req.message && (
                          <div style={{ fontSize: '0.84rem', color: '#334155', lineHeight: 1.5 }}>
                            {req.message}
                          </div>
                        )}

                        {req.attachment_url && (
                          <div>
                            <a
                              href={req.attachment_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                color: '#2563eb',
                                textDecoration: 'none',
                                padding: '4px 10px',
                                borderRadius: '8px',
                                background: '#eff6ff',
                              }}
                            >
                              <i className="fa-solid fa-paperclip"></i>
                              <span>{req.attachment_name || 'Document joint'}</span>
                            </a>
                          </div>
                        )}

                        {/* Retour / Réponse de l'école */}
                        {(req.decision_note || req.admin_attachment_url) && (
                          <div
                            style={{
                              marginTop: '0.25rem',
                              padding: '0.75rem 0.95rem',
                              borderRadius: '10px',
                              background: '#f0fdf4',
                              border: '1px solid #bbf7d0',
                            }}
                          >
                            <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#065f46', marginBottom: '4px' }}>
                              <i className="fa-solid fa-reply" style={{ marginRight: '5px' }}></i>
                              {lang === 'en' ? 'Administration Response' : lang === 'pt' ? 'Resposta da Administração' : 'Réponse de l’Administration'}
                              {req.resolved_at ? ` (${req.resolved_at})` : ''}
                            </div>
                            {req.decision_note && (
                              <div style={{ fontSize: '0.84rem', color: '#14532d', lineHeight: 1.45 }}>
                                {req.decision_note}
                              </div>
                            )}
                            {req.admin_attachment_url && (
                              <a
                                href={req.admin_attachment_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  marginTop: '6px',
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  color: '#065f46',
                                  textDecoration: 'none',
                                  padding: '4px 10px',
                                  borderRadius: '8px',
                                  background: '#d1fae5',
                                }}
                              >
                                <i className="fa-solid fa-download"></i>
                                <span>
                                  {lang === 'en' ? 'Download attached response document' : lang === 'pt' ? 'Baixar documento de resposta' : 'Télécharger le document joint par l’administration'}
                                </span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ONGLET 8 : REFUND */}
          {activeTab === 'refund' && (
            <div className="portal-section-card">
              <h3 className="portal-section-card-title">
                <i className="fa-solid fa-shield-halved"></i>
                <span>{pt.refundTabTitle}</span>
              </h3>

              <div className="portal-info-box" style={{ marginBottom: '1.25rem' }}>
                {pt.refundInfo}
              </div>

              <table className="portal-clean-table">
                <tbody>
                  <tr>
                    <td className="prop">{pt.refPropRate}</td>
                    <td className="val" style={{ color: '#00a859' }}>{pt.refValRate}</td>
                  </tr>
                  <tr>
                    <td className="prop">{pt.refPropReason}</td>
                    <td className="val">{pt.refValReason}</td>
                  </tr>
                  <tr>
                    <td className="prop">{pt.refPropDoc}</td>
                    <td className="val">{pt.refValDoc}</td>
                  </tr>
                  <tr>
                    <td className="prop">{pt.refPropDelay}</td>
                    <td className="val">{pt.refValDelay}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Modal : Payer par autre moyen (Code unique + Redirection vers site externe) */}
      {altPaymentModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setAltPaymentModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.56)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '440px',
              background: '#ffffff',
              borderRadius: '20px',
              padding: '1.75rem',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.28)',
              position: 'relative',
              textAlign: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => setAltPaymentModal(null)}
              aria-label="Fermer"
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                color: '#334155',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.95rem',
              }}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
              {altMethodLabel}
            </h3>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.86rem', color: '#475569' }}>
              {altPaymentModal.description} —{' '}
              <strong style={{ color: '#0f172a' }}>
                {formatMoney(altPaymentModal.amount, altPaymentModal.currency)}
              </strong>
              {altPaymentModal.amountXof > 0 && altPaymentModal.currency !== 'XOF' && (
                <span> ({Math.round(altPaymentModal.amountXof).toLocaleString('fr-FR')} FCFA)</span>
              )}
            </p>

            {altPaymentModal.loading ? (
              <div style={{ padding: '1.75rem 0', color: '#475569', fontSize: '0.9rem', fontWeight: 600 }}>
                <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px', color: '#1e3a8a' }}></i>
                {lang === 'en'
                  ? 'Generating your unique payment reference...'
                  : lang === 'pt'
                    ? 'Gerando sua referência única de pagamento...'
                    : 'Génération de votre référence unique de paiement...'}
              </div>
            ) : altPaymentModal.error ? (
              <div
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#991b1b',
                  borderRadius: '12px',
                  padding: '0.9rem 1rem',
                  fontSize: '0.85rem',
                  marginBottom: '1rem',
                }}
              >
                {altPaymentModal.error}
              </div>
            ) : (
              <>
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1.5px dashed #94a3b8',
                    borderRadius: '14px',
                    padding: '1rem 1.1rem',
                    marginBottom: '1.25rem',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: '#64748b',
                      marginBottom: '0.35rem',
                    }}
                  >
                    {lang === 'en'
                      ? 'Unique Payment Reference (Moov / Mixx)'
                      : lang === 'pt'
                        ? 'Referência Única de Pagamento (Moov / Mixx)'
                        : 'Référence unique de paiement (Moov / Mixx)'}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.6rem',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: '"Courier New", Courier, monospace',
                        fontSize: '1.25rem',
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        color: '#1e3a8a',
                      }}
                    >
                      {altPaymentModal.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(altPaymentModal.code);
                          toast.success(
                            lang === 'en'
                              ? 'Code copied!'
                              : lang === 'pt'
                                ? 'Código copiado!'
                                : 'Code copié !'
                          );
                        }
                      }}
                      title={lang === 'en' ? 'Copy code' : lang === 'pt' ? 'Copiar código' : 'Copier le code'}
                      style={{
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#334155',
                        borderRadius: '8px',
                        padding: '0.32rem 0.55rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <i className="fa-regular fa-copy"></i>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (altPaymentModal.checkoutUrl) {
                      window.location.href = altPaymentModal.checkoutUrl;
                    }
                  }}
                  className="portal-action-btn"
                  style={{
                    width: '100%',
                    background: '#0f172a',
                    color: '#ffffff',
                    padding: '0.85rem 1.25rem',
                    fontSize: '0.95rem',
                    fontWeight: 800,
                    borderRadius: '12px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>
                    {lang === 'en' ? 'Pay' : lang === 'pt' ? 'Pagar' : 'Payer'}
                  </span>
                  <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '0.82rem' }}></i>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentPortalPage;
