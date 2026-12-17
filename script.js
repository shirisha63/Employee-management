


let employees = JSON.parse(localStorage.getItem("employees")) || [
    {
        id: 1,
        name: "Rahul Sharma",
        email: "rahul@gmail.com",
        role: "Frontend Developer",
        department: "IT",
        salary: 45000,
        status: "Active"
    },
    {
        id: 2,
        name: "Priya Reddy",
        email: "priya@gmail.com",
        role: "HR Manager",
        department: "HR",
        salary: 55000,
        status: "Active"
    },
    {
        id: 3,
        name: "Arjun Kumar",
        email: "arjun@gmail.com",
        role: "Accountant",
        department: "Finance",
        salary: 40000,
        status: "Inactive"
    },
    {
        id: 4,
        name: "Sneha Patel",
        email: "sneha@gmail.com",
        role: "Marketing Executive",
        department: "Marketing",
        salary: 35000,
        status: "Active"
    },
    {
        id: 5,
        name: "Kiran Reddy",
        email: "kiran@gmail.com",
        role: "Sales Manager",
        department: "Sales",
        salary: 50000,
        status: "Active"
    }
];

let currentDepartment = "All";

// Save Data

function saveData() {
    localStorage.setItem("employees", JSON.stringify(employees));
}

// Update Dashboard

function updateStats() {

    document.getElementById("totalEmployees").textContent =
        employees.length;

    document.getElementById("activeEmployees").textContent =
        employees.filter(e => e.status === "Active").length;

    document.getElementById("totalDepartments").textContent =
        new Set(employees.map(e => e.department)).size;

    let average = employees.length
        ? employees.reduce((sum, e) => sum + Number(e.salary), 0) / employees.length
        : 0;

    document.getElementById("averageSalary").textContent =
        "₹" + Math.round(average).toLocaleString("en-IN");
}

// Display Employees

function renderEmployees() {

    const table = document.getElementById("employeeTable");
    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    table.innerHTML = "";

    let filtered = employees.filter(emp => {

        let matchesDepartment =
            currentDepartment === "All" ||
            emp.department === currentDepartment;

        let matchesSearch =
            emp.name.toLowerCase().includes(search) ||
            emp.email.toLowerCase().includes(search) ||
            emp.role.toLowerCase().includes(search);

        return matchesDepartment && matchesSearch;
    });

    document.getElementById("emptyMessage").textContent =
        filtered.length ? "" : "No employees found.";

    filtered.forEach(emp => {

        let row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <div class="employee-name"></div>
                <div class="employee-email"></div>
            </td>
            <td class="role"></td>
            <td class="department"></td>
            <td class="salary"></td>
            <td><span class="status"></span></td>
            <td>
                <button class="action-btn edit">✏️</button>
                <button class="action-btn delete">🗑️</button>
            </td>
        `;

        row.querySelector(".employee-name").textContent = emp.name;
        row.querySelector(".employee-email").textContent = emp.email;
        row.querySelector(".role").textContent = emp.role;
        row.querySelector(".department").textContent = emp.department;
        row.querySelector(".salary").textContent =
            "₹" + Number(emp.salary).toLocaleString("en-IN");

        let status = row.querySelector(".status");
        status.textContent = emp.status;
        status.classList.add(emp.status);

        row.querySelector(".edit").addEventListener("click", () => {
            editEmployee(emp.id);
        });

        row.querySelector(".delete").addEventListener("click", () => {
            deleteEmployee(emp.id);
        });

        table.appendChild(row);
    });

    updateStats();
}

// Department Filter

function filterDepartment(department, button) {

    currentDepartment = department;

    document.querySelectorAll(".filter").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    renderEmployees();
}

// Open Modal

function openModal() {

    document.getElementById("employeeForm").reset();
    document.getElementById("employeeId").value = "";
    document.getElementById("modalTitle").textContent = "Add Employee";

    document.getElementById("employeeModal").style.display = "flex";
}

// Close Modal

function closeModal() {
    document.getElementById("employeeModal").style.display = "none";
}

// Add or Update Employee

document.getElementById("employeeForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const id = document.getElementById("employeeId").value;

    const employee = {
        id: id ? Number(id) : Date.now(),
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        role: document.getElementById("role").value.trim(),
        department: document.getElementById("department").value,
        salary: Number(document.getElementById("salary").value),
        status: document.getElementById("status").value
    };

    if (employees.some(emp =>
        emp.email.toLowerCase() === employee.email.toLowerCase() &&
        emp.id !== employee.id
    )) {
        alert("This email already exists!");
        return;
    }

    if (id) {

        employees = employees.map(emp =>
            emp.id === Number(id) ? employee : emp
        );

        alert("Employee updated successfully!");

    } else {

        employees.push(employee);
        alert("Employee added successfully!");
    }

    saveData();
    closeModal();
    renderEmployees();
});

// Edit Employee

function editEmployee(id) {

    const emp = employees.find(e => e.id === id);

    if (!emp) return;

    document.getElementById("employeeId").value = emp.id;
    document.getElementById("name").value = emp.name;
    document.getElementById("email").value = emp.email;
    document.getElementById("role").value = emp.role;
    document.getElementById("department").value = emp.department;
    document.getElementById("salary").value = emp.salary;
    document.getElementById("status").value = emp.status;

    document.getElementById("modalTitle").textContent = "Edit Employee";

    document.getElementById("employeeModal").style.display = "flex";
}

// Delete Employee

function deleteEmployee(id) {

    if (!confirm("Are you sure you want to delete this employee?")) {
        return;
    }

    employees = employees.filter(emp => emp.id !== id);

    saveData();
    renderEmployees();
}

// Export CSV

function exportCSV() {

    if (!employees.length) {
        alert("No employee data to export!");
        return;
    }

    const headers = [
        "ID", "Name", "Email", "Role",
        "Department", "Salary", "Status"
    ];

    const rows = employees.map(emp => [
        emp.id,
        emp.name,
        emp.email,
        emp.role,
        emp.department,
        emp.salary,
        emp.status
    ]);

    function escapeCSV(value) {
        return `"${String(value).replace(/"/g, '""')}"`;
    }

    const csv = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "employees.csv";

    link.click();

    URL.revokeObjectURL(link.href);
}

// Initialize

renderEmployees();
