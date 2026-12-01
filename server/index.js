// Deploy-ready JSON Server (same steps taught in class)

// 1. import json-server package
const jsonServer = require("json-server");

// 2. create server for running json file
const server = jsonServer.create();

// 3. set up the router for the json file
const router = jsonServer.router("db.json");

// 4. default middlewares (logger, CORS, static, no-cache)
const middlewares = jsonServer.defaults();

// 5. port number (Render/Railway give PORT through env)
const PORT = process.env.PORT || 3000;

// 6. use middlewares + body parser (parse JSON before router)
server.use(middlewares);
server.use(jsonServer.bodyParser);

// 7. use router in the server app
server.use(router);

// 8. run the server app
server.listen(PORT, () => {
  console.log(`Munnar Stays JSON Server running on port ${PORT}`);
});
