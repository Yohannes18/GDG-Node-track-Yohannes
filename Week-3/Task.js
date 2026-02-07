import express from "express";

const app = express();
const PORT = 3000;

// Home endpoint
app.get("/home", (req, res) => {
  res.send("Welcome to the Home Page");
});

// About endpoint
app.get("/about", (req, res) => {
  res.send("This page contains information about the application");
});

// Student details endpoint
app.get("/students/:studentId", (req, res) => {
  const studentId = req.params.studentId;
  const department = req.query.department;

  const studentData = {
    studentId,
    department: department ?? "Not specified",
    status: "Active"
  };

  res.status(200).json(studentData);
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
