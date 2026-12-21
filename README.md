# InterviewGenie

A web app for interview practice. Sign up, enter a topic, and get five interview questions with answers
from the OpenAI API. You can save the sets you want to keep and delete them later.

## Built with

- Node.js and Express
- MongoDB (Mongoose)
- Session login with bcrypt password hashing
- HTML, CSS and JavaScript front end
- Jest and Supertest tests
- Docker and a Jenkins pipeline (tests, SonarCloud, Snyk, build, deploy)

## Run it

You need Node.js 18 or newer, a MongoDB database and an OpenAI API key.

1. Install the packages:

   ```
   npm ci
   ```

2. Create a `.env` file in the project folder. It is ignored by Git.

   ```
   MONGO_URI=your-mongodb-connection-string
   OPENAI_API_KEY=your-openai-key
   SESSION_SECRET=a-long-random-string
   ```

3. Start the server:

   ```
   npm start
   ```

4. Open http://localhost:3000

The web pages are in `public/`, the only folder the server makes downloadable.

## Tests

```
npm test
```

The tests use the database in `MONGO_URI` and add, then remove, a user with the email `test@gmail.com`.
Point it at a test database, not one with real data. OpenAI calls are mocked.
