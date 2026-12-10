import {androidCutoffProgress} from './android-cutoff-recheck.mjs';

export const androidClockObserverProgress = {
  date: '2026-12-04',
  flow: 'messages',
  title: 'Le contrôle complet reste ouvert',
  text: 'Les essais ciblés passent, mais le dernier contrôle complet s’arrête avant la fin. Un relevé plus précis est préparé pour comprendre cet arrêt. Son résultat et les essais de suivi sur téléphone restent à vérifier.',
  source: 'docs/release/evidence/android-clock-observer-2026-12-04/README.md',
};

export const androidBudgetProgress = {
  date: '2026-12-05',
  flow: 'messages',
  title: 'Le contrôle complet a besoin de plus de temps',
  text: 'Le dernier passage a terminé 348 cas sur 354 avant la limite de temps. Le relevé montre que les essais avançaient encore. Le prochain passage dispose de plus de temps pour exécuter tous les mêmes cas.',
  source: 'docs/release/evidence/android-ordinary-budget-2026-12-05/README.md',
};

export const androidFullGateProgress = {
  date: '2026-12-05',
  flow: 'messages',
  title: 'Le contrôle complet passe en simulation',
  text: 'Sur 354 cas, 299 passent et 55 sont ignorés comme prévu. Le scénario de réponse perdue confirme un seul message enregistré après la relance. Les essais de suivi sur téléphone restent à faire.',
  source: 'docs/release/evidence/android-full-gate-c589695d-2026-12-05/README.md',
};

export const androidCaptureTransferProgress = {
  date: '2026-12-05', flow: 'publication', title: 'La copie des captures s’interrompt après la confirmation du parent',
  text: 'La confirmation passe en simulation. La première copie échoue, puis les captures sont récupérées. Le simulateur était le même lors des vérifications avant et après la coupure.',
  source: 'docs/release/evidence/android-matrix-copy-recheck-2026-12-05/guest-recovery-observation.md',
};

export const androidCutoffProgressHistory = [
  { date: '2026-12-05', flow: 'messages', title: 'Le parent retrouve sa conversation après reconnexion',
    text: 'Sur un même téléphone de test, le parent et le conducteur se connectent à tour de rôle et échangent deux messages. Le parent retrouve le fil à son retour et la lecture de la réponse est enregistrée.',
    source: 'docs/release/evidence/android-chat-account-return-app-live-2026-12-05/record-checkpoints.json' },
  { date: '2026-12-05', flow: 'messages', title: 'Le contrôle complet réussit de nouveau en simulation',
    text: 'Sur 354 cas, 299 passent et 55 sont ignorés comme prévu. Les 40 essais complémentaires passent aussi et leurs preuves sont récupérées. Les essais de suivi sur téléphone restent à vérifier.',
    source: 'docs/release/evidence/android-full-gate-1d50ee24-2026-12-05/README.md' },
  { date: '2026-12-05', flow: 'messages', title: 'Le simulateur perd sa connexion pendant la copie des preuves',
    text: 'Dans chacun des quatre passages, 299 cas passent et 55 sont ignorés comme prévu. Le scénario contrôlé réussit avant la coupure pendant la copie de ses preuves. Les scénarios suivants restent à vérifier.',
    source: 'docs/release/evidence/android-matrix-copy-recheck-2026-12-05/FOLLOWUP.md' },
  { date: '2026-12-05', flow: 'messages', title: 'Le brouillon survit à une coupure en simulation',
    text: 'Le brouillon reste disponible pendant la coupure. Après le retour de la connexion, le nouvel envoi est confirmé et les deux messages de l’essai sont enregistrés sans doublon.',
    source: 'docs/release/evidence/android-chat-replay-terminal-d437a5cf-2026-12-05/verified-focused-recovery.json' },
  { date: '2026-12-05', flow: 'messages', title: 'L’essai de messagerie s’arrête à la reconnexion du parent',
    text: 'La première série se termine avec 299 réussites et 55 cas ignorés comme prévu. Après une réponse du conducteur, l’écran d’accueil du parent n’apparaît pas dans le délai de l’essai.',
    source: 'docs/release/evidence/android-chat-replay-terminal-d437a5cf-2026-12-05/verified-summary.json' },
  { date: '2026-12-05', flow: 'messages', title: 'Le contrôle complet repasse en simulation',
    text: 'Sur 354 cas, 299 passent et 55 sont ignorés comme prévu. Les 40 essais complémentaires passent et leurs preuves sont récupérées. Les essais de suivi sur téléphone restent à faire.',
    source: 'docs/release/evidence/android-full-gate-896060f3-2026-12-05/README.md' },
  { date: '2026-12-05', flow: 'messages', title: 'La copie s’interrompt de nouveau en simulation',
    text: 'Les 354 cas de la première série se terminent, puis la copie des preuves s’interrompt. Dans un essai de messagerie séparé, la connexion mobile du simulateur reste indisponible.',
    source: 'docs/release/evidence/android-repeat-copy-e1f114ec-2026-12-05/README.md' },
  { date: '2026-12-05', flow: 'messages', title: 'Le nouveau contrôle s’arrête pendant une copie',
    text: 'Les 354 cas de la première série se terminent. La connexion au simulateur se coupe pendant la copie des preuves de réservation. Le premier contrôle complet reste disponible dans l’historique.',
    source: 'docs/release/evidence/android-repeat-copy-6af62e3d-2026-12-05/README.md' },
  androidFullGateProgress, androidBudgetProgress, androidClockObserverProgress, androidCutoffProgress,
];
