import { useParams } from 'react-router-dom';
import { getProtocolById } from '../data/registry';
import { ProtocolWorkspace } from '../features/protocol-overview/ProtocolWorkspace';
import { NotFoundRoute } from './NotFoundRoute';

export function ProtocolRoute() {
  const { id } = useParams<{ id: string }>();
  const protocol = getProtocolById(id);

  if (!protocol) {
    return <NotFoundRoute />;
  }

  return <ProtocolWorkspace protocol={protocol} />;
}
