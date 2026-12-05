import {sessionCurrentImages} from './review-display-recovery.mjs';

const source = 'docs/release/evidence/session-restoration-native-2026-10-20/';
const rotationRetest = 'docs/release/evidence/android-session-restoration-proxy-wait-2026-12-05/README.md';

export const sessionRestorationProgress = {
  date: '2026-12-05', title: 'Le parent retrouve son compte après une erreur',
  text: 'En simulation, l’erreur reste visible en paysage. Après « Réessayer », le même compte revient et l’accueil reste accessible en portrait.',
  flow: 'session-restoration', source: rotationRetest,
};

export function createSessionRestorationFlow() {
  return { id: 'session-restoration', title: 'Reconnexion après une erreur', status: 'partial', checkedAt: '2026-10-29',
    latestEvidence: 'local',
    summary: 'Le parent retrouve son compte après Réessayer et reste connecté en tournant l’écran, en local.',
    verified: 'L’essai local du 29 octobre passe : erreur visible, Réessayer, puis même compte et profil retrouvés. Deux captures sont ajoutées.',
    remaining: 'Rejouer sur téléphone après une vraie coupure. Les interruptions précédentes restent à expliquer.',
    rotationRetest: { source: rotationRetest, checkedAt: sessionRestorationProgress.date },
    restorationRecheck: { source: 'docs/release/evidence/session-restoration-transport-2026-10-21/results.json', checkedAt: '2026-10-21' },
    restorationRecovery: { source: 'docs/release/evidence/session-restoration-native-2026-10-21/session-restoration-results.json', checkedAt: '2026-10-21' },
    ui: { source: source + 'session-restoration-results.json', checkedAt: '2026-10-20', groups: ['session-restoration'] },
    images: [...sessionCurrentImages, ...['session-recheck-', 'session-recovery-'].flatMap((prefix, group) => ['error', 'rotated-error', 'recovered', 'restored'].map((id, index) => ({
      file: prefix + id, landscape: index === 1 || index === 2,
      alt: ['Erreur de reprise de session', 'Même erreur après passage en paysage',
        'Accueil retrouvé après Réessayer', 'Même accueil au retour en portrait'][index] + `, essai local du ${group ? 20 : 21} octobre`,
    })))], source: 'docs/release/evidence/review-display-recovery-2026-10-29/README.md' };
}
