from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)

# ---------------- DATABASE SETUP ----------------
def get_db_connection():
    conn = sqlite3.connect("students.db")
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            usn TEXT NOT NULL,
            marks INTEGER NOT NULL,
            grade TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

# ---------------- GRADE LOGIC ----------------
def calculate_grade(marks):
    if marks >= 90:
        return "A"
    elif marks >= 75:
        return "B"
    elif marks >= 60:
        return "C"
    elif marks >= 40:
        return "D"
    else:
        return "Fail"

# ---------------- ROUTES ----------------
@app.route("/")
def home():
    return render_template("app.html")

@app.route("/add_student", methods=["POST"])
def add_student():
    data = request.json
    name = data["name"]
    usn = data["usn"]
    marks = int(data["marks"])
    grade = calculate_grade(marks)

    conn = get_db_connection()
    conn.execute(
        "INSERT INTO students (name, usn, marks, grade) VALUES (?, ?, ?, ?)",
        (name, usn, marks, grade)
    )
    conn.commit()
    conn.close()

    return jsonify({"status": "success"})

@app.route("/get_students")
def get_students():
    conn = get_db_connection()
    students = conn.execute("SELECT * FROM students").fetchall()
    conn.close()

    return jsonify([dict(row) for row in students])

@app.route("/get_student/<int:student_id>")
def get_student(student_id):
    conn = get_db_connection()
    student = conn.execute("SELECT * FROM students WHERE id = ?", (student_id,)).fetchone()
    conn.close()
    
    if student:
        return jsonify(dict(student))
    else:
        return jsonify({"error": "Student not found"}), 404

# ---------------- MAIN ----------------
if __name__ == "__main__":
    init_db()
    app.run(debug=True)


