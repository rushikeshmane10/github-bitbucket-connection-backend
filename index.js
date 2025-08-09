
const express = require("express");
const os = require("os");
var bodyParser = require('body-parser');
var cors = require('cors');
const app = express();
const session = require("express-session");
const cookieSession = require("cookie-session");
const cookieParser = require('cookie-parser');

const routes = require("./routes");

const path = require('path')

app.use(
  cookieSession({ name: "session", keys: ["lama"], maxAge: 24 * 60 * 60 * 100 })
);

app.use(
  session({
    secret: "your-secret",
    resave: true,
    saveUninitialized: true,
  })
);

app.use(cookieParser());

// Import routes

const corsOptions = {
  origin: 'http://localhost:5173', // Update to match the frontend origin
  credentials: true, // Allow cookies to be sent
};

app.use(cors(corsOptions));

app.use(express.urlencoded({ extended: true }));

app.use(express.json({
  limit: "50mb",
}))

app.set("view engine", "ejs"); // Set EJS as the view engine
app.set("views", path.join(__dirname, "templates")); // Ensure views directory is set
app.use(express.static("public")); // Serve static files

app.use(bodyParser.urlencoded({ extended: true }));

 
app.use(express.static('public'));

const options = {
  uploadDir: os.tmpdir(),
  autoClean: true
};


app.use(function (req, res, next) {
  const allowedOrigin = "http://localhost:5173"; 
  res.header("Access-Control-Allow-Origin", allowedOrigin);
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  res.header("Access-Control-Allow-Credentials", "true");
  next();
});
app.use("/v1", routes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});