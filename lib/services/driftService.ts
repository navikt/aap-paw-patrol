import { fetchProxy } from 'lib/services/fetchProxy';
import { isDev, isLocal } from '@navikt/aap-felles-utils';
import { components as PostmottakComponents } from 'lib/types/generated/postmottak';
import { components as UtbetalComponents } from 'lib/types/generated/utbetal';
import { components as BehandlingsflytComponents } from 'lib/types/generated/behandlingsflyt';
import type { UtbetalingsmeldingDto } from 'lib/types/utbetaling';

type VurderingerDriftsinfoDto =
  PostmottakComponents['schemas']['no.nav.aap.postmottak.api.drift.VurderingerDriftsinfo'];
type JournalpostDriftsinfoDto =
  PostmottakComponents['schemas']['no.nav.aap.postmottak.api.drift.JournalpostDriftsinfoDto'];
type PersonSøkJournalposterDto =
  PostmottakComponents['schemas']['no.nav.aap.postmottak.api.drift.PersonSøkDriftsinfoDto'];
export type EttersendForPersonRequest =
  PostmottakComponents['schemas']['no.nav.aap.postmottak.api.drift.EttersendForPersonRequest'];
type EttersendForPersonResponse =
  PostmottakComponents['schemas']['no.nav.aap.postmottak.api.drift.EttersendForPersonResponse'];
type AvstemmingsrapportDto = PostmottakComponents['schemas']['no.nav.aap.postmottak.api.drift.AvstemmingsrapportDto'];
type UtbetalingStatusDto = UtbetalComponents['schemas']['no.nav.aap.utbetal.admin.UtbetalingStatusDto'];
type UtbetalingStatusAntallDto = UtbetalComponents['schemas']['no.nav.aap.utbetal.admin.UtbetalingStatusAntallDto'];
type MigreringsStatusDto = UtbetalComponents['schemas']['no.nav.aap.utbetal.admin.UtbetalingMigreringStatusDto'];
type UtbetalingstidslinjeDto = UtbetalComponents['schemas']['no.nav.aap.utbetal.admin.UtbetalingstidslinjeDto'];
type MigreringsresultatDto = UtbetalComponents['schemas']['no.nav.aap.utbetal.migrering.MigreringsresultatDto'];
export type JobbInfo = BehandlingsflytComponents['schemas']['no.nav.aap.motor.api.JobbInfoDto'];
export type JobbKommentar = BehandlingsflytComponents['schemas']['no.nav.aap.motor.Kommentar'];
type AvbrytJobbRequest =
  BehandlingsflytComponents['schemas']['no.nav.aap.motor.api.`MotorApiKt$motorApi$1$7$AvbrytJobbRequest`'];

export type AppNavn =
  | 'behandlingsflyt'
  | 'brev'
  | 'postmottak'
  | 'dokumentinnhenting'
  | 'statistikk'
  | 'utbetal'
  | 'oppgave'
  | 'meldekort'
  | 'api-intern'
  | 'innsending';

export interface AppInfo {
  name: AppNavn;
  displayName: string;
}

export const appInfo: AppInfo[] = [
  {
    name: 'behandlingsflyt',
    displayName: 'Behandlingsflyt',
  },
  {
    name: 'brev',
    displayName: 'Brev',
  },
  {
    name: 'postmottak',
    displayName: 'Postmottak',
  },
  {
    name: 'dokumentinnhenting',
    displayName: 'Dokumentinnhenting',
  },
  {
    name: 'statistikk',
    displayName: 'Statistikk',
  },
  {
    name: 'oppgave',
    displayName: 'Oppgave',
  },
  { name: 'meldekort', displayName: 'Meldekort' },
  { name: 'utbetal', displayName: 'Utbetal' },
  { name: 'api-intern', displayName: 'api-intern' },
  { name: 'innsending', displayName: 'Innsending' },
];

interface BaseUrlAndScope {
  baseUrl: string;
  scope: string;
}

