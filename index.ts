/*
 * Copyright (c) Amesio <support@amesio.com>
 */

/* eslint-disable @typescript-eslint/no-unused-vars */

/*
 * Module dependencies
 */

import express, {
  type Request,
  type Response,
  type RequestHandler,
  type ErrorRequestHandler,
} from 'express';
import compression from 'compression';
import bodyParser from 'body-parser';
import cors from 'cors';
import { pino } from 'pino';

/*
 * Module types
 */

/**
 * Shape of a mock error response returned by the server.
 */
type MockErrorResponse = {
  statusCode: number;
  statusName: string;
  body: Record<string, unknown>;
};

/**
 * Route definition for the mock server including success and error responses.
 */
type MockRoute = {
  operationId: string;
  method: 'post' | 'get';
  path: string;
  errors: MockErrorResponse[];
  success: {
    statusCode: number;
    statusName: string;
    body?: Record<string, unknown>;
  };
};

/**
 * Tracks invocation count for a single mock route.
 */
type MockCoverageEntry = {
  operationId: string;
  method: string;
  path: string;
  callCount: number;
};

/*
 * Module variables
 */

/**
 * Server port number, configurable via MOCK_SERVER_PORT environment variable.
 */
const PORT = Number(process.env.MOCK_SERVER_PORT || 3003);

/**
 * Interface the server binds, configurable via MOCK_SERVER_HOST. Loopback by
 * default: run on a laptop, a mock answering every route with canned success
 * should not be reachable from the rest of the network. The container image
 * sets 0.0.0.0, because inside its own network namespace loopback is
 * unreachable from the published port.
 */
const HOST = process.env.MOCK_SERVER_HOST || '127.0.0.1';

/**
 * Header name used to force a specific mock response by status name.
 */
const MOCK_RESPONSE_HEADER = 'X-Mock-Response-Name';

/**
 * Generated mock route definitions from the API specification.
 */
