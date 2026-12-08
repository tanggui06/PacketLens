import { useParams, useSearchParams } from 'react-router-dom';
import { getProtocolById } from '../data/registry';
import { ProtocolWorkspace } from '../features/protocol-overview/ProtocolWorkspace';
import { NotFoundRoute } from './NotFoundRoute';

export function ProtocolRoute() {
  const { id, index } = useParams<{ id: string; index?: string }>();
  const [searchParams] = useSearchParams();
  const protocol = getProtocolById(id);

  if (!protocol) {
    return <NotFoundRoute />;
  }

  const parsedIndex = index && /^\d+$/.test(index) ? Number(index) : undefined;
  const initialStepNumber =
    parsedIndex !== undefined && parsedIndex >= 1 && parsedIndex <= protocol.timeline.steps.length
      ? parsedIndex
      : undefined;
  const initialView = searchParams.get('view') === 'sequence' ? 'sequence' : 'topology';
  const initialPacketId = searchParams.get('packet') ?? undefined;
  const initialFieldId = searchParams.get('field') ?? undefined;

  return (
    <ProtocolWorkspace
      protocol={protocol}
      initialStepNumber={initialStepNumber}
      initialView={initialView}
      initialPacketId={initialPacketId}
      initialFieldId={initialFieldId}
    />
  );
}
