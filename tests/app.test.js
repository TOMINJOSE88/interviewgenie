const request = require('supertest');

// Stand-ins for the database and OpenAI, so the tests need no accounts
jest.mock('axios');
jest.mock('../User', () => {
  const users = [];
  class User {
    constructor(data) { Object.assign(this, data, { _id: String(users.length + 1), savedQA: [] }); }
    async save() { users.push(this); }
    static async findOne({ email }) { return users.find(u => u.email === email) || null; }
    static async findById(id) { return users.find(u => u._id === id) || null; }
    static async findByIdAndUpdate(id, change) {
      const user = users.find(u => u._id === id);
      if (!user) return null;
      if (change.$push) user.savedQA.push(change.$push.savedQA);
      else if (change.$pull) user.savedQA = user.savedQA.filter(q => q.topic !== change.$pull.savedQA.topic);
      else Object.assign(user, change);
      return user;
    }
  }
  return User;
});

const axios = require('axios');
const app = require('../server');

const testUser = { name: 'Test', email: 'test@example.com', password: 'test-password' };
const agent = request.agent(app);

beforeAll(async () => {
  await request(app).post('/signup').send(testUser).expect(201);
  await agent.post('/login').send(testUser).expect(200);
});

it('serves the landing page and health check', async () => {
  await request(app).get('/').expect(200);
  await request(app).get('/health').expect(200, { status: 'ok' });
});

it('does not serve server files', async () => {
  await request(app).get('/server.js').expect(404);
  await request(app).get('/package.json').expect(404);
});

it('rejects a repeat signup and a wrong password', async () => {
  await request(app).post('/signup').send(testUser).expect(400);
  await request(app).post('/login').send({ ...testUser, password: 'wrong' }).expect(401);
});

it('keeps the logged-in session', async () => {
  const res = await agent.get('/check-session').expect(200);
  expect(res.body.user.email).toBe(testUser.email);
});

it('generates questions for a logged-in user', async () => {
  axios.post.mockResolvedValue({ data: { choices: [{ message: { content: 'Mocked questions' } }] } });
  const res = await agent.post('/generate').send({ topic: 'React' }).expect(200);
  expect(res.body.content).toBe('Mocked questions');
});

it('saves, lists and deletes an answer', async () => {
  await agent.post('/save-qa').send({ topic: 'React', content: 'Answer' }).expect(200);
  expect((await agent.get('/saved-qa').expect(200)).body).toHaveLength(1);
  await agent.post('/delete-qa').send({ topic: 'React' }).expect(200);
  expect((await agent.get('/saved-qa').expect(200)).body).toHaveLength(0);
});

it('requires login to generate, save, list or delete', async () => {
  await request(app).post('/generate').send({ topic: 'React' }).expect(401);
  await request(app).post('/save-qa').send({ topic: 'a', content: 'b' }).expect(401);
  await request(app).get('/saved-qa').expect(401);
  await request(app).post('/delete-qa').send({ topic: 'a' }).expect(401);
});
