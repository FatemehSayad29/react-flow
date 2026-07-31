import { isRouteErrorResponse, useRouteError } from 'react-router';

export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <div className="panel-error">
        <h2>{error.status}</h2>
        <p>{typeof error.data === 'string' ? error.data : error.statusText}</p>
      </div>
    );
  }

  return (
    <div className="panel-error">
      <h2>Unexpected error</h2>
      <p>{error instanceof Error ? error.message : 'Unknown error'}</p>
    </div>
  );
}
