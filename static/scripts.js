function loadStudents() {
    fetch("/get_students")
        .then(res => res.json())
        .then(data => {
            const table = document.getElementById("tableBody");
            table.innerHTML = "";

            data.forEach(student => {
                const row = table.insertRow();
                row.insertCell(0).innerText = student.name;
                row.insertCell(1).innerText = student.usn;
                row.insertCell(2).innerText = student.marks;
                row.insertCell(3).innerText = student.grade;
                
                const actionCell = row.insertCell(4);
                const detailsBtn = document.createElement("button");
                detailsBtn.innerText = "View Details";
                detailsBtn.className = "btn-details";
                detailsBtn.onclick = () => viewStudentDetails(student.id);
                actionCell.appendChild(detailsBtn);
            });
        });
}

function addStudent() {
    const name = document.getElementById("name").value;
    const usn = document.getElementById("usn").value;
    const marks = document.getElementById("marks").value;

    if (!name || !usn || !marks) {
        alert("Please fill in all fields");
        return;
    }

    fetch("/add_student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, usn, marks })
    })
    .then(() => {
        loadStudents();
        document.getElementById("name").value = "";
        document.getElementById("usn").value = "";
        document.getElementById("marks").value = "";
        alert("Student added successfully!");
    });
}

function viewStudentDetails(studentId) {
    fetch(`/get_student/${studentId}`)
        .then(res => res.json())
        .then(student => {
            document.getElementById("detailName").innerText = student.name;
            document.getElementById("detailUSN").innerText = student.usn;
            document.getElementById("detailMarks").innerText = student.marks;
            document.getElementById("detailGrade").innerText = student.grade;
            
            const status = student.marks >= 40 ? "Passed" : "Failed";
            const percentage = (student.marks / 100 * 100).toFixed(2);
            document.getElementById("detailStatus").innerText = `${status} (${percentage}%)`;
            
            document.getElementById("detailsModal").style.display = "block";
        });
}

function closeModal() {
    document.getElementById("detailsModal").style.display = "none";
}

window.onclick = function(event) {
    const modal = document.getElementById("detailsModal");
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

window.onload = loadStudents;
