/**
 * Work2Job - Custom Domain Foundation
 *
 * Modelo y utilidades para que un negocio configure su dominio personalizado.
 * La verificación DNS real se conectará mediante un proveedor que implemente
 * DomainVerificationProvider; aquí se deja el ciclo de vida completo y un
 * proveedor de demostración.
 */

export type DomainStatus = 'not_configured' | 'pending_verification' | 'verified' | 'error';

export type DomainRecordType = 'CNAME' | 'ALIAS' | 'A' | 'TXT';

export interface DomainDnsRecord {
  type: DomainRecordType;
  /** Nombre relativo del registro (@ para el dominio raíz). */
  name: string;
  value: string;
  ttl: number;
  purpose: 'routing' | 'verification';
}

export interface BusinessDomainConfig {
  hostname: string;
  status: DomainStatus;
  verificationToken: string;
  dnsRecords: DomainDnsRecord[];
  requestedAt?: string;
  verifiedAt?: string;
  lastCheckedAt?: string;
  error?: string;
}

export const DOMAIN_ROUTING_TARGET = 'sites.work2job.com';
export const DOMAIN_VERIFICATION_PREFIX = '_work2job-verification';

export function createVerificationToken(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `w2j-${Date.now().toString(36)}-${random}`;
}

export function createDefaultDomainConfig(): BusinessDomainConfig {
  return {
    hostname: '',
    status: 'not_configured',
    verificationToken: '',
    dnsRecords: [],
  };
}

/**
 * Limpia lo que el usuario suele pegar (https://, rutas, mayúsculas).
 */
export function normalizeHostname(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\.$/, '');
}

export interface HostnameValidation {
  valid: boolean;
  error?: string;
  hostname: string;
}

export function validateHostname(raw: string): HostnameValidation {
  const hostname = normalizeHostname(raw);

  if (!hostname) {
    return { valid: false, error: 'Escribe un dominio.', hostname };
  }
  if (hostname.length > 253) {
    return { valid: false, error: 'El dominio es demasiado largo.', hostname };
  }
  if (!hostname.includes('.')) {
    return { valid: false, error: 'El dominio debe incluir una extensión, por ejemplo .com.', hostname };
  }
  if (hostname.includes(' ')) {
    return { valid: false, error: 'El dominio no puede contener espacios.', hostname };
  }

  const labels = hostname.split('.');
  const labelPattern = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

  for (const label of labels) {
    if (!labelPattern.test(label)) {
      return {
        valid: false,
        error: 'Usa solo letras, números y guiones; cada parte no puede empezar ni terminar con guion.',
        hostname,
      };
    }
  }

  if (!/^[a-z]{2,}$/.test(labels[labels.length - 1])) {
    return { valid: false, error: 'La extensión del dominio no es válida.', hostname };
  }

  return { valid: true, hostname };
}

export function isApexDomain(hostname: string): boolean {
  return normalizeHostname(hostname).split('.').length === 2;
}

export function buildDomainDnsRecords(hostname: string, token: string): DomainDnsRecord[] {
  const normalized = normalizeHostname(hostname);
  const routingName = isApexDomain(normalized) ? '@' : normalized;

  return [
    {
      type: isApexDomain(normalized) ? 'ALIAS' : 'CNAME',
      name: routingName,
      value: DOMAIN_ROUTING_TARGET,
      ttl: 3600,
      purpose: 'routing',
    },
    {
      type: 'TXT',
      name: `${DOMAIN_VERIFICATION_PREFIX}.${normalized}`,
      value: token,
      ttl: 3600,
      purpose: 'verification',
    },
  ];
}

export function applyHostnameToDomain(
  current: BusinessDomainConfig,
  rawHostname: string
): BusinessDomainConfig {
  const validation = validateHostname(rawHostname);
  if (!validation.valid) {
    return {
      ...current,
      hostname: validation.hostname,
      status: 'error',
      error: validation.error,
      dnsRecords: [],
    };
  }

  const hostname = validation.hostname;
  const sameHostname = current.hostname === hostname;
  const token = sameHostname && current.verificationToken
    ? current.verificationToken
    : createVerificationToken();

  return {
    hostname,
    status: 'pending_verification',
    verificationToken: token,
    dnsRecords: buildDomainDnsRecords(hostname, token),
    requestedAt: sameHostname ? current.requestedAt ?? new Date().toISOString() : new Date().toISOString(),
    verifiedAt: sameHostname ? current.verifiedAt : undefined,
    lastCheckedAt: undefined,
    error: undefined,
  };
}

export function markDomainVerified(
  current: BusinessDomainConfig,
  checkedAt: string = new Date().toISOString()
): BusinessDomainConfig {
  return {
    ...current,
    status: 'verified',
    verifiedAt: checkedAt,
    lastCheckedAt: checkedAt,
    error: undefined,
  };
}

export function markDomainPending(
  current: BusinessDomainConfig,
  error?: string
): BusinessDomainConfig {
  return {
    ...current,
    status: error ? 'error' : 'pending_verification',
    lastCheckedAt: new Date().toISOString(),
    error,
  };
}

export function removeDomain(): BusinessDomainConfig {
  return createDefaultDomainConfig();
}

export function isDomainVerified(domain: BusinessDomainConfig | undefined | null): boolean {
  return domain?.status === 'verified' && !!domain?.hostname;
}

export function getDomainUrl(domain: BusinessDomainConfig | undefined | null): string | null {
  if (!isDomainVerified(domain) || !domain?.hostname) return null;
  return `https://${domain.hostname}`;
}

// ============================================
// PROVEEDOR DE VERIFICACIÓN
// ============================================

export interface DomainVerificationResult {
  verified: boolean;
  checkedAt: string;
  error?: string;
}

export interface DomainVerificationProvider {
  name: string;
  check(hostname: string, token: string): Promise<DomainVerificationResult>;
}

/**
 * Proveedor de demostración: simula la consulta DNS. Al conectar el backend
 * real, se reemplaza por una implementación que consulte los registros TXT.
 */
export const demoDomainVerificationProvider: DomainVerificationProvider = {
  name: 'demo',
  async check(hostname, token) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    const checkedAt = new Date().toISOString();

    if (!hostname || !token) {
      return { verified: false, checkedAt, error: 'Falta el dominio o el token de verificación.' };
    }

    return { verified: true, checkedAt };
  },
};

export interface DomainStatusInfo {
  label: string;
  tone: 'neutral' | 'warning' | 'success' | 'danger';
  description: string;
}

export function getDomainStatusInfo(status: DomainStatus): DomainStatusInfo {
  switch (status) {
    case 'pending_verification':
      return {
        label: 'Pendiente de verificación',
        tone: 'warning',
        description: 'Agrega los registros DNS y verifica el dominio.',
      };
    case 'verified':
      return {
        label: 'Verificado',
        tone: 'success',
        description: 'El dominio está conectado correctamente.',
      };
    case 'error':
      return {
        label: 'Con error',
        tone: 'danger',
        description: 'Revisa el dominio y los registros DNS.',
      };
    default:
      return {
        label: 'Sin configurar',
        tone: 'neutral',
        description: 'Aún no has conectado un dominio personalizado.',
      };
  }
}