export const getBaseUrlAndScopeForApp = async (appNavn: AppNavn): Promise<BaseUrlAndScope> => {
  if (appNavn === 'behandlingsflyt') {
    return {
      baseUrl: process.env.BEHANDLING_API_BASE_URL ?? '',
      scope: process.env.BEHANDLING_API_SCOPE ?? '',
    };
  }
  if (appNavn === 'brev') {
    return {
      baseUrl: process.env.BREV_API_BASE_URL ?? '',
      scope: process.env.BREV_API_SCOPE ?? '',
    };
  }
  if (appNavn === 'postmottak') {
    return {
      baseUrl: process.env.POSTMOTTAK_API_BASE_URL ?? '',
      scope: process.env.POSTMOTTAK_API_SCOPE ?? '',
    };
  }
  if (appNavn === 'dokumentinnhenting') {
    return {
      baseUrl: process.env.DOKUMENTINNHENTING_API_BASE_URL ?? '',
      scope: process.env.DOKUMENTINNHENTING_API_SCOPE ?? '',
    };
  }
  if (appNavn === 'statistikk') {
    return {
      baseUrl: process.env.STATISTIKK_API_BASE_URL ?? '',
      scope: process.env.STATISTIKK_API_SCOPE ?? '',
    };
  }
  if (appNavn === 'oppgave') {
    return {
      baseUrl: process.env.OPPGAVE_API_BASE_URL ?? '',
      scope: process.env.OPPGAVE_API_SCOPE ?? '',
    };
  }
  if (appNavn === 'meldekort') {
    return { baseUrl: process.env.MELDEKORT_API_BASE_URL ?? '', scope: process.env.MELDEKORT_API_SCOPE ?? '' };
  }
  if (appNavn === 'utbetal') {
    return { baseUrl: process.env.UTBETAL_API_BASE_URL ?? '', scope: process.env.UTBETAL_API_SCOPE ?? '' };
  }
  if (appNavn === 'api-intern') {
    return { baseUrl: process.env.API_INTERN_BASE_URL ?? '', scope: process.env.API_INTERN_SCOPE ?? '' };
  }
  if (appNavn === 'innsending') {
    return { baseUrl: process.env.INNSENDING_API_BASE_URL ?? '', scope: process.env.INNSENDING_API_SCOPE ?? '' };
  }
  assertUnreachable(appNavn);
  throw new Error(`Ukjent app: ${appNavn}`);
};

function assertUnreachable(inp: never) {
  throw new Error(`Umulig ${inp}`);
}

export const hentFeilendeJobber = async (appNavn: AppNavn) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/feilende`;
  return await fetchProxy<JobbInfo[]>(url, scope, 'GET');
};

export const hentAntallFeilendeJobber = async (appNavn: AppNavn) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/feilende/antall`;
  try {
    return await fetchProxy<number>(url, scope, 'GET');
  } catch {
    return -1;
  }
};

export const hentPlanlagteJobber = async (appNavn: AppNavn) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/planlagte-jobber`;
  return await fetchProxy<JobbInfo[]>(url, scope, 'GET');
};

export const rekjørJobb = async (appNavn: AppNavn, jobbId: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/rekjor/${jobbId}`;
  return await fetchProxy<string>(url, scope, 'GET');
};

export const kjørJobb = async (appNavn: AppNavn, jobbId: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/${jobbId}/kjor`;
  return await fetchProxy<string>(url, scope, 'POST');
};

export const avbrytJobb = async (appNavn: AppNavn, jobbId: string, body: AvbrytJobbRequest) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/avbryt/${jobbId}`;
  return await fetchProxy<string>(url, scope, 'POST', body);
};

export const rekjørFeiledeJobber = async (appNavn: AppNavn) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/rekjorAlleFeilede`;
  return await fetchProxy<string>(url, scope, 'GET');
};

/*
 * Kun ment for bruk i dev
 */
export const avbrytFeiledeJobber = async (appNavn: AppNavn) => {
  if (isDev() || isLocal()) {
    const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
    const url = `${baseUrl}/drift/api/jobb/avbrytAlleFeilede`;
    return await fetchProxy<string>(url, scope, 'GET');
  } else {
    throw new Error('Kan ikke avbryte feilede jobber i prod');
  }
};

export const leggTilKommentar = async (appNavn: AppNavn, jobbId: string, kommentar: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/${jobbId}/leggTilKommentar`;
  return await fetchProxy<string>(url, scope, 'POST', { kommentar });
};

export const hentSisteKjørteJobber = async (appNavn: AppNavn) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp(appNavn);
  const url = `${baseUrl}/drift/api/jobb/sisteKjørte`;
  return await fetchProxy<JobbInfo[]>(url, scope, 'GET');
};

export const hentUtbetalingFeilstatus = async () => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('utbetal');
  const url = `${baseUrl}/admin/status`;
  return await fetchProxy<UtbetalingStatusDto>(url, scope, 'GET');
};

export const hentUtbetalingStatusAntall = async () => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('utbetal');
  const url = `${baseUrl}/admin/utbetalingsmelding/status`;
  return await fetchProxy<UtbetalingStatusAntallDto>(url, scope, 'GET');
};

