const PERF_LOG_EVENT_ID_PATTERN = /^pt_[0-9a-f]{32}_[0-9]{1,15}$/;
const configuredPerfLogEventId = process.env.OPENPANEL_PERF_LOG_EVENT_ID;
const perfLogEventId =
  configuredPerfLogEventId &&
  PERF_LOG_EVENT_ID_PATTERN.test(configuredPerfLogEventId)
    ? configuredPerfLogEventId
    : undefined;

export function selectedPerfLogEventId(nlogId: unknown): string | undefined {
  return nlogId === perfLogEventId ? perfLogEventId : undefined;
}

export function selectedPerfLogTrackBody(body: unknown): string | undefined {
  if (!perfLogEventId) {
    return undefined;
  }
  const trackBody = body as
    | { payload?: { properties?: { nlog_id?: unknown } } }
    | undefined;
  return selectedPerfLogEventId(trackBody?.payload?.properties?.nlog_id);
}

const EVENT_ID_PATTERN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function ingestEventLogId(id: unknown): string | undefined {
  return typeof id === 'string' && EVENT_ID_PATTERN.test(id) ? id : undefined;
}

const ERROR_FIELD_PATTERN = /^[A-Za-z0-9_]{1,64}$/;
const REDIS_REPLY_CODE_PATTERN =
  /^(OOM|WRONGTYPE|READONLY|MISCONF|NOAUTH|NOPERM|BUSY|LOADING|CLUSTERDOWN|CROSSSLOT|TRYAGAIN|MOVED|ASK)(?: |$)/;

function errorField(value: unknown): string | undefined {
  return typeof value === 'string' && ERROR_FIELD_PATTERN.test(value)
    ? value
    : undefined;
}

/** Driver errors can contain Redis arguments, SQL excerpts or rejected JSON. */
export function summarizeIngestError(error: unknown) {
  if (!(error instanceof Error)) {
    return { name: 'UnknownError' };
  }
  const { name, message, code, type } = error as Error & {
    code?: unknown;
    type?: unknown;
  };
  return {
    name: errorField(name) ?? 'Error',
    code:
      errorField(code) ??
      (typeof code === 'number' && Number.isSafeInteger(code)
        ? String(code)
        : undefined) ??
      (name === 'ReplyError'
        ? REDIS_REPLY_CODE_PATTERN.exec(message)?.[1]
        : undefined),
    type: errorField(type),
  };
}
