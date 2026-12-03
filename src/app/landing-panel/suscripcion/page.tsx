/**
 * Work2Job - Landing Subscription (compatibilidad)
 * La página de suscripción se unificó en /landing-panel/pagos.
 */

import { redirect } from 'next/navigation';

export default function LandingSubscriptionPage() {
  redirect('/landing-panel/pagos');
}
