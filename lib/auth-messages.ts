// Traduit les erreurs de Supabase Auth en messages clairs.
const MESSAGES: Record<string, string> = {
  invalid_credentials: "E-mail ou mot de passe incorrect.",
  email_not_confirmed:
    "Ton adresse n'est pas encore confirmée. Clique sur le lien reçu par e-mail.",
  user_already_exists: "Un compte existe déjà avec cette adresse e-mail.",
  email_exists: "Un compte existe déjà avec cette adresse e-mail.",
  email_address_invalid: "Cette adresse e-mail n'est pas valide.",
  email_address_not_authorized:
    "Le site ne peut pas encore envoyer d'e-mail à cette adresse.",
  weak_password:
    "Ce mot de passe est trop simple. Choisis-en un plus long, d'au moins 6 caractères.",
  same_password: "Choisis un mot de passe différent de l'ancien.",
  over_email_send_rate_limit:
    "Trop d'e-mails envoyés pour le moment. Réessaie dans une heure.",
  over_request_rate_limit: "Trop d'essais. Attends quelques minutes.",
  signup_disabled: "Les inscriptions sont fermées pour le moment.",
  user_banned: "Ce compte est suspendu.",
  otp_expired: "Ce lien a expiré ou a déjà été utilisé.",
  session_not_found: "Ta session a expiré. Demande un nouveau lien.",
  // Lien ouvert dans un autre navigateur que celui de l'inscription.
  bad_code_verifier:
    "Ton adresse est sans doute confirmée, mais ce lien a été ouvert dans un autre navigateur. Essaie de te connecter.",
  flow_state_not_found: "Ce lien a expiré ou a déjà été utilisé.",
  flow_state_expired: "Ce lien a expiré ou a déjà été utilisé.",
};

export const ERREUR_INCONNUE =
  "Une erreur est survenue. Réessaie dans un instant.";

export function messageDepuisCode(code: string | null | undefined) {
  return (code && MESSAGES[code]) || ERREUR_INCONNUE;
}

export function messageErreur(error: unknown) {
  if (typeof error !== "object" || error === null) return ERREUR_INCONNUE;
  const { code, name } = error as { code?: string; name?: string };
  if (name === "AuthSessionMissingError") return MESSAGES.session_not_found;
  if (name === "AuthRetryableFetchError") {
    return "Le serveur ne répond pas. Réessaie dans un instant.";
  }
  return messageDepuisCode(code);
}