const routes: MockRoute[] = [
  {
    operationId: 'client.v1.events.createEvent',
    method: 'post',
    path: '/v1/events',
    errors: [
      {
        statusCode: 400,
        statusName: 'BadRequest',
        body: {
  "kind": "error",
  "code": "BadRequest"
},
      },
      {
        statusCode: 401,
        statusName: 'Unauthorized',
        body: {
  "kind": "error",
  "code": "Unauthorized"
},
      },
      {
        statusCode: 403,
        statusName: 'Forbidden',
        body: {
  "kind": "error",
  "code": "Forbidden"
},
      },
      {
        statusCode: 404,
        statusName: 'NotFound',
        body: {
  "kind": "error",
  "code": "NotFound"
},
      },
      {
        statusCode: 500,
        statusName: 'InternalServerError',
        body: {
  "kind": "error",
  "code": "InternalServerError"
},
      },
    ],
    success: {
      statusCode: 200,
      statusName: 'OK',
      body: {
  "kind": "event",
  "id": "33c026bb-7141-4acf-b732-b4c36ddc095d",
  "title": "Spring Networking Meetup",
  "description": "A networking meetup for local founders and engineers. Coffee and snacks provided.",
  "eventMode": "standard",
  "eventType": "meetup",
  "startAt": "2025-04-01T09:00:00Z",
  "endAt": "2025-04-01T10:00:00Z",
  "timezone": "America/New_York",
  "visibility": "public",
  "status": "published",
  "maxParticipants": 30,
  "location": "The Hub, 123 Main St, New York, NY",
  "locationLat": 40.7128,
  "locationLng": -74.006,
  "organizerId": "4d5e6f7a-8b9c-4d0e-af1b-2c3d4e5f6a7b",
  "goingCount": 12,
  "slug": "spring-networking-meetup",
  "pageViewCount": 248,
  "coverImageUrl": "https://cdn.amesio.com/events/spring-networking-meetup/cover.jpg",
  "ogCardUrl": "https://cdn.amesio.com/events/spring-networking-meetup/og-card.png",
  "moderationStatus": "approved",
  "createdAt": 1740787200000,
  "updatedAt": 1741392000000
},
    },
  },
  {
    operationId: 'client.v1.events.createEventInvite',
    method: 'post',
    path: '/v1/events/:eventId/invites',
    errors: [
      {
        statusCode: 400,
        statusName: 'BadRequest',
        body: {
  "kind": "error",
  "code": "BadRequest"
},
      },
      {
        statusCode: 401,
        statusName: 'Unauthorized',
        body: {
  "kind": "error",
  "code": "Unauthorized"
},
      },
      {
        statusCode: 403,
        statusName: 'Forbidden',
        body: {
  "kind": "error",
  "code": "Forbidden"
},
      },
      {
        statusCode: 404,
        statusName: 'NotFound',
        body: {
  "kind": "error",
  "code": "NotFound"
},
      },
      {
        statusCode: 500,
        statusName: 'InternalServerError',
        body: {
  "kind": "error",
  "code": "InternalServerError"
},
      },
    ],
    success: {
      statusCode: 200,
      statusName: 'OK',
      body: {
  "id": "5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c8d",
  "eventId": "33c026bb-7141-4acf-b732-b4c36ddc095d",
  "invitedBy": "4d5e6f7a-8b9c-4d0e-af1b-2c3d4e5f6a7b",
  "role": "participant",
  "method": "email",
  "status": "pending",
  "createdAt": 1740787200000
},
    },
  },
  {
    operationId: 'client.v1.users.whoAmI',
    method: 'get',
    path: '/v1/auth/whoami',
    errors: [
      {
        statusCode: 400,
        statusName: 'BadRequest',
        body: {
  "kind": "error",
  "code": "BadRequest"
},
      },
      {
        statusCode: 401,
        statusName: 'Unauthorized',
        body: {
  "kind": "error",
  "code": "Unauthorized"
},
      },
      {
        statusCode: 403,
        statusName: 'Forbidden',
        body: {
  "kind": "error",
  "code": "Forbidden"
},
      },
      {
        statusCode: 404,
        statusName: 'NotFound',
        body: {
  "kind": "error",
  "code": "NotFound"
},
      },
      {
        statusCode: 500,
        statusName: 'InternalServerError',
        body: {
  "kind": "error",
  "code": "InternalServerError"
},
      },
    ],
    success: {
      statusCode: 200,
      statusName: 'OK',
      body: {
  "kind": "user",
  "id": "8e64b84a-10d0-461b-a964-eb0dd56eae59",
  "name": "John Doe",
  "email": "user@example.com",
  "avatarUrl": "https://cdn.amesio.com/avatars/V1StGXR8_Z5jdHi6B-myT.webp",
  "avatarConfig": {
    "type": "avatar",
    "config": {
      "skin": "pale",
      "top": "shortFlat",
      "hairColor": "blonde",
      "clothing": "shirtCrewNeck",
      "eyes": "default",
      "eyebrows": "defaultNatural",
      "mouth": "default",
      "backgroundColor": "#E5E5E5"
    }
  },
  "avatarReview": {
    "status": "pending",
    "submittedAt": "2026-09-23T10:30:00.000Z",
    "decidedAt": null,
    "previewUrl": null
  }
},
    },
  },
];

/**
 * coverage
 *
 * Tracks how many times each route has been called.
 * Use `GET /_coverage` to retrieve the report and `POST /_coverage/reset` to reset counters.
 */
const coverage = new Map<string, MockCoverageEntry>(
  routes.map((route) => [
    route.operationId,
    {
      operationId: route.operationId,
      method: route.method,
      path: route.path,
      callCount: 0,
    },
  ]),
);

/*
 * Module
 */

/**
 * Express server instance for the mock API.
 */
const server = express();

/**
 * Pino logger instance for request and error logging.
 */
const logger = pino();

// Method and path only. Headers carry the caller's bearer token and cookies,
// query strings can carry tokens, and bodies whatever the caller typed
// (passwords included): SDK tests and local clients point real credentials at
// this server, and the log outlives the run.
const logHandler: RequestHandler = async (req, _res, next) => {
  logger.info({
    req: {
      method: req.method,
      path: req.path,
    },
  }, 'Request');

  next();
};

const defaultHandler: RequestHandler = async (_req, res, next) => {
  res.header('X-Powered-By', 'amesio.com');

  next();
};

/**
 * Resolves and sends the appropriate mock response based on route config and request headers.
 *
 * @param route - The mock route configuration
 * @param req - The incoming Express request
 * @param res - The Express response object
 */
const handleMockResponse = (route: MockRoute, req: Request, res: Response): void => {
  res.header('X-Operation-Id', route.operationId);

  const entry = coverage.get(route.operationId);

  if (entry) {
    entry.callCount++;
  }

  const mockResponseName = req.header(MOCK_RESPONSE_HEADER);

  if (mockResponseName) {
    const errorMatch = route.errors.find((error) => error.statusName === mockResponseName);

    if (errorMatch) {
      res.status(errorMatch.statusCode);

      if (errorMatch.body) {
        res.json(errorMatch.body);
      } else {
        res.send();
      }      

      return;
    }
  }

  res.status(route.success.statusCode);

  if (route.success.body) {
    res.json(route.success.body);
  } else {
    res.send();
  }
};

server.use(cors());
server.use(compression());
server.use(bodyParser.json());
server.use(bodyParser.urlencoded({
  extended: true,
}));
server.use(logHandler);
server.use(defaultHandler);

/**
 * Returns route coverage statistics.
 */
server.get('/_coverage', (_req, res) => {
  const entries = [...coverage.values()];
  const total = entries.length;
  const called = entries.filter((entry) => entry.callCount > 0).length;
  const uncalled = entries.filter((entry) => entry.callCount === 0);

  res.json({
    total,
    called,
    uncalled: uncalled.length,
    percentage: total > 0 ? Math.round((called / total) * 100) : 0,
    routes: entries,
  });
});

/**
 * Resets all route call counters to zero.
 */
server.post('/_coverage/reset', (_req, res) => {
  for (const entry of coverage.values()) {
    entry.callCount = 0;
  }

  res.status(204);
  res.send();
});

/**
 * Sort routes so static paths are registered before parameterized paths.
 * This prevents Express from matching `/users/search` against `/users/:userId`.
 */
const sortedRoutes = [...routes].sort((a, b) => {
  const aSegments = a.path.split('/');
  const bSegments = b.path.split('/');
  const maxLen = Math.max(aSegments.length, bSegments.length);

  for (let i = 0; i < maxLen; i++) {
    const aIsParam = aSegments[i]?.startsWith(':') ?? false;
    const bIsParam = bSegments[i]?.startsWith(':') ?? false;

    if (aIsParam && !bIsParam) return 1;
    if (!aIsParam && bIsParam) return -1;
  }

  return 0;
});

const routeGroups = new Map<string, MockRoute[]>();
for (const route of sortedRoutes) {
  const key = `${route.method}:${route.path}`;
  const group = routeGroups.get(key) ?? [];
  group.push(route);
  routeGroups.set(key, group);
}

for (const route of sortedRoutes) {
  const existingRouteKey = `${route.method}:${route.path}`;
  const group = routeGroups.get(existingRouteKey)!;

  if (group.length > 1) {
    // For duplicate method+path combos, register once and handle all matching operationIds
    const isFirst = group[0].operationId === route.operationId;

    if (!isFirst) {
      continue;
    }

    server[route.method](route.path, (req, res) => {
      const mockResponseName = req.header(MOCK_RESPONSE_HEADER);
      const targetRoute = mockResponseName
        ? group.find((d) => d.errors.some((e: any) => e.statusName === mockResponseName)) || route
        : route;

      // Increment coverage for non-target duplicates sharing this path;
      // handleMockResponse increments targetRoute.
      for (const dup of group) {
        if (dup.operationId !== targetRoute.operationId) {
          const entry = coverage.get(dup.operationId);
          if (entry) {
            entry.callCount++;
          }
        }
      }

      handleMockResponse(targetRoute, req, res);
    });
  } else {
    server[route.method](route.path, (req, res) => {
      handleMockResponse(route, req, res);
    });
  }
}

/**
 * Catch-all handler for unmatched routes.
 */
server.all('*', (_req, res) => {
  res.status(404);
  res.json({
    message: 'Resource not found',
  });
});

const errorHandler: ErrorRequestHandler = async (err, _req, res, _next) => {
  logger.error({
    err,
  }, 'Internal Server Error');

  res.status(500);
  res.json({
    error: 'Internal Server Error',
  });
};

server.use(errorHandler);

/**
 * Starts the mock server on the configured port.
 */
const instance = server.listen(PORT, HOST, () => {
  logger.info({
    HOST,
    PORT,
  }, `Server listening on ${HOST}:${PORT}`);
});

/**
 * Handles SIGTERM and SIGINT for clean server shutdown.
 */
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down');
  instance.close();
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down');
  instance.close();
});