export const hentUtbetalingsmeldinger = async (saksnummer: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('utbetal');
  const url = `${baseUrl}/admin/utbetalingsmelding/${encodeURIComponent(saksnummer)}`;
  return await fetchProxy<UtbetalingsmeldingDto[]>(
    url,
    scope,
    'GET',
    undefined,
    undefined,
    'hent-utbetalingsmeldinger'
  );
};

export const hentMigreringsStatus = async () => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('utbetal');
  const url = `${baseUrl}/admin/migrering/status`;
  return await fetchProxy<MigreringsStatusDto>(url, scope, 'GET');
};

export const hentUtbetalingstidslinje = async (saksnummer: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('utbetal');
  const url = `${baseUrl}/admin/utbetalingstidslinje/${saksnummer}`;
  return await fetchProxy<UtbetalingstidslinjeDto>(url, scope, 'GET');
};

export const migrerAntallSaker = async (maxAntall: number, dryRun: boolean) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('utbetal');
  const url = `${baseUrl}/migrering`;
  return await fetchProxy<MigreringsresultatDto>(url, scope, 'POST', { maxAntall, dryRun });
};

export const migrerSak = async (saksnummer: string, dryRun: boolean) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('utbetal');
  const url = `${baseUrl}/migrering/sak`;
  return await fetchProxy<MigreringsresultatDto>(url, scope, 'POST', { saksnummer, dryRun });
};

export const kjørFraSteg = async (behandlingsreferanse: string, steg: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('behandlingsflyt');
  const url = `${baseUrl}/api/drift/behandling/${behandlingsreferanse}/kjor-fra-steg`;
  return await fetchProxy<undefined>(url, scope, 'POST', { steg });
};

export const prosesserBehandling = async (behandlingsreferanse: string, skalForberede: boolean) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('behandlingsflyt');
  const url = `${baseUrl}/api/drift/behandling/${behandlingsreferanse}/prosesser`;
  return await fetchProxy<undefined>(url, scope, 'POST', { skalForberede });
};

export const utvidRettighetsperiodeOgKjørFraStart = async (behandlingsreferanse: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('behandlingsflyt');
  const url = `${baseUrl}/api/drift/behandling/${behandlingsreferanse}/utvid-rettighetsperiode-og-kjor-fra-start`;
  return await fetchProxy<undefined>(url, scope, 'POST', {});
};

export const avbrytBrev = async (bestillingsreferanse: string, begrunnelse: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('behandlingsflyt');

  const url = `${baseUrl}/api/drift/brev/${bestillingsreferanse}/avbryt`;
  return await fetchProxy<string>(url, scope, 'POST', { begrunnelse });
};

export const triggProsesserBehandlingIPostmottak = async (referanse: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('postmottak');
  const url = `${baseUrl}/api/drift/behandling/${referanse}/prosesser`;
  return await fetchProxy<undefined>(url, scope, 'POST', {});
};

export const kjørFraStegIPostmottak = async (referanse: string, steg: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('postmottak');
  const url = `${baseUrl}/api/drift/behandling/${referanse}/kjor-fra-steg`;
  return await fetchProxy<undefined>(url, scope, 'POST', { steg });
};

export const kopierJournalpostIPostmottak = async (referanse: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('postmottak');
  const url = `${baseUrl}/api/drift/journalpost/${referanse}/kopier-journalpost`;
  return await fetchProxy<string>(url, scope, 'POST', {});
};

export const hentJournalpostInfo = async (journalpostId: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('postmottak');
  const url = `${baseUrl}/api/drift/journalpost/${journalpostId}/info`;
  return await fetchProxy<JournalpostDriftsinfoDto>(url, scope, 'GET');
};

export const hentPostmottakVurderinger = async (referanse: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('postmottak');
  const url = `${baseUrl}/api/drift/journalpost/${encodeURIComponent(referanse)}/vurderinger`;
  return await fetchProxy<VurderingerDriftsinfoDto>(url, scope, 'GET');
};

export const hentJournalposterForPerson = async (ident: string) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('postmottak');
  const url = `${baseUrl}/api/drift/person/journalposter/søk`;
  return await fetchProxy<PersonSøkJournalposterDto>(url, scope, 'POST', { ident });
};

export const hentJoarkAvstemming = async () => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('postmottak');
  return await fetchProxy<AvstemmingsrapportDto>(`${baseUrl}/api/drift/joark-avstemming`, scope, 'GET');
};

export const ettersendDokumentForPerson = async (payload: EttersendForPersonRequest) => {
  const { baseUrl, scope } = await getBaseUrlAndScopeForApp('postmottak');
  const url = `${baseUrl}/api/drift/ettersend-for-person`;
  return await fetchProxy<EttersendForPersonResponse>(url, scope, 'POST', payload);
};
