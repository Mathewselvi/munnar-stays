// Vercel version of the JSON Server (Vercel runs this file as a serverless function).
// index.js is still used for running the server on your own computer.
//
// Differences from index.js, because this one is on the public internet:
// 1. Data is saved in an Upstash Redis database (Vercel cannot write to db.json).
//    Every request first loads the latest data from Redis, and every change
//    (booking, cancel, sign-up, admin edit) is written back before replying.
//    So bookings survive page reloads, cold starts and redeploys.
//    If no database is connected, the data just stays in memory (resets on restart).
// 2. Passwords are never sent back in any /users response.
// 3. Nobody can read the full user list, or change / delete users.

// 1. import json-server package
const jsonServer = require("json-server");
// seed.json = db.json without personal test accounts (starting data for the public site)
const seed = require("../seed.json");

// 2. create server
const server = jsonServer.create();

// 3. router with an in-memory copy of seed.json (deep copy so we never change seed itself)
const freshSeed = () => JSON.parse(JSON.stringify(seed));
const router = jsonServer.router(freshSeed());

// 4. Redis settings - Vercel adds these environment variables when the
//    Upstash database is connected to the project (Storage tab)
const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const DB_KEY = "munnar-stays:db";

// send one Redis command (e.g. ["GET", key]) to Upstash's REST API with fetch
const redis = async (command) => {
  const response = await fetch(REDIS_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    body: JSON.stringify(command),
  });
  if (!response.ok) throw new Error(`Redis error ${response.status}`);
  const { result } = await response.json();
  return result;
};

const isChange = (req) => ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);

// 5. default middlewares (CORS, static, no-cache) + body parser
server.use(jsonServer.defaults({ logger: false }));
server.use(jsonServer.bodyParser);

// 6. GET /users must ask for one email (login and "email already used" both do)
server.get("/users", (req, res, next) => {
  if (!req.query.email) {
    return res.status(403).jsonp({ error: "Listing all users is not allowed" });
  }
  next();
});

// 7. a single user can be read, but not edited or deleted
server.use("/users/:id", (req, res, next) => {
  if (req.method !== "GET") {
    return res.status(403).jsonp({ error: "Changing users is not allowed" });
  }
  next();
});

// 8. before every request: load the latest data from Redis
server.use(async (req, res, next) => {
  if (!REDIS_URL) return next();
  try {
    const saved = await redis(["GET", DB_KEY]);
    if (saved) {
      router.db.setState(JSON.parse(saved));
    } else {
      // very first request: copy seed.json into Redis
      router.db.setState(freshSeed());
      await redis(["SET", DB_KEY, JSON.stringify(router.db.getState())]);
    }
    next();
  } catch (err) {
    next(err);
  }
});

// 9. after every request: save changes to Redis, and hide passwords
const hidePassword = ({ password, ...user }) => user;

router.render = async (req, res) => {
  if (REDIS_URL && isChange(req)) {
    // copy the data straight away, before any other request can load over it
    const snapshot = JSON.stringify(router.db.getState());
    try {
      await redis(["SET", DB_KEY, snapshot]);
    } catch (err) {
      return res.status(500).jsonp({ error: "Could not save. Please try again." });
    }
  }

  let data = res.locals.data;
  if (req.path.startsWith("/users") && data) {
    data = Array.isArray(data) ? data.map(hidePassword) : hidePassword(data);
  }
  res.jsonp(data);
};

// 10. use the router
server.use(router);

// 11. if Redis can't be reached, answer with a clear JSON error
server.use((err, req, res, next) => {
  console.error(err);
  res.status(500).jsonp({ error: "Database not reachable. Please try again." });
});

// hand the app to Vercel instead of calling listen()
module.exports = server;
