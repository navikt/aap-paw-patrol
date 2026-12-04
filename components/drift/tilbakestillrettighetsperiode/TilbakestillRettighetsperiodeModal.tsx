import { BodyShort, Button, Dialog, VStack } from '@navikt/ds-react';
import { ArrowCirclepathReverseIcon } from '@navikt/aksel-icons';
import { useState } from 'react';
import { tilbakestillRettighetsperiodeForTrukketSak } from 'lib/clientApi.ts';
import { formaterPeriode } from 'lib/utils/date.ts';
import { Alert } from 'components/felles/alert/Alert.tsx';

export const TilbakestillRettighetsperiodeModal = ({ saksnummer }: { saksnummer: string }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<{ status: 'success' | 'error' | undefined; message: string }>();

  const onClick = async () => {
    setIsLoading(true);
    setResult({ status: undefined, message: '' });

    try {
      const response = await tilbakestillRettighetsperiodeForTrukketSak(saksnummer);
      if (response.ok) {
        const periode = await response.json();
        setResult({ status: 'success', message: `Ny rettighetsperiode: ${formaterPeriode(periode)}` });
      } else {
        setResult({ status: 'error', message: await response.text() });
      }
    } catch (err) {
      console.log(err);
      setResult({ status: 'error', message: `Noe gikk galt: ${err}` });
    }
    setIsLoading(false);
  };

  return (
    <Dialog>
      <Dialog.Trigger>
        <Button size="xsmall" icon={<ArrowCirclepathReverseIcon />} data-color="danger" variant="secondary">
          Tilbakestill
        </Button>
      </Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Header>
          <Dialog.Title>Tilbakestill rettighetsperiode</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <VStack gap="space-16">
            <Alert variant="warning">
              Rettighetsperioden vil bli tilbakestilt til laveste tilgjengelige periode for bruker. Skal kun gjøres i
              tilfeller hvor søknaden har blitt trukket før automatisk tilbakestilling ble lagt til i systemet.
            </Alert>

            {result?.status === 'success' && <Alert variant="success">{result.message}</Alert>}
            {result?.status === 'error' && <Alert variant="error">{result.message}</Alert>}
          </VStack>
        </Dialog.Body>
        <Dialog.Footer>
          {result?.status === 'success' ? (
            <Dialog.CloseTrigger>
              <Button variant="secondary">Lukk</Button>
            </Dialog.CloseTrigger>
          ) : (
            <>
              <Dialog.CloseTrigger>
                <Button variant="secondary">Avbryt</Button>
              </Dialog.CloseTrigger>
              <Button onClick={onClick} loading={isLoading} data-color="danger">
                Tilbakestill
              </Button>
            </>
          )}
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
};
