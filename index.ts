#!/usr/bin/env node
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
  method: 'delete' | 'patch' | 'post' | 'get' | 'put';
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
    operationId: 'client.v1.apps.cancelAddedEvent',
    method: 'delete',
    path: '/v1/apps/added-events/:externalRef',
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
  "isCancelled": true
},
    },
  },
  {
    operationId: 'client.v1.apps.updateAddedEvent',
    method: 'patch',
    path: '/v1/apps/added-events/:externalRef',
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
  "calendarId": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "eventId": "e5f6a7b8-c9d0-4e1f-8a2b-4c5d6e7f8a9b",
  "externalRef": "reservation-8841"
},
    },
  },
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
    operationId: 'client.v1.finance.getWorkspaceInvoiceSummary',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/invoice-summaries/:invoiceId',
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
  "kind": "invoice_summary",
  "invoiceId": "c3d4e5f6-a7b8-4901-bcde-f12345678901",
  "number": "INV-2025-0042",
  "amount": 12000,
  "currency": "EUR",
  "amountScale": 2,
  "status": "paid",
  "issuedAt": 1740585600000,
  "createdAt": 1740585600000,
  "updatedAt": 1740585600000
},
    },
  },
  {
    operationId: 'client.v1.finance.listWorkspaceInvoiceSummaries',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/invoice-summaries',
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
  "items": [
    {
      "kind": "invoice_summary",
      "invoiceId": "c3d4e5f6-a7b8-4901-bcde-f12345678901",
      "number": "INV-2025-0042",
      "amount": 12000,
      "currency": "EUR",
      "amountScale": 2,
      "status": "paid",
      "issuedAt": 1740585600000,
      "createdAt": 1740585600000,
      "updatedAt": 1740585600000
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.finance.listWorkspacePayments',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/payments',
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
  "items": [
    {
      "kind": "payment",
      "paymentId": "b2d9f3a1-7c04-4e8b-a12d-9e3f5c6d7e8f",
      "eventId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "amount": 29.99,
      "currency": "EUR",
      "status": "paid",
      "createdAt": 605660400000
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.staff.listStaffTimeOff',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/staff/time-off',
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
  "items": [
    {
      "kind": "staff-time-off",
      "id": "1765324800000_a1b2c3d4",
      "externalRef": "personio-8841",
      "staffId": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
      "startAt": "2026-12-10T00:00:00.000Z",
      "endAt": "2026-12-12T00:00:00.000Z",
      "createdAt": 1764579600000,
      "updatedAt": 1764579600000
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.staff.removeStaffTimeOff',
    method: 'delete',
    path: '/v1/workspaces/:workspaceId/staff/:memberId/time-off/:externalRef',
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
  "externalRef": "personio-8841"
},
    },
  },
  {
    operationId: 'client.v1.staff.upsertStaffTimeOff',
    method: 'put',
    path: '/v1/workspaces/:workspaceId/staff/:memberId/time-off/:externalRef',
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
  "kind": "staff-time-off",
  "id": "1765324800000_a1b2c3d4",
  "externalRef": "personio-8841",
  "staffId": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
  "startAt": "2026-12-10T00:00:00.000Z",
  "endAt": "2026-12-12T00:00:00.000Z",
  "createdAt": 1764579600000,
  "updatedAt": 1764579600000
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
  {
    operationId: 'client.v1.webhooks.createWebhookSubscription',
    method: 'post',
    path: '/v1/integrations/webhooks',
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
  "kind": "webhook",
  "id": "w1x2y3z4-a5b6-7890-cdef-ab1234567890",
  "url": "https://example.com",
  "eventTypes": [
    "test-eventTypes"
  ],
  "secret": "whsec_3f9a0c1d2e4b5a6978c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4"
},
    },
  },
  {
    operationId: 'client.v1.webhooks.deleteWebhookSubscription',
    method: 'delete',
    path: '/v1/integrations/webhooks/:webhookId',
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
      body: {},
    },
  },
  {
    operationId: 'client.v1.webhooks.getWebhookSubscription',
    method: 'get',
    path: '/v1/integrations/webhooks/:webhookId',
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
  "kind": "webhook",
  "id": "f1e2d3c4-b5a6-4978-8c1d-2e3f4a5b6c7d",
  "url": "https://example.com/webhooks/amesio",
  "eventTypes": [
    "booking.created",
    "booking.state-changed"
  ]
},
    },
  },
  {
    operationId: 'client.v1.webhooks.listWebhookDeliveries',
    method: 'get',
    path: '/v1/integrations/webhooks/:webhookId/deliveries',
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
  "items": [
    {
      "kind": "webhook-delivery",
      "id": "a1b2c3d4-e5f6-4789-8a1b-2c3d4e5f6a7b",
      "webhookId": "f1e2d3c4-b5a6-4978-8c1d-2e3f4a5b6c7d",
      "eventType": "booking.created",
      "status": "delivered",
      "responseCode": 200,
      "attemptedAt": 1097013600000
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.webhooks.listWebhookSubscriptions',
    method: 'get',
    path: '/v1/integrations/webhooks',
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
  "items": [
    {
      "kind": "webhook",
      "id": "f1e2d3c4-b5a6-4978-8c1d-2e3f4a5b6c7d",
      "state": "active",
      "url": "https://example.com/webhooks/amesio",
      "eventTypes": [
        "event.created",
        "event.updated"
      ]
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.webhooks.replayWebhookDelivery',
    method: 'post',
    path: '/v1/integrations/webhooks/:webhookId/deliveries/:deliveryId/replay',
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
  "id": "7c9e1a3b-5d7f-4b2d-9f1a-4c6e8a0c2e4f",
  "webhookId": "f1e2d3c4-b5a6-4978-8c1d-2e3f4a5b6c7d",
  "eventType": "booking.created",
  "status": "delivered",
  "responseCode": 200,
  "replayOf": "3b5d7f9a-1c2e-4a6b-8d0f-2e4a6c8e0a1b"
},
    },
  },
  {
    operationId: 'client.v1.webhooks.rotateWebhookSecret',
    method: 'post',
    path: '/v1/integrations/webhooks/:webhookId/rotate-secret',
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
  "kind": "webhook-secret",
  "id": "f1e2d3c4-b5a6-4978-8c1d-2e3f4a5b6c7d",
  "secret": "whsec_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6"
},
    },
  },
  {
    operationId: 'client.v1.webhooks.testWebhookSubscription',
    method: 'post',
    path: '/v1/integrations/webhooks/:webhookId/test',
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
  "kind": "webhook-delivery",
  "id": "a1b2c3d4-e5f6-4789-8a1b-2c3d4e5f6a7b",
  "webhookId": "f1e2d3c4-b5a6-4978-8c1d-2e3f4a5b6c7d",
  "eventType": "webhook.test",
  "status": "delivered",
  "responseCode": 200
},
    },
  },
  {
    operationId: 'client.v1.webhooks.updateWebhookSubscription',
    method: 'patch',
    path: '/v1/integrations/webhooks/:webhookId',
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
  "kind": "webhook",
  "id": "f1e2d3c4-b5a6-4978-8c1d-2e3f4a5b6c7d",
  "url": "https://example.com/webhooks/amesio",
  "eventTypes": [
    "booking.created",
    "booking.state-changed"
  ]
},
    },
  },
  {
    operationId: 'client.v1.workspaces.approveBooking',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/bookings/:bookingId/approve',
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
  "id": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "calendarId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "state": "confirmed",
  "updatedAt": 1743501600000
},
    },
  },
  {
    operationId: 'client.v1.workspaces.archiveClient',
    method: 'delete',
    path: '/v1/workspaces/:workspaceId/clients/:clientId',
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
  "id": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
  "name": "Test Name",
  "email": "test@example.com",
  "phone": "test-phone",
  "tags": [
    "test-tags"
  ],
  "internalNotes": "test-internalNotes",
  "bookingCount": 1,
  "lastBookingAt": 1,
  "totalSpent": 1,
  "currency": "test-currency",
  "archivedAt": 1
},
    },
  },
  {
    operationId: 'client.v1.workspaces.cancelWorkspaceBooking',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/bookings/:bookingId/cancel',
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
  "id": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "calendarId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "startAt": 1762074000000,
  "endAt": 1762077600000,
  "state": "confirmed",
  "updatedAt": 1762070400000
},
    },
  },
  {
    operationId: 'client.v1.workspaces.checkInBooking',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/bookings/:bookingId/check-in',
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
  "bookingId": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "state": "active",
  "checkedInAt": 1735689600000
},
    },
  },
  {
    operationId: 'client.v1.workspaces.createWorkspaceBooking',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/bookings',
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
  "id": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "calendarId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "startAt": 1762074000000,
  "endAt": 1762077600000,
  "state": "confirmed",
  "updatedAt": 1762070400000
},
    },
  },
  {
    operationId: 'client.v1.workspaces.createWorkspaceClient',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/clients',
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
  "id": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
  "name": "Jane Cooper"
},
    },
  },
  {
    operationId: 'client.v1.workspaces.getWorkspace',
    method: 'get',
    path: '/v1/workspaces/:workspaceId',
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
  "id": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "title": "Acme Wellness Studio",
  "organizationId": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "embedId": "embed_a1b2c3d4",
  "calendarId": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
  "createdAt": 1742041800000
},
    },
  },
  {
    operationId: 'client.v1.workspaces.listServiceTypes',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/service-types',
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
  "items": [
    {
      "id": "f6a7b8c9-d0e1-4f2a-9b3c-5d6e7f8a9b0c",
      "name": "60-minute consultation",
      "durationMinutes": 60,
      "isActive": true
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.workspaces.listWorkspaceBookings',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/bookings',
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
  "items": [
    {
      "kind": "booking",
      "id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
      "calendarId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "title": "Studio session",
      "startAt": 1740585600000,
      "endAt": 1740589200000,
      "state": "confirmed",
      "involvedEntityIds": [
        "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b"
      ],
      "createdByEntityId": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
      "metadata": {}
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.workspaces.listWorkspaceClientBookings',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/clients/:clientId/bookings',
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
  "items": [
    {
      "bookingId": "d4e5f6a7-b8c9-4d0e-8f1a-2b3c4d5e6f70",
      "startAt": 1735689600000,
      "status": "confirmed"
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.workspaces.listWorkspaceClients',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/clients',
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
  "items": [
    {
      "clientId": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
      "name": "Jane Cooper",
      "email": "jane.cooper@example.com",
      "phone": "test-phone",
      "tags": [
        "test-tags"
      ],
      "bookingCount": 1,
      "lastBookingAt": 1,
      "totalSpent": 1,
      "currency": "test-currency"
    }
  ],
  "nextCursor": "test-nextCursor"
},
    },
  },
  {
    operationId: 'client.v1.workspaces.listWorkspaceSlots',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/slots',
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
  "items": [
    {
      "startAt": 1764666000000,
      "endAt": 1764668700000,
      "staffIds": [
        "d4e5f6a7-b8c9-4d0e-9f1a-3b4c5d6e7f8a"
      ]
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.workspaces.listWorkspaceStaff',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/staff',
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
  "items": [
    {
      "userId": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
      "name": "Jane Cooper",
      "role": "staff",
      "email": "test@example.com",
      "phone": "test-phone",
      "title": "Test Title",
      "permissions": [
        "test-permissions"
      ],
      "services": [
        "test-services"
      ],
      "nextShift": 1,
      "calendarId": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
      "timezone": "Europe/Rome"
    }
  ]
},
    },
  },
  {
    operationId: 'client.v1.workspaces.markNoShow',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/bookings/:bookingId/no-show',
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
  "userId": "c7a1e9b2-34f0-4d8a-b5c6-1e2f3a4b5c6d",
  "markedAt": "2025-04-01T10:30:00.000Z",
  "waived": false,
  "createdAt": 1743498000000,
  "updatedAt": 1743501600000
},
    },
  },
  {
    operationId: 'client.v1.workspaces.readBookingTimeline',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/bookings/:bookingId/timeline',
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
  "client": {
    "partyId": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
    "userId": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
    "name": "Test Name",
    "email": "test@example.com"
  },
  "conferenceLink": "https://example.com",
  "entries": [
    {
      "at": 1,
      "kind": "state",
      "actorId": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
      "actorName": "test-actorName",
      "summary": "test-summary",
      "amount": 1,
      "currency": "test-currency"
    }
  ],
  "payment": {
    "method": "test-method",
    "cardBrand": "visa",
    "cardLast4": "4242",
    "provider": "test-provider",
    "status": "test-status",
    "amount": 1,
    "currency": "test-currency",
    "chargedAt": 1
  }
},
    },
  },
  {
    operationId: 'client.v1.workspaces.readServiceType',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/service-types/:serviceTypeId',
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
  "id": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
  "name": "Test Name",
  "durationMinutes": 1,
  "isActive": false,
  "categoryId": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
  "deletedAt": 1
},
    },
  },
  {
    operationId: 'client.v1.workspaces.readWorkspaceBooking',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/bookings/:bookingId',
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
  "kind": "booking",
  "id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
  "calendarId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "title": "Studio session",
  "startAt": 1740585600000,
  "endAt": 1740589200000,
  "state": "confirmed",
  "involvedEntityIds": [
    "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b"
  ],
  "createdByEntityId": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
  "metadata": {}
},
    },
  },
  {
    operationId: 'client.v1.workspaces.readWorkspaceClient',
    method: 'get',
    path: '/v1/workspaces/:workspaceId/clients/:clientId',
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
  "id": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
  "name": "Jane Cooper",
  "tags": [
    "test-tags"
  ],
  "internalNotes": "test-internalNotes",
  "userId": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
  "bookingCount": 1,
  "lastBookingAt": 1,
  "totalSpent": 1,
  "currency": "test-currency",
  "archivedAt": 1
},
    },
  },
  {
    operationId: 'client.v1.workspaces.rejectBooking',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/bookings/:bookingId/reject',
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
  "id": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "calendarId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "state": "cancelled",
  "updatedAt": 1743501600000
},
    },
  },
  {
    operationId: 'client.v1.workspaces.rescheduleBooking',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/bookings/:bookingId/reschedule',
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
  "id": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "calendarId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "startAt": 1762074000000,
  "endAt": 1762077600000,
  "state": "confirmed",
  "updatedAt": 1762070400000
},
    },
  },
  {
    operationId: 'client.v1.workspaces.updateClient',
    method: 'patch',
    path: '/v1/workspaces/:workspaceId/clients/:clientId',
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
  "id": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
  "name": "Test Name",
  "email": "test@example.com",
  "phone": "test-phone",
  "tags": [
    "test-tags"
  ],
  "internalNotes": "test-internalNotes",
  "bookingCount": 1,
  "lastBookingAt": 1,
  "totalSpent": 1,
  "currency": "test-currency",
  "archivedAt": 1
},
    },
  },
  {
    operationId: 'client.v1.workspaces.upsertWorkspaceClient',
    method: 'post',
    path: '/v1/workspaces/:workspaceId/clients/upsert',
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
  "isCreated": false,
  "id": "c3d4e5f6-a7b8-4c9d-8e0f-2a3b4c5d6e7f",
  "name": "Jane Cooper",
  "tags": [
    "test-tags"
  ],
  "internalNotes": "test-internalNotes",
  "userId": "a3f1c2d4-5678-4e9b-b012-3c4d5e6f7a8b",
  "bookingCount": 1,
  "lastBookingAt": 1,
  "totalSpent": 1,
  "currency": "test-currency",
  "archivedAt": 1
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
server.use(express.json());
server.use(express.urlencoded({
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
 * Catch-all handler for unmatched routes. A middleware rather than
 * `all('*')`, which Express 5's path syntax refuses.
 */
server.use((_req, res) => {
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
