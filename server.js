const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

mongoose
  .connect("mongodb://127.0.0.1:27017/urlshortener")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

app.get("/", (req, res) => {
  res.send("URL Shortener API is running on 5000");
});


app.use("/", require("./routes/url"));

app.listen(5000, () => console.log("Server running on port 5000"));
