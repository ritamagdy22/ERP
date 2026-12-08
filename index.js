require("dotenv").config();
const express = require("express");

const app = express();
app.use(express.json());

app.use("/customer", require("./routes/customer"));
app.use("/employee", require("./routes/employee"));
app.use("/manager", require("./routes/manager"));
app.use("/auth", require("./routes/auth"));

app.listen(9000, () => console.log("Server running on http://localhost:9000"));