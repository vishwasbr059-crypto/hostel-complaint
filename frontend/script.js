const API_URL = "http://localhost:3000/api/complaints";

const form = document.getElementById("complaintForm");

const residentName = document.getElementById("residentName");
const roomNumber = document.getElementById("roomNumber");
const contact = document.getElementById("contact");
const category = document.getElementById("category");
const description = document.getElementById("description");
const priority = document.getElementById("priority");
const additionalInfo = document.getElementById("additionalInfo");
const complaintId = document.getElementById("complaintId");

const search = document.getElementById("search");
const filterCategory = document.getElementById("filterCategory");
const filterStatus = document.getElementById("filterStatus");
const filterPriority = document.getElementById("filterPriority");


// ===============================
// LOAD COMPLAINTS
// ===============================

async function loadComplaints() {

    try {

        const params = new URLSearchParams();

        if (search.value) {
            params.append("search", search.value);
        }

        if (filterCategory.value) {
            params.append("category", filterCategory.value);
        }

        if (filterStatus.value) {
            params.append("status", filterStatus.value);
        }

        if (filterPriority.value) {
            params.append("priority", filterPriority.value);
        }

        const response = await fetch(
            `${API_URL}?${params.toString()}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        displayComplaints(data.complaints);

    } catch (error) {

        showMessage(
            error.message || "Unable to load complaints",
            "error"
        );

    }
}


// ===============================
// DISPLAY COMPLAINTS
// ===============================

function displayComplaints(complaints) {

    const list = document.getElementById("complaintList");

    if (complaints.length === 0) {

        list.innerHTML = `
            <p style="text-align:center;">
                No complaints found.
            </p>
        `;

        return;
    }

    list.innerHTML = complaints.map(complaint => {

        const statusClass = complaint.status
            .toLowerCase()
            .replace(" ", "-");

        return `
            <div class="complaint">

                <div class="complaint-header">

                    <div>
                        <small>Complaint #${complaint.id}</small>

                        <h3>
                            ${complaint.category}
                        </h3>
                    </div>

                    <span class="status ${statusClass}">
                        ${complaint.status}
                    </span>

                </div>

                <p>
                    ${complaint.description}
                </p>

                <div class="complaint-info">

                    <span>
                        <strong>Resident:</strong>
                        ${complaint.residentName}
                    </span>

                    <span>
                        <strong>Room:</strong>
                        ${complaint.roomNumber}
                    </span>

                    <span>
                        <strong>Priority:</strong>
                        ${complaint.priority}
                    </span>

                </div>

                <div class="complaint-actions">

                    <button
                        class="primary"
                        onclick="viewComplaint(${complaint.id})"
                    >
                        View
                    </button>

                    ${
                        complaint.status !== "Resolved" &&
                        complaint.status !== "Cancelled"
                        ? `
                            <button
                                class="secondary"
                                onclick="editComplaint(${complaint.id})"
                            >
                                Edit
                            </button>

                            <button
                                class="danger"
                                onclick="cancelComplaint(${complaint.id})"
                            >
                                Cancel
                            </button>
                        `
                        : ""
                    }

                </div>

            </div>
        `;

    }).join("");
}


// ===============================
// SUBMIT / UPDATE FORM
// ===============================

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const id = complaintId.value;

    const complaintData = {

        residentName: residentName.value.trim(),

        roomNumber: roomNumber.value.trim(),

        contact: contact.value.trim(),

        category: category.value,

        description: description.value.trim(),

        priority: priority.value,

        additionalInfo: additionalInfo.value.trim()

    };

    if (
        !complaintData.residentName ||
        !complaintData.roomNumber ||
        !complaintData.contact ||
        !complaintData.category ||
        !complaintData.description
    ) {

        showMessage(
            "Please fill all required fields.",
            "error"
        );

        return;
    }


    try {

        let response;

        if (id) {

            // UPDATE

            response = await fetch(
                `${API_URL}/${id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(complaintData)
                }
            );

        } else {

            // CREATE

            response = await fetch(
                API_URL,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(complaintData)
                }
            );

        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        showMessage(
            data.message,
            "success"
        );

        resetForm();

        loadComplaints();

    } catch (error) {

        showMessage(
            error.message || "Something went wrong",
            "error"
        );

    }

});


// ===============================
// VIEW COMPLAINT
// ===============================

async function viewComplaint(id) {

    try {

        const response = await fetch(
            `${API_URL}/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        const complaint = data.complaint;

        document.getElementById("complaintDetails").innerHTML = `

            <div class="detail">
                <strong>Complaint ID:</strong>
                ${complaint.id}
            </div>

            <div class="detail">
                <strong>Resident:</strong>
                ${complaint.residentName}
            </div>

            <div class="detail">
                <strong>Room / Flat:</strong>
                ${complaint.roomNumber}
            </div>

            <div class="detail">
                <strong>Contact:</strong>
                ${complaint.contact}
            </div>

            <div class="detail">
                <strong>Category:</strong>
                ${complaint.category}
            </div>

            <div class="detail">
                <strong>Priority:</strong>
                ${complaint.priority}
            </div>

            <div class="detail">
                <strong>Status:</strong>
                ${complaint.status}
            </div>

            <div class="detail">
                <strong>Description:</strong><br>
                ${complaint.description}
            </div>

            <div class="detail">
                <strong>Additional Information:</strong><br>
                ${
                    complaint.additionalInfo ||
                    "No additional information"
                }
            </div>

            <div class="detail">
                <strong>Date:</strong>
                ${new Date(complaint.date).toLocaleString()}
            </div>

            ${
                complaint.status !== "Cancelled"
                ? `
                    <label>Update Status</label>

                    <select
                        onchange="updateStatus(
                            ${complaint.id},
                            this.value
                        )"
                    >

                        <option
                            value="Pending"
                            ${complaint.status === "Pending" ? "selected" : ""}
                        >
                            Pending
                        </option>

                        <option
                            value="In Progress"
                            ${complaint.status === "In Progress" ? "selected" : ""}
                        >
                            In Progress
                        </option>

                        <option
                            value="Resolved"
                            ${complaint.status === "Resolved" ? "selected" : ""}
                        >
                            Resolved
                        </option>

                        <option
                            value="Cancelled"
                            ${complaint.status === "Cancelled" ? "selected" : ""}
                        >
                            Cancelled
                        </option>

                    </select>
                `
                : ""
            }

        `;

        document.getElementById("modal").style.display = "flex";

    } catch (error) {

        showMessage(
            error.message,
            "error"
        );

    }
}


// ===============================
// EDIT COMPLAINT
// ===============================

async function editComplaint(id) {

    try {

        const response = await fetch(
            `${API_URL}/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        const complaint = data.complaint;

        complaintId.value = complaint.id;

        residentName.value = complaint.residentName;

        roomNumber.value = complaint.roomNumber;

        contact.value = complaint.contact;

        category.value = complaint.category;

        description.value = complaint.description;

        priority.value = complaint.priority;

        additionalInfo.value =
            complaint.additionalInfo || "";

        document.getElementById("formTitle").textContent =
            "Update Complaint";

        document.getElementById("cancelEdit").style.display =
            "inline-block";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {

        showMessage(
            error.message,
            "error"
        );

    }
}


// ===============================
// UPDATE STATUS
// ===============================

async function updateStatus(id, status) {

    try {

        const response = await fetch(
            `${API_URL}/${id}/status`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    status: status
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        showMessage(
            "Complaint status updated successfully.",
            "success"
        );

        closeModal();

        loadComplaints();

    } catch (error) {

        showMessage(
            error.message,
            "error"
        );

    }
}


// ===============================
// CANCEL COMPLAINT
// ===============================

async function cancelComplaint(id) {

    const confirmation = confirm(
        "Are you sure you want to cancel this complaint?"
    );

    if (!confirmation) {
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        showMessage(
            "Complaint cancelled successfully.",
            "success"
        );

        loadComplaints();

    } catch (error) {

        showMessage(
            error.message,
            "error"
        );

    }
}


// ===============================
// RESET FORM
// ===============================

function resetForm() {

    form.reset();

    complaintId.value = "";

    priority.value = "Medium";

    document.getElementById("formTitle").textContent =
        "Submit a Complaint";

    document.getElementById("cancelEdit").style.display =
        "none";
}


// ===============================
// MODAL
// ===============================

function closeModal() {

    document.getElementById("modal").style.display =
        "none";
}


// ===============================
// MESSAGE
// ===============================

function showMessage(text, type) {

    const message = document.getElementById("message");

    message.innerHTML = `
        <div class="${type}">
            ${text}
        </div>
    `;

    setTimeout(() => {
        message.innerHTML = "";
    }, 4000);
}


// ===============================
// FILTER EVENTS
// ===============================

search.addEventListener(
    "input",
    loadComplaints
);

filterCategory.addEventListener(
    "change",
    loadComplaints
);

filterStatus.addEventListener(
    "change",
    loadComplaints
);

filterPriority.addEventListener(
    "change",
    loadComplaints
);


// Initial load
loadComplaints();