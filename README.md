# Gym Tracker API

FastAPI backend for a gym workout tracker. SQLAlchemy handles all
database access — there is no raw SQL to write or run yourself;
`Base.metadata.create_all()` builds the tables straight from
`app/models.py` the first time the app starts.

## Local setup

1. Install Postgres (or run it via Docker) and create a database:
   ```
   createdb gym_tracker
   ```

2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

3. Set your database URL (adjust user/password as needed):
   ```
   export DATABASE_URL="postgresql://postgres:password@localhost:5432/gym_tracker"
   ```

4. Run the app:
   ```
   uvicorn app.main:app --reload
   ```
   Tables are created automatically on startup.

5. Seed the exercise list:
   ```
   python -m app.seed
   ```

6. Open http://localhost:8000/docs — this gives you a full interactive
   UI to try every endpoint without writing a frontend yet.

## Trying it out without auth wired up yet

Auth (Cognito) isn't connected yet, so `get_current_user` in
`app/main.py` just grabs the first user in the table. Create one via:
```
POST /users/dev-create?email=you@example.com
```
Then all other endpoints will work against that user. Swap
`get_current_user` for real Cognito JWT verification later — every
route that depends on it stays exactly the same.

## Running the frontend (Node/Express)

The `frontend/` folder is a separate Node.js project — a small
Express server that serves your HTML/CSS/JS, while your browser's
JavaScript calls the FastAPI backend directly over `fetch()`.

1. In a new terminal (keep the FastAPI server running in the other one):
   ```
   cd frontend
   npm install
   npm run dev
   ```
2. Open http://localhost:3000 — this is your landing page.
3. Before the dashboard will show data, create a dev user via the
   FastAPI docs (http://localhost:8000/docs):
   ```
   POST /users/dev-create?email=you@example.com
   ```
4. Click through to http://localhost:3000/dashboard — you should be
   able to create workout groups and see them listed, all via the
   Node server talking to your Python API.

### What's Node vs what's Python here

- `frontend/server.js` — Node.js + Express, serves static files, runs on port 3000
- `frontend/public/js/app.js` — plain JS that runs in the *browser*, calls the API with `fetch()`
- `app/main.py` — Python + FastAPI, the actual data API, runs on port 8000

Two separate servers, two separate ports, talking over HTTP — this
is a completely standard real-world setup (separate frontend and
backend services), not a shortcut.

## What each file does

- `app/database.py` — connects to Postgres, hands out DB sessions
- `app/models.py` — table definitions (the ORM layer)
- `app/schemas.py` — request/response shapes for the API
- `app/main.py` — the actual routes
- `app/seed.py` — populates the exercises master list

## Next steps toward AWS

- Swap `DATABASE_URL` to point at an RDS Postgres instance
- Wire up Cognito and replace `get_current_user`
- Wrap the app with Mangum (`from mangum import Mangum; handler = Mangum(app)`)
  and deploy behind API Gateway + Lambda
- Deploy the Node/Express frontend somewhere that can run a server
  (not S3, since S3 only hosts static files and Express needs to run)
  — options: an EC2 instance, Elastic Beanstalk, or containerized on
  ECS/Fargate. Point `API_BASE` in `app.js` at your deployed API
  Gateway URL instead of `localhost:8000`.
