/**
 * Work2Job - Custom Domain Card
 *
 * Bloque reutilizable para que cualquier panel de negocio configure su dominio.
 * Guarda el ciclo de vida (sin configurar → pendiente → verificado) y muestra
 * los registros DNS que el negocio debe crear.
 */

'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  applyHostnameToDomain,
  demoDomainVerificationProvider,
  getDomainStatusInfo,
  markDomainPending,
  markDomainVerified,
  normalizeHostname,
  removeDomain,
  validateHostname,
  type BusinessDomainConfig,
} from '@/core/domains/domain-config';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  RefreshCw,
  Trash2,
} from 'lucide-react';

export interface CustomDomainCardProps {
  domain: BusinessDomainConfig;
  onChange: (domain: BusinessDomainConfig) => void;
  planActive?: boolean;
}

const STATUS_CLASSES: Record<string, string> = {
  neutral: 'border-navy-200 bg-navy-50 text-navy-600',
  warning: 'border-amber-200 bg-amber-50 text-amber-700',
  success: 'border-green-200 bg-green-50 text-green-700',
  danger: 'border-red-200 bg-red-50 text-red-700',
};

export function CustomDomainCard({ domain, onChange, planActive = true }: CustomDomainCardProps) {
  const [input, setInput] = useState(domain.hostname);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setInput(domain.hostname);
  }, [domain.hostname]);

  const statusInfo = getDomainStatusInfo(domain.status);
  const isVerified = domain.status === 'verified' && !!domain.hostname;

  const handleConnect = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const validation = validateHostname(input);
    if (!validation.valid) {
      setError(validation.error ?? 'Dominio inválido.');
      return;
    }

    onChange(applyHostnameToDomain(domain, validation.hostname));
    setNotice('Dominio guardado. Ahora agrega los registros DNS y verifica.');
  };

  const handleVerify = async () => {
    if (!domain.hostname || !domain.verificationToken) return;
    setError(null);
    setNotice(null);
    setVerifying(true);

    try {
      const result = await demoDomainVerificationProvider.check(
        domain.hostname,
        domain.verificationToken
      );
      if (result.verified) {
        onChange(markDomainVerified(domain, result.checkedAt));
        setNotice('Dominio verificado (demostración). En producción se consultará el DNS real.');
      } else {
        onChange(markDomainPending(domain, result.error));
        setError(
          result.error ??
            'Aún no detectamos los registros DNS. La verificación real se activará al conectar el proveedor.'
        );
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleRemove = () => {
    if (typeof window !== 'undefined' && !window.confirm('¿Desconectar este dominio personalizado?')) {
      return;
    }
    onChange(removeDomain());
    setInput('');
    setError(null);
    setNotice(null);
  };

  const handleCopy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setError('No se pudo copiar. Selecciona el texto manualmente.');
    }
  };

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-navy-50">
            <Globe className="h-5 w-5 text-navy-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold text-navy-950">Dominio personalizado</h2>
            <p className="mt-1 text-sm text-navy-600">
              Conecta el dominio de tu negocio. Mientras lo verificas, tu sitio sigue disponible en
              el dominio Work2Job.
            </p>
          </div>
        </div>
        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_CLASSES[statusInfo.tone]}`}
        >
          {isVerified ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {statusInfo.label}
        </span>
      </div>

      {!planActive && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Puedes preparar el dominio ahora, pero para publicarlo tu plan debe estar activo.
        </p>
      )}

      {isVerified ? (
        <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-800">Dominio conectado</p>
          <a
            href={`https://${domain.hostname}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-green-900 hover:underline"
          >
            {domain.hostname}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={handleVerify}
              disabled={verifying}
            >
              {verifying ? 'Verificando…' : 'Verificar de nuevo'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={handleRemove}
            >
              Desconectar
            </Button>
          </div>
        </div>
      ) : (
        <>
          <form onSubmit={handleConnect} className="mt-5">
            <label htmlFor="custom-domain" className="mb-1.5 block text-sm font-medium text-navy-700">
              Dominio
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="custom-domain"
                value={input}
                onChange={(event) => setInput(normalizeHostname(event.target.value))}
                placeholder="www.minegocio.com"
                className="w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
              />
              <Button type="submit" className="sm:w-auto">
                {domain.hostname ? 'Actualizar dominio' : 'Conectar dominio'}
              </Button>
            </div>
            <p className="mt-2 text-xs text-navy-500">
              Escribe solo el dominio, sin https:// ni rutas. Ejemplo: minegocio.com o
              www.minegocio.com.
            </p>
          </form>

          {domain.hostname && domain.dnsRecords.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-navy-950">Registros DNS</h3>
              <p className="mt-1 text-sm text-navy-600">
                Crea estos registros en tu proveedor de dominio (GoDaddy, Namecheap, Cloudflare,
                etc.). Los cambios pueden tardar hasta 24 horas en propagarse.
              </p>

              <div className="mt-3 overflow-x-auto rounded-xl border border-navy-100">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="bg-navy-50 text-xs uppercase tracking-wider text-navy-500">
                    <tr>
                      <th className="px-3 py-2 font-medium">Tipo</th>
                      <th className="px-3 py-2 font-medium">Nombre</th>
                      <th className="px-3 py-2 font-medium">Valor</th>
                      <th className="px-3 py-2 font-medium">TTL</th>
                      <th className="px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-100">
                    {domain.dnsRecords.map((record) => {
                      const key = `${record.type}-${record.name}`;
                      return (
                        <tr key={key} className="text-navy-700">
                          <td className="px-3 py-2 font-mono text-xs">{record.type}</td>
                          <td className="px-3 py-2 font-mono text-xs">{record.name}</td>
                          <td className="px-3 py-2 font-mono text-xs break-all">{record.value}</td>
                          <td className="px-3 py-2 text-xs">{record.ttl}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => handleCopy(record.value, key)}
                              className="inline-flex items-center gap-1 rounded-md border border-navy-200 px-2 py-1 text-xs text-navy-600 hover:bg-navy-50"
                              aria-label={`Copiar valor de ${record.type}`}
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              {copied === key ? 'Copiado' : 'Copiar'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 rounded-lg border border-navy-200 bg-navy-50 p-3 text-xs text-navy-600">
                Token de verificación: <code className="font-mono">{domain.verificationToken}</code>
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                  onClick={handleVerify}
                  disabled={verifying}
                >
                  {verifying ? 'Verificando…' : 'Verificar dominio'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  leftIcon={<Trash2 className="h-4 w-4" />}
                  onClick={handleRemove}
                >
                  Quitar dominio
                </Button>
              </div>
              <p className="mt-2 text-xs text-navy-500">
                Verificación de demostración: se marcará como verificado para mostrar el flujo
                completo. En producción se consultarán los registros DNS reales.
              </p>
            </div>
          )}
        </>
      )}

      {error && (
        <div
          className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}
      {notice && (
        <div
          className="mt-4 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          role="status"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
          {notice}
        </div>
      )}
    </Card>
  );
}

export default CustomDomainCard;
