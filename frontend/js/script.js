// ==================================================
// 1. SELECT HTML ELEMENTS
// ==================================================

const API_URL = "http://localhost:5000/api/leads";

// Add Lead modal
const addLeadBtn = document.querySelector("#add-lead-btn");
const leadModal = document.querySelector("#lead-modal");
const closeModalBtn = document.querySelector("#close-modal");
const cancelModalBtn = document.querySelector("#cancel-modal");
const leadForm = document.querySelector("#lead-form");

// Edit Lead modal
const editLeadModal = document.querySelector("#edit-lead-modal");
const editLeadForm = document.querySelector("#edit-lead-form");
const closeEditModalBtn = document.querySelector("#close-edit-modal");
const cancelEditModalBtn = document.querySelector("#cancel-edit-modal");

// Leads table
const leadsTableBody = document.querySelector("#leads-table-body");

// Search and filter
const leadSearch = document.querySelector("#lead-search");
const statusFilter = document.querySelector("#status-filter");

// Dashboard statistics
const totalLeads = document.querySelector("#total-leads");
const newLeads = document.querySelector("#new-leads");
const contactedLeads = document.querySelector("#contacted-leads");
const convertedLeads = document.querySelector("#converted-leads");

// Follow-up modal
const notesModal = document.querySelector("#notes-modal");
const closeNotesBtn = document.querySelector("#close-notes-modal");
const cancelNotesBtn = document.querySelector("#cancel-notes-modal");
const notesForm = document.querySelector("#notes-form");
const notesHistory = document.querySelector("#notes-history");
const notesLeadName = document.querySelector("#notes-lead-name");
const notesLeadEmail = document.querySelector("#notes-lead-email");
const notesLeadPhone = document.querySelector("#notes-lead-phone");
const notesLeadCompany = document.querySelector("#notes-lead-company");
const notesLeadStatus = document.querySelector("#notes-lead-status");
const notesLeadId = document.querySelector("#notes-lead-id");

const noteContent = document.querySelector("#note-content");
const nextFollowUp = document.querySelector("#next-follow-up");

// Upcoming follow-ups
const upcomingFollowUps = document.querySelector("#upcoming-follow-ups");


// ==================================================
// 2. APPLICATION DATA
// ==================================================

let leads = [];

let selectedLeadId = null;


// ==================================================
// 3. MODAL FUNCTIONS
// ==================================================

function openModal(modal) {
    modal.classList.add("active");
}

function closeModal(modal) {
    modal.classList.remove("active");
}


// Add Lead modal
addLeadBtn.addEventListener("click", function () {
    leadForm.reset();
    openModal(leadModal);
});

closeModalBtn.addEventListener("click", function () {
    closeModal(leadModal);
});

cancelModalBtn.addEventListener("click", function () {
    closeModal(leadModal);
});


// Edit Lead modal
closeEditModalBtn.addEventListener("click", function () {
    closeModal(editLeadModal);
});

cancelEditModalBtn.addEventListener("click", function () {
    closeModal(editLeadModal);
});


// Follow-up modal
closeNotesBtn.addEventListener("click", function () {
    closeNotesModal();
});

cancelNotesBtn.addEventListener("click", function () {
    closeNotesModal();
});


// Close modals when clicking outside
[leadModal, editLeadModal, notesModal].forEach(function (modal) {

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {

            if (modal === notesModal) {
                closeNotesModal();
            } else {
                closeModal(modal);
            }

        }

    });

});


// ==================================================
// 4. ADD NEW LEAD
// ==================================================

leadForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const newLead = {

        name: document.querySelector("#name").value.trim(),
        email: document.querySelector("#email").value.trim(),
        phone: document.querySelector("#phone").value.trim(),
        company: document.querySelector("#company").value.trim(),
        source: document.querySelector("#source").value,
        status: document.querySelector("#status").value,
        notes: []

    };

    // Validate required fields
    if (
        !newLead.name ||
        !newLead.email ||
        !newLead.phone ||
        !newLead.company ||
        !newLead.source
    ) {

        alert("Please complete all required fields.");
        return;

    }

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(newLead)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to create lead.");
        }

        // Add the saved lead to frontend data
        leads.push(result.data);

        // Refresh dashboard
        displayLeads();
        updateStatistics();
        displayUpcomingFollowUps();

        // Reset and close form
        leadForm.reset();
        closeModal(leadModal);

        alert("Lead added successfully!");

    } catch (error) {

        alert(error.message);

    }

});


// ==================================================
// 5. DISPLAY LEADS
// ==================================================

function displayLeads() {

    leadsTableBody.innerHTML = "";

    // Get search and filter values
    const searchValue = leadSearch.value.toLowerCase().trim();

    const selectedStatus = statusFilter.value.trim().toLowerCase();

    // Filter leads
    const filteredLeads = leads.filter(function (lead) {

        const matchesSearch =
            lead.name.toLowerCase().includes(searchValue) ||
            lead.email.toLowerCase().includes(searchValue) ||
            lead.company.toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "" ||
            selectedStatus === "all" ||
            lead.status.toLowerCase() === selectedStatus;

        return matchesSearch && matchesStatus;

    });


    // Empty table message
    if (filteredLeads.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No leads found.";

        row.appendChild(cell);
        leadsTableBody.appendChild(row);

        return;

    }


    filteredLeads.forEach(function (lead) {

        const row = document.createElement("tr");

        // Name
        const nameCell = document.createElement("td");
        nameCell.textContent = lead.name;

        // Email
        const emailCell = document.createElement("td");
        emailCell.textContent = lead.email;

        // Source
        const sourceCell = document.createElement("td");
        sourceCell.textContent = lead.source;


        // Status
        const statusCell = document.createElement("td");

        const statusSelect = document.createElement("select");
        statusSelect.classList.add("status-select");

        const statuses = ["New", "Contacted", "Converted"];

        statuses.forEach(function (status) {

            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;

            statusSelect.appendChild(option);

        });

        // Show the lead's actual saved status
        statusSelect.value = lead.status;

        // Save status changes to MongoDB
        statusSelect.addEventListener("change", async function () {

            const updatedStatus = statusSelect.value;

            try {

                const response = await fetch(`${API_URL}/${lead._id}`, {

                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        status: updatedStatus
                    })

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Failed to update status.");
                }

                const index = leads.findIndex(function (item) {
                    return item._id === lead._id;
                });

                if (index !== -1) {
                    leads[index] = result.data;
                }

                updateStatistics();
                displayLeads();
                displayUpcomingFollowUps();

            } catch (error) {

                alert(error.message);
                displayLeads();

            }

        });

        statusCell.appendChild(statusSelect);


        // Follow-up notes
        const notesCell = document.createElement("td");

        const notesButton = document.createElement("button");

        notesButton.type = "button";
        notesButton.textContent = "View Notes";
        notesButton.classList.add("notes-btn");

        notesButton.addEventListener("click", function () {
            openNotesModal(lead._id);
        });

        notesCell.appendChild(notesButton);


        // Date added
        const dateCell = document.createElement("td");

        dateCell.textContent = lead.createdAt
            ? new Date(lead.createdAt).toLocaleDateString()
            : "Not available";


        // Actions
        const actionsCell = document.createElement("td");

        // Edit button
        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.classList.add("edit-btn");

        editButton.addEventListener("click", function () {
            openEditModal(lead._id);
        });


        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn");

        deleteButton.addEventListener("click", function () {
            deleteLead(lead._id);
        });


        actionsCell.append(editButton, deleteButton);


        // Add all cells to row
        row.append(
            nameCell,
            emailCell,
            sourceCell,
            statusCell,
            notesCell,
            dateCell,
            actionsCell
        );

        leadsTableBody.appendChild(row);

    });

}


// ==================================================
// 6. UPDATE DASHBOARD STATISTICS
// ==================================================

function updateStatistics() {

    totalLeads.textContent = leads.length;

    newLeads.textContent = leads.filter(function (lead) {
        return lead.status === "New";
    }).length;

    contactedLeads.textContent = leads.filter(function (lead) {
        return lead.status === "Contacted";
    }).length;

    convertedLeads.textContent = leads.filter(function (lead) {
        return lead.status === "Converted";
    }).length;

}


// ==================================================
// 7. SEARCH AND FILTER LEADS
// ==================================================

leadSearch.addEventListener("input", displayLeads);

statusFilter.addEventListener("change", displayLeads);


// ==================================================
// 8. EDIT LEAD
// ==================================================

function openEditModal(leadId) {

    const lead = leads.find(function (item) {
        return item._id === leadId;
    });

    if (!lead) return;

    document.querySelector("#edit-lead-id").value = lead._id;
    document.querySelector("#edit-name").value = lead.name;
    document.querySelector("#edit-email").value = lead.email;
    document.querySelector("#edit-phone").value = lead.phone;
    document.querySelector("#edit-company").value = lead.company;
    document.querySelector("#edit-source").value = lead.source;
    document.querySelector("#edit-status").value = lead.status;

    openModal(editLeadModal);

}


editLeadForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const leadId = document.querySelector("#edit-lead-id").value;

    const updatedData = {

        name: document.querySelector("#edit-name").value.trim(),
        email: document.querySelector("#edit-email").value.trim(),
        phone: document.querySelector("#edit-phone").value.trim(),
        company: document.querySelector("#edit-company").value.trim(),
        source: document.querySelector("#edit-source").value,
        status: document.querySelector("#edit-status").value

    };

    try {

        const response = await fetch(`${API_URL}/${leadId}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(updatedData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to update lead.");
        }

        // Update frontend data
        const index = leads.findIndex(function (lead) {
            return lead._id === leadId;
        });

        if (index !== -1) {
            leads[index] = result.data;
        }

        displayLeads();
        updateStatistics();
        displayUpcomingFollowUps();

        closeModal(editLeadModal);

        alert("Lead updated successfully!");

    } catch (error) {

        alert(error.message);

    }

});


// ==================================================
// 9. DELETE LEAD
// ==================================================

async function deleteLead(leadId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this lead?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${leadId}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to delete lead.");
        }

        leads = leads.filter(function (lead) {
            return lead._id !== leadId;
        });

        displayLeads();
        updateStatistics();
        displayUpcomingFollowUps();

        alert("Lead deleted successfully!");

    } catch (error) {

        alert(error.message);

    }

}


// ==================================================
// 10. DISPLAY FOLLOW-UP NOTES
// ==================================================

function displayNotes(lead) {

    notesHistory.innerHTML = "";

    // Check whether this lead has notes
    if (!lead.notes || lead.notes.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.classList.add("empty-notes");
        emptyMessage.textContent = "No follow-up notes yet.";

        notesHistory.appendChild(emptyMessage);

        return;

    }


    lead.notes.forEach(function (note) {

        const noteItem = document.createElement("div");

        noteItem.classList.add("note-item");


        // Note creation date
        const date = document.createElement("div");

        date.classList.add("note-date");

        date.textContent = note.createdAt
            ? new Date(note.createdAt).toLocaleString()
            : "Date unavailable";


        // Note content
        const content = document.createElement("p");

        content.textContent = note.content;

        noteItem.append(date, content);


        // Next follow-up date
        if (note.nextFollowUp) {

            const nextDate = document.createElement("div");

            nextDate.classList.add("next-date");

            nextDate.textContent =
                "Next follow-up: " + note.nextFollowUp;

            noteItem.appendChild(nextDate);

        }

        notesHistory.appendChild(noteItem);

    });

}


// ==================================================
// 11. OPEN NOTES MODAL
// ==================================================

function openNotesModal(leadId) {

    // Find the selected lead using MongoDB ID
    const lead = leads.find(function (item) {
        return item._id === leadId;
    });

    if (!lead) {
        alert("Lead not found.");
        return;
    }

    // Store selected lead ID
    selectedLeadId = lead._id;

    // Reset the form before filling the selected lead ID
    notesForm.reset();

    notesLeadId.value = lead._id;

    // Display lead information
    notesLeadName.textContent = lead.name;
    notesLeadEmail.textContent = lead.email;
    notesLeadPhone.textContent = lead.phone;
    notesLeadCompany.textContent = lead.company;
    notesLeadStatus.textContent = lead.status;

    // Display previous notes
    displayNotes(lead);

    // Open modal
    openModal(notesModal);

}


// ==================================================
// 12. SAVE FOLLOW-UP NOTES
// ==================================================

notesForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const lead = leads.find(function (item) {
        return item._id === selectedLeadId;
    });

    if (!lead) {
        alert("Lead not found.");
        return;
    }

    const content = noteContent.value.trim();
    const followUpDate = nextFollowUp.value;

    if (!content) {
        alert("Please enter a follow-up note.");
        return;
    }

    const newNote = {

        content: content,
        createdAt: new Date().toISOString(),
        nextFollowUp: followUpDate

    };

    const updatedNotes = [
        ...(lead.notes || []),
        newNote
    ];

    try {

        const response = await fetch(`${API_URL}/${selectedLeadId}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                notes: updatedNotes
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to save note.");
        }

        const index = leads.findIndex(function (item) {
            return item._id === selectedLeadId;
        });

        if (index !== -1) {
            leads[index] = result.data;
        }

        // Refresh notes and dashboard
        displayNotes(result.data);
        displayLeads();
        updateStatistics();
        displayUpcomingFollowUps();

        notesForm.reset();

        alert("Follow-up note saved successfully!");

    } catch (error) {

        alert(error.message);

    }

});


// ==================================================
// 13. CLOSE FOLLOW-UP NOTES MODAL
// ==================================================

function closeNotesModal() {

    closeModal(notesModal);

    selectedLeadId = null;

    notesForm.reset();

}


// ==================================================
// 14. DISPLAY UPCOMING FOLLOW-UPS
// ==================================================

function displayUpcomingFollowUps() {

    upcomingFollowUps.innerHTML = "";

    const today = new Date();

    today.setHours(0, 0, 0, 0);


    // Collect notes that have follow-up dates
    const followUps = [];

    leads.forEach(function (lead) {

        lead.notes.forEach(function (note) {

            if (!note.nextFollowUp) return;

            const followUpDate = new Date(
                note.nextFollowUp + "T00:00:00"
            );

            if (followUpDate >= today) {

                followUps.push({

                    leadName: lead.name,
                    leadEmail: lead.email,
                    note: note.content,
                    date: note.nextFollowUp

                });

            }

        });

    });


    // Sort by date
    followUps.sort(function (a, b) {
        return new Date(a.date) - new Date(b.date);
    });


    // Empty message
    if (followUps.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.classList.add("empty-follow-ups");
        emptyMessage.textContent = "No upcoming follow-ups.";

        upcomingFollowUps.appendChild(emptyMessage);

        return;

    }


    // Display follow-ups
    followUps.forEach(function (followUp) {

        const item = document.createElement("div");

        item.classList.add("follow-up-item");


        const name = document.createElement("h4");
        name.textContent = followUp.leadName;


        const email = document.createElement("p");
        email.textContent = followUp.leadEmail;


        const note = document.createElement("p");
        note.textContent = followUp.note;


        const date = document.createElement("span");
        date.textContent = "Follow-up date: " + followUp.date;


        item.append(name, email, note, date);

        upcomingFollowUps.appendChild(item);

    });

}


// ==================================================
// 15. LOAD LEADS AND INITIALIZE DASHBOARD
// ==================================================

async function loadLeads() {

    try {

        const response = await fetch(API_URL);

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to load leads.");
        }

        // Retrieve saved leads from MongoDB
        leads = result.data;

        // Refresh dashboard
        displayLeads();
        updateStatistics();
        displayUpcomingFollowUps();

    } catch (error) {

        alert("Unable to load leads. Please check your backend connection.");

    }

}


// Initialize dashboard
loadLeads();