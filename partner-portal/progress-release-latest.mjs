import {bookingServerRecheckProgress} from './booking-server-recheck.mjs';
import {latestIosProgress} from './progress-ios-latest.mjs';
import {iosReservationFixtureProgress} from './ios-reservation-fixture-pass.mjs';
import {androidNovemberRerunProgress} from './android-november-rerun.mjs';
import {iosParentAccountFixturePassProgress, iosParentAccountGestureRecheckProgress,
  iosParentContactFixturePassProgress, iosParentContactRecheckProgress} from './ios-parent-contact-recheck.mjs';
import {verificationBoundariesProgress} from './verification-boundaries.mjs';
import {verificationFollowupProgress} from './verification-followup.mjs';
import {ios584FixtureResultProgress} from './ios-584-fixture-result.mjs';
import {ios6e89FixtureResultProgress} from './ios-6e89-fixture-result.mjs';
import {publicationPriceProgress} from './publication-price.mjs';
import {iosViewportRecheckProgress} from './ios-viewport-recheck.mjs';
import {currentChatRecoveryProgress} from './current-chat-recovery.mjs';
import {iosD56FixturePassProgress} from './ios-d56-fixture-pass.mjs';
import {iosAutomatedAcceptanceProgress} from './ios-automated-acceptance.mjs';
import {iosLatestRecheckProgress} from './ios-latest-recheck.mjs';
import {protocolQuerySecurityProgress} from './protocol-query-security.mjs';
import {iosSearchSelectionProgress} from './ios-search-selection.mjs';
import {ios959RecheckProgress} from './ios-959-recheck.mjs';
import {nativeNetwork959Progress} from './native-network-959.mjs';
import {ios376AcceptanceProgress} from './ios-376-acceptance.mjs';
import {nativeCopy376Progress} from './native-copy-376.mjs';
import {nativeMatrix964Progress} from './native-matrix-964.mjs';
import {ios0fbRecheckProgress} from './ios-0fb-recheck.mjs';
import {iosMembershipRecheck964Progress} from './ios-membership-recheck-964.mjs';
import {ios6fbAcceptanceProgress} from './ios-6fb-acceptance.mjs';
import {iosChildAccountProgress} from './ios-child-account.mjs';
import {nativeCutoff142Progress} from './native-cutoff-142.mjs';
import {iosChildBindingProgress} from './ios-child-binding.mjs';
import {nativeMatrix115Progress} from './native-matrix-115.mjs';
import {iosChildPresentationProgress} from './ios-child-presentation.mjs';
import {iosD3AcceptanceProgress} from './ios-d3-acceptance.mjs';
import {iosRewardNavigationProgress} from './ios-reward-navigation.mjs';
import {iosParentReservationsProgress} from './ios-parent-reservations.mjs';
import {nativeLoginRecheckProgress} from './native-login-recheck.mjs';
import {iosParentRowProgress} from './ios-parent-row.mjs';
import {emergencyDialerProgress} from './emergency-dialer-pixel.mjs';
import {androidTeamAccessRetryProgress} from './android-team-access-retry.mjs';
import {androidAppLiveStartupProgress} from './android-app-live-pixel-10.mjs';
import {androidTeamPhoneCheckpointProgress, androidTeamPhoneRepeatProgress} from './android-team-phone-checkpoint.mjs';
import {androidTeamDraftReplayProgress} from './android-team-draft-replay.mjs';
import {sessionRestorationProgress} from './session-restoration-flow.mjs';
import {androidCaptureTransferProgress} from './android-clock-observer-progress.mjs';

export const latestReleaseProgress = [
  androidTeamPhoneRepeatProgress,
  androidTeamDraftReplayProgress,
  androidTeamPhoneCheckpointProgress,
  androidAppLiveStartupProgress,
  androidTeamAccessRetryProgress,
  { date: '2026-12-05', flow: 'emergency-contact', title: 'L’écran d’appel se ferme aussi sur un autre téléphone',
    text: 'Depuis l’écran d’accueil ou la liste des applications, l’ouverture de l’écran d’appel renvoie à l’accueil. Le passage depuis le bouton de contact d’urgence reste à vérifier.',
    source: 'docs/release/evidence/emergency-dialer-oneplus-android15-2026-12-05/README.md' },
  { date: '2026-12-05', flow: 'emergency-contact', title: 'Le clavier d’appel s’affiche brièvement',
    text: 'Après le lancement, le téléphone revient à l’accueil. Le passage depuis le bouton de contact d’urgence reste à vérifier.',
    source: 'docs/release/evidence/emergency-dialer-galaxy-android16-2026-12-05/README.md' },
  emergencyDialerProgress,
  { date: '2026-12-05', flow: 'child-emergency', title: 'Les onze essais iPhone passent en simulation',
    text: 'Les onze essais d’écran passent sur simulateur, dont l’accès de l’enfant au contact d’urgence. Le suivi en trajet et les notifications restent à vérifier sur téléphone.',
    source: 'docs/release/evidence/ios-fixture-gate-c589695-2026-12-05/README.md' },
  sessionRestorationProgress,
  androidCaptureTransferProgress,
  { date: '2026-12-05', flow: 'payments', title: 'La configuration des paiements est vérifiée',
    text: 'Les paiements et virements sont activés. Les notifications de paiement sont configurées et les adresses de retour répondent. Le rapprochement d’un paiement lié à un trajet reste à vérifier.',
    source: 'docs/release/evidence/stripe-production-recheck-2026-12-05.md' },
  iosParentAccountFixturePassProgress, iosParentAccountGestureRecheckProgress,
  iosParentContactFixturePassProgress, iosParentContactRecheckProgress,
  iosReservationFixtureProgress, androidNovemberRerunProgress,
  iosParentRowProgress, nativeLoginRecheckProgress,
  iosParentReservationsProgress, iosRewardNavigationProgress, iosD3AcceptanceProgress,
  iosChildPresentationProgress, nativeMatrix115Progress, iosChildBindingProgress, nativeCutoff142Progress,
  iosChildAccountProgress, ios6fbAcceptanceProgress, ios0fbRecheckProgress, iosMembershipRecheck964Progress,
  nativeMatrix964Progress, nativeCopy376Progress, ios376AcceptanceProgress, nativeNetwork959Progress,
  iosSearchSelectionProgress, protocolQuerySecurityProgress, ios959RecheckProgress, iosLatestRecheckProgress,
  iosAutomatedAcceptanceProgress, iosD56FixturePassProgress, currentChatRecoveryProgress, iosViewportRecheckProgress,
  publicationPriceProgress, ios6e89FixtureResultProgress, ios584FixtureResultProgress, verificationFollowupProgress,
  verificationBoundariesProgress, bookingServerRecheckProgress, ...latestIosProgress,
];
