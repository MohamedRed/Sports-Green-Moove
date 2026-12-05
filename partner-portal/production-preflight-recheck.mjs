export const productionPreflightRecheckProgress = {
  date: '2026-11-22',
  flow: 'booking',
  title: 'Le service en ligne doit rejoindre la version à tester',
  text: 'Le contrôle confirme que les réservations, les contacts d’urgence et plusieurs autres parcours attendent encore la mise à jour du service en ligne. La préparation précise les changements et les décisions nécessaires avant les essais de publication sur téléphone.',
  source: 'docs/release/evidence/production-release-preflight-2026-11-22/README.md',
};
import {productionPreflightProgress, releaseGateProgress} from './production-release-preflight.mjs';


export const productionReleaseProgress = [
  { date: '2026-12-05', flow: 'booking', title: 'Un téléphone de test est de nouveau accessible',
    text: 'L’application s’ouvre et revient après une mise en arrière-plan ou un arrêt forcé. Le mode hors ligne a pu être activé puis désactivé. Les essais connectés et le suivi simultané restent à vérifier.',
    source: 'docs/release/evidence/android-app-live-reactivation-2026-12-05/README.md' },
  { date: '2026-12-05', flow: 'tracking', title: 'Le mode économie d’énergie fonctionne sur un téléphone de test',
    text: 'Le réglage s’active sur un téléphone et l’application ouvre le formulaire d’inscription. Le réglage initial est ensuite rétabli. Le suivi pendant un trajet avec ce mode reste à tester.',
    source: 'docs/release/evidence/android-power-saving-app-live-2026-12-05/README.md' },
  { date: '2026-12-05', flow: 'tracking', title: 'Le suivi avec l’écran verrouillé reste à vérifier',
    text: 'Le geste de verrouillage était désactivé sur le téléphone de test. La session s’est terminée avant de pouvoir vérifier le suivi d’un trajet avec l’écran verrouillé.',
    source: 'docs/release/evidence/android-screen-lock-app-live-2026-12-05/README.md' },
  { date: '2026-12-05', flow: 'tracking', title: 'La position de test reste à confirmer sur le téléphone',
    text: 'Le point choisi apparaît sur la carte du service de test. La session s’arrête alors que l’envoi au téléphone est encore indiqué comme en cours. La réaction de l’application à une perte de signal reste à vérifier en trajet.',
    source: 'docs/release/evidence/android-gps-app-live-2026-12-05/README.md' },
  { date: '2026-12-05', flow: 'booking', title: 'L’accès aux téléphones de test doit être rétabli',
    text: 'Le service de test demande de réactiver l’accès aux appareils avant de lancer une session. Les essais connectés attendent aussi le déploiement de la mise à jour du service en ligne.',
    source: 'docs/release/evidence/provider-prerequisite-review-2026-10-28/README.md' },
  { date: '2026-12-05', flow: 'booking', title: 'Les versions en service sont identifiées avant la mise à jour',
    text: 'Les archives du service ont été vérifiées et les versions qui reçoivent les requêtes sont identifiées. Un essai de restauration reste à faire avant le déploiement.',
    source: 'docs/release/evidence/production-routing-recheck-2026-12-05/deployed-archive-audit.json' },
  { date: '2026-12-05', flow: 'booking', title: 'Les essais sur téléphone attendent la mise à jour du service',
    text: 'Le contrôle du service en ligne confirme que les essais de réservation, de contact d’urgence, de messagerie et de notifications restent en attente. Ils reprendront après le déploiement de la mise à jour.',
    source: 'docs/release/evidence/production-routing-recheck-2026-12-05/authenticated-inventory.json' },
  { date: '2026-12-05', flow: 'booking', title: 'Des fonctions restent indisponibles en ligne',
    text: 'Les adresses de démarrage et de consultation d’un trajet répondent au contrôle de disponibilité. Sept fonctions contrôlées restent indisponibles, dont les réservations, les contacts d’urgence et la messagerie. Les essais sur téléphone attendent encore la mise à jour.',
    source: 'docs/release/evidence/production-routing-recheck-2026-12-05/README.md' },
  productionPreflightRecheckProgress,
  productionPreflightProgress,
  releaseGateProgress,
];
