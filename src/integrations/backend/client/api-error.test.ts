import { describe, expect, it } from 'vitest';

import { ApiError } from '@/integrations/backend/client/api-error';

describe('ApiError.fromResponse', () => {
  it('parses a response matching the shared error envelope', async () => {
    const response = new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Product not found' } }), {
      status: 404,
    });

    const error = await ApiError.fromResponse(response);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toBe('Product not found');
  });

  it('carries optional details through', async () => {
    const response = new Response(JSON.stringify({ error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: { field: 'email' } } }), {
      status: 422,
    });

    const error = await ApiError.fromResponse(response);

    expect(error.details).toEqual({ field: 'email' });
  });

  it('falls back to UNKNOWN_ERROR when the body does not match the envelope', async () => {
    const response = new Response('not json', { status: 500 });

    const error = await ApiError.fromResponse(response);

    expect(error.status).toBe(500);
    expect(error.code).toBe('UNKNOWN_ERROR');
  });
});

describe('ApiError', () => {
  it('is an instance of Error with name ApiError', () => {
    const err = new ApiError(500, 'UNKNOWN_ERROR', 'something broke');

    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('ApiError');
    expect(err.message).toBe('something broke');
  });

  it('stores status, code, and details', () => {
    const err = new ApiError(400, 'required', 'bad request', { field: 'email' });

    expect(err.status).toBe(400);
    expect(err.code).toBe('required');
    expect(err.details).toEqual({ field: 'email' });
  });

  it('isUnauthorized for 401', () => {
    expect(new ApiError(401, 'UNKNOWN_ERROR', '').isUnauthorized).toBe(true);
    expect(new ApiError(403, 'UNKNOWN_ERROR', '').isUnauthorized).toBe(false);
  });

  it('isForbidden for 403', () => {
    expect(new ApiError(403, 'UNKNOWN_ERROR', '').isForbidden).toBe(true);
    expect(new ApiError(401, 'UNKNOWN_ERROR', '').isForbidden).toBe(false);
  });

  it('isNotFound for 404', () => {
    expect(new ApiError(404, 'UNKNOWN_ERROR', '').isNotFound).toBe(true);
    expect(new ApiError(200, 'UNKNOWN_ERROR', '').isNotFound).toBe(false);
  });

  it('isValidation for 400 and 422', () => {
    expect(new ApiError(400, 'UNKNOWN_ERROR', '').isValidation).toBe(true);
    expect(new ApiError(422, 'UNKNOWN_ERROR', '').isValidation).toBe(true);
    expect(new ApiError(404, 'UNKNOWN_ERROR', '').isValidation).toBe(false);
  });

  it('isServerError for 500 and above', () => {
    expect(new ApiError(500, 'UNKNOWN_ERROR', '').isServerError).toBe(true);
    expect(new ApiError(503, 'UNKNOWN_ERROR', '').isServerError).toBe(true);
    expect(new ApiError(499, 'UNKNOWN_ERROR', '').isServerError).toBe(false);
  });
});

describe('ApiError.fromPayload with the Backend ErrorResponseDto', () => {
  it.each([
    [400, 'VALIDATION'],
    [401, 'UNAUTHENTICATED'],
    [403, 'FORBIDDEN'],
    [404, 'NOT_FOUND'],
    [409, 'CONFLICT'],
    [422, 'UNPROCESSABLE'],
    [429, 'RATE_LIMITED'],
    [500, 'SERVER_ERROR'],
    [503, 'UNAVAILABLE'],
  ])('maps status %i to code %s with its message and requestId', (status, code) => {
    const error = ApiError.fromPayload(status, { statusCode: status, message: 'Something went wrong', requestId: 'req-1' });

    expect(error).toMatchObject({ status, code, message: 'Something went wrong', messages: ['Something went wrong'], requestId: 'req-1' });
  });

  it('keeps every validation message and uses the first as the error message', () => {
    const error = ApiError.fromPayload(400, { statusCode: 400, message: ['email must be an email', 'password is too short'], requestId: 'req-2' });

    expect(error.message).toBe('email must be an email');
    expect(error.messages).toEqual(['email must be an email', 'password is too short']);
    expect(error.isValidation).toBe(true);
  });

  it('keeps the code of the legacy MSW envelope', () => {
    expect(ApiError.fromPayload(409, { error: { code: 'OUT_OF_STOCK', message: 'Sold out' } })).toMatchObject({
      code: 'OUT_OF_STOCK',
      messages: ['Sold out'],
    });
  });

  it('maps an unknown body to UNKNOWN_ERROR', () => {
    expect(ApiError.fromPayload(418, { teapot: true })).toMatchObject({ status: 418, code: 'UNKNOWN_ERROR' });
    expect(ApiError.fromPayload(400, { statusCode: 400, message: 42 })).toMatchObject({ code: 'UNKNOWN_ERROR' });
  });
});
