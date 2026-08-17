const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Temporary complaint storage
let complaints = [];

let nextId = 1;

// Home route
app.get("/", (req, res) => {
  res.send("Apartment / PG Complaint Management API is running!");
});

// CREATE COMPLAINT
app.post("/api/complaints", (req, res) => {
  const {
    residentName,
    roomNumber,
    contact,
    category,
    description,
    priority,
    additionalInfo
  } = req.body;

  // Validation
  if (
    !residentName ||
    !roomNumber ||
    !contact ||
    !category ||
    !description
  ) {
    return res.status(400).json({
      success: false,
      message: "Please fill all required fields"
    });
  }

  const complaint = {
    id: nextId++,
    residentName,
    roomNumber,
    contact,
    category,
    description,
    date: new Date(),
    priority: priority || "Medium",
    status: "Pending",
    additionalInfo: additionalInfo || ""
  };

  complaints.push(complaint);

  res.status(201).json({
    success: true,
    message: "Complaint submitted successfully",
    complaint
  });
});

// GET ALL COMPLAINTS
app.get("/api/complaints", (req, res) => {
  const {
    search,
    category,
    status,
    priority
  } = req.query;

  let result = [...complaints];

  // Search
  if (search) {
    const searchText = search.toLowerCase();

    result = result.filter((complaint) =>
      complaint.residentName.toLowerCase().includes(searchText) ||
      complaint.roomNumber.toLowerCase().includes(searchText) ||
      complaint.description.toLowerCase().includes(searchText)
    );
  }

  // Category filter
  if (category) {
    result = result.filter(
      (complaint) => complaint.category === category
    );
  }

  // Status filter
  if (status) {
    result = result.filter(
      (complaint) => complaint.status === status
    );
  }

  // Priority filter
  if (priority) {
    result = result.filter(
      (complaint) => complaint.priority === priority
    );
  }

  res.status(200).json({
    success: true,
    count: result.length,
    complaints: result
  });
});

// GET SINGLE COMPLAINT
app.get("/api/complaints/:id", (req, res) => {
  const id = Number(req.params.id);

  const complaint = complaints.find(
    (complaint) => complaint.id === id
  );

  if (!complaint) {
    return res.status(404).json({
      success: false,
      message: "Complaint not found"
    });
  }

  res.status(200).json({
    success: true,
    complaint
  });
});

// UPDATE COMPLAINT
app.put("/api/complaints/:id", (req, res) => {
  const id = Number(req.params.id);

  const complaint = complaints.find(
    (complaint) => complaint.id === id
  );

  if (!complaint) {
    return res.status(404).json({
      success: false,
      message: "Complaint not found"
    });
  }

  // Don't allow editing resolved/cancelled complaints
  if (
    complaint.status === "Resolved" ||
    complaint.status === "Cancelled"
  ) {
    return res.status(400).json({
      success: false,
      message: "This complaint cannot be updated"
    });
  }

  const {
    residentName,
    roomNumber,
    contact,
    category,
    description,
    priority,
    additionalInfo
  } = req.body;

  if (residentName !== undefined) {
    complaint.residentName = residentName;
  }

  if (roomNumber !== undefined) {
    complaint.roomNumber = roomNumber;
  }

  if (contact !== undefined) {
    complaint.contact = contact;
  }

  if (category !== undefined) {
    complaint.category = category;
  }

  if (description !== undefined) {
    complaint.description = description;
  }

  if (priority !== undefined) {
    complaint.priority = priority;
  }

  if (additionalInfo !== undefined) {
    complaint.additionalInfo = additionalInfo;
  }

  res.status(200).json({
    success: true,
    message: "Complaint updated successfully",
    complaint
  });
});

// UPDATE COMPLAINT STATUS
app.patch("/api/complaints/:id/status", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const validStatuses = [
    "Pending",
    "In Progress",
    "Resolved",
    "Cancelled"
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid status"
    });
  }

  const complaint = complaints.find(
    (complaint) => complaint.id === id
  );

  if (!complaint) {
    return res.status(404).json({
      success: false,
      message: "Complaint not found"
    });
  }

  complaint.status = status;

  res.status(200).json({
    success: true,
    message: "Complaint status updated successfully",
    complaint
  });
});

// DELETE / CANCEL COMPLAINT
app.delete("/api/complaints/:id", (req, res) => {
  const id = Number(req.params.id);

  const complaint = complaints.find(
    (complaint) => complaint.id === id
  );

  if (!complaint) {
    return res.status(404).json({
      success: false,
      message: "Complaint not found"
    });
  }

  if (complaint.status === "Resolved") {
    return res.status(400).json({
      success: false,
      message: "Resolved complaint cannot be cancelled"
    });
  }

  complaint.status = "Cancelled";

  res.status(200).json({
    success: true,
    message: "Complaint cancelled successfully",
    complaint
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});