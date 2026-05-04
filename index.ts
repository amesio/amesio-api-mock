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
 * Header name used to force a specific mock response by status name.
 */
const MOCK_RESPONSE_HEADER = 'X-Mock-Response-Name';

/**
 * Generated mock route definitions from the API specification.
 */
const routes: MockRoute[] = [
  {
    operationId: 'v1-events-create-event',
    method: 'post',
    path: '/v1/events',
    errors: [
      {
        statusCode: 500,
        statusName: 'InternalServerError',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 400,
        statusName: 'BadRequest',
        body: {
          kind: 'error',
          details: {},
        },
      },
      {
        statusCode: 403,
        statusName: 'Forbidden',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 404,
        statusName: 'NotFound',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 401,
        statusName: 'Unauthorized',
        body: {
          kind: 'error',
        },
      },
    ],
    success: {
      statusCode: 201,
      statusName: 'Created',
      body: {},
    },
  },
  {
    operationId: 'v1-events-create-event-invite',
    method: 'post',
    path: '/v1/events/:eventId/invites',
    errors: [
      {
        statusCode: 500,
        statusName: 'InternalServerError',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 400,
        statusName: 'BadRequest',
        body: {
          kind: 'error',
          details: {},
        },
      },
      {
        statusCode: 403,
        statusName: 'Forbidden',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 404,
        statusName: 'NotFound',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 401,
        statusName: 'Unauthorized',
        body: {
          kind: 'error',
        },
      },
    ],
    success: {
      statusCode: 201,
      statusName: 'Created',
      body: {},
    },
  },
  {
    operationId: 'v1-users-whoami',
    method: 'get',
    path: '/v1/whoami',
    errors: [
      {
        statusCode: 500,
        statusName: 'InternalServerError',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 400,
        statusName: 'BadRequest',
        body: {
          kind: 'error',
          details: {},
        },
      },
      {
        statusCode: 403,
        statusName: 'Forbidden',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 404,
        statusName: 'NotFound',
        body: {
          kind: 'error',
        },
      },
      {
        statusCode: 401,
        statusName: 'Unauthorized',
        body: {
          kind: 'error',
        },
      },
    ],
    success: {
      statusCode: 200,
      statusName: 'OK',
      body: {
        kind: 'user',
        id: '8e64b84a-10d0-461b-a964-eb0dd56eae59',
        createdAt: 605_660_400_000,
        updatedAt: 1_097_013_600_000,
        deletedAt: null,
        name: 'John Doe',
        email: 'user@example.com',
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
  ])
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

/**
 * Middleware that logs incoming request details.
 *
 * @returns Express request handler
 */
const logHandler = (): RequestHandler => {
  return async (req, _res, next) => {
    logger.info({
      req: {
        method: req.method,
        url: req.url,
        headers: req.headers,
        params: req.params,
        query: req.query,
        body: req.body,
      },
    }, 'Request');

    next();
  };
};

/**
 * Middleware that sets the X-Powered-By header.
 *
 * @returns Express request handler
 */
const defaultHandler = (): RequestHandler => {
  return async (_req, res, next) => {
    res.header('X-Powered-By', 'amesio.com');

    next();
  };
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

// middleware

server.use(cors());
server.use(compression());
server.use(bodyParser.json());
server.use(bodyParser.urlencoded({
  extended: true,
}));
server.use(logHandler());
server.use(defaultHandler());

// routes

/**
 * Returns route coverage statistics.
 */
server.get('/_coverage', (_req, res) => {
  const entries = [
    ...coverage.values(),
  ];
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
const sortedRoutes = [
  ...routes,
].sort((a, b) => {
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

for (const route of sortedRoutes) {
  const existingRouteKey = `${route.method}:${route.path}`;
  const isDuplicate = sortedRoutes.filter((r) => `${r.method}:${r.path}` === existingRouteKey).length > 1;

  if (isDuplicate) {
    // For duplicate method+path combos, register once and handle all matching operationIds
    const duplicates = sortedRoutes.filter((r) => `${r.method}:${r.path}` === existingRouteKey);
    const isFirst = duplicates[0].operationId === route.operationId;

    if (!isFirst) {
      // Skip — already registered by the first duplicate
      continue;
    }

    server[route.method](route.path, (req, res) => {
      // Increment coverage for ALL routes sharing this path
      for (const dup of duplicates) {
        const entry = coverage.get(dup.operationId);
        if (entry) {
          entry.callCount++;
        }
      }

      // Use the first route's config for the response
      const mockResponseName = req.header('X-Mock-Response-Name');
      const targetRoute = mockResponseName
        ? duplicates.find((d) => d.errors.some((e: any) => e.statusName === mockResponseName)) || route
        : route;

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

/**
 * Express error handler that logs errors and returns 500.
 *
 * @returns Express error request handler
 */
const errorHandler = (): ErrorRequestHandler => {
  return async (err, _req, res, _next) => {
    logger.error({
      err,
    }, 'Internal Server Error');

    res.status(500);
    res.json({
      error: 'Internal Server Error',
    });
  };
};

server.use(errorHandler());

/**
 * Starts the mock server on the configured port.
 */
const instance = server.listen(PORT, () => {
  logger.info({
    PORT,
  }, `Server listening on port ${PORT}`);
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
