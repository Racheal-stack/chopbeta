import request from 'supertest';

describe('ChopBeta API (e2e)', () => {
  const api = request('http://127.0.0.1:4000');

  it('GET /api/v1/health should return HTTP 200', async () => {
    const response = await api.get('/api/v1/health').expect(200);

    expect(response.body).toMatchObject({
      status: 'ok',
      service: 'chopbeta-api',
    });
  });

  it('should verify PostgreSQL and Redis readiness', async () => {
    const response = await api.get('/api/v1/health/ready').expect(200);

    expect(response.body).toMatchObject({
      status: 'ok',
      details: {
        postgres: { status: 'up' },
        redis: { status: 'up' },
      },
    });
  });

  it('should return a standardized 404 response', async () => {
    const response = await api.get('/api/v1/nonexistent').expect(404);

    expect(response.body).toMatchObject({
      success: false,
      statusCode: 404,
      path: '/api/v1/nonexistent',
    });
  });

  it('should attach a request ID', async () => {
    await api
      .get('/api/v1/health')
      .expect(200)
      .expect('x-request-id', /^[0-9a-f-]{36}$/i);
  });

  it('should include security headers', async () => {
    await api
      .get('/api/v1/health')
      .expect(200)
      .expect('x-content-type-options', 'nosniff');
  });
});
