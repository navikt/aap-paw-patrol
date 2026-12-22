'use client';

import { useState } from 'react';
import { Button, Heading, InlineMessage, Tag, UNSAFE_Combobox, VStack } from '@navikt/ds-react';
import { Alert } from 'components/felles/alert/Alert.tsx';
import { kjørFraStegIPostmottak } from 'lib/clientApi';
import { formaterBehandlingType } from 'lib/utils/formatting';

const fordelingSteg: Record<string, string> = {
  AVKLAR_FORDELING: 'Avklar fordeling',
};

const dokumenthåndteringSteg: Record<string, string> = {
  DIGITALISER_DOKUMENT: 'Digitaliser dokument',
  OVERLEVER_TIL_FAGSYSTEM: 'Overlever til fagsystem',
};

const journalføringSteg: Record<string, string> = {
  AVKLAR_TEMA: 'Avklar tema',
  AVKLAR_SAK: 'Avklar sak',
  SETT_FAGSAK: 'Sett fagsak',
  ENDELIG_JOURNALFØRING: 'Endelig journalføring',
};

const under18Steg: Record<string, string> = {
  AVKLAR_UNDER18: 'Avklar under 18',
  AVKLAR_UNDER18_SAMTYKKE: 'Avklar under 18 samtykke',
  OPPRETT_UNDER18_SAK: 'Opprett under 18 sak',
  OPPRETT_UNDER18_DOKUMENTBEHANDLINGER: 'Opprett under 18 dokumentbehandlinger',
};

/** Kun steg med status UTREDES, siden backend avviser alle andre. */
export function muligeStegForPostmottak(behandlingstype: string): { label: string; value: string }[] {
  const steg = (() => {
    switch (behandlingstype) {
      case 'ae1998':
        return fordelingSteg;
      case 'ae1999':
        return dokumenthåndteringSteg;
      case 'ae2000':
        return journalføringSteg;
      case 'under18':
        return under18Steg;
      default:
        return {};
    }
  })();
  return Object.entries(steg).map(([value, label]) => ({ label, value }));
}

interface Props {
  behandling: { referanse: string; type: string; status: string };
}

export const KjørFraStegPostmottak = ({ behandling }: Props) => {
  const [steg, setSteg] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState<string>();

  if (behandling.status !== 'UTREDES') {
    return <Alert variant="info">Kan bare kjøre fra steg for behandlinger med status UTREDES.</Alert>;
  }

  const onClick = async () => {
    setMessage(undefined);
    setError(undefined);

    if (!steg) {
      setError('Steg må velges');
      return;
    }

    setIsLoading(true);
    try {
      const res = await kjørFraStegIPostmottak(behandling.referanse, steg);
      if (res.ok) setMessage('ok 👍');
      else setError(await res.text());
    } catch (err) {
      console.log(err);
      setError(`Noe gikk galt: ${err}`);
    }
    setIsLoading(false);
  };

  return (
    <VStack gap="space-16">
      <Heading size="small">Kjør fra steg</Heading>

      <UNSAFE_Combobox
        label="Steg"
        options={muligeStegForPostmottak(behandling.type)}
        multiple={false}
        onToggleSelected={(value, isSelected) => setSteg(isSelected ? value : undefined)}
        shouldAutocomplete={false}
      />

      {steg && (
        <InlineMessage status="info">
          Du setter nå aktivt steg til{' '}
          <Tag size="small" variant="warning">
            {steg}
          </Tag>{' '}
          for <strong>{formaterBehandlingType(behandling.type)}</strong> med referanse:
          <br />
          <strong>{behandling.referanse}</strong>
        </InlineMessage>
      )}

      <div>
        <Button onClick={onClick} loading={isLoading} disabled={!steg}>
          Kjør fra steg
        </Button>
      </div>

      {message && <Alert variant="info">{message} - Last siden på nytt for å se endringen</Alert>}
      {error && <Alert variant="error">{error}</Alert>}
    </VStack>
  );
};
