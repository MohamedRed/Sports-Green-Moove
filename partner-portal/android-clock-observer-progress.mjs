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

export const androidCutoffProgressHistory = [
  androidFullGateProgress, androidBudgetProgress, androidClockObserverProgress, androidCutoffProgress,
];
