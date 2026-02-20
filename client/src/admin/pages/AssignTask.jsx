// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import "./styles/AssignTask.css";

// const AssignTask = () => {
//   const navigate = useNavigate();
//   const token = localStorage.getItem("token");

//   // 🔹 TODAY DATE (disable past dates)
//   const today = new Date().toISOString().split("T")[0];

//   const [students, setStudents] = useState([]);
//   const [successMessage, setSuccessMessage] = useState("");

//   const [form, setForm] = useState({
//     title: "",
//     description: "",
//     studentId: "",
//     startDate: "",
//     endDate: "",
//   });

//   /* ================= FETCH REGISTERED STUDENTS ================= */
//   useEffect(() => {
//     fetchStudents();
//   }, []);

//   const fetchStudents = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost:5000/api/admin/students",
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       setStudents(res.data);
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   /* ================= HANDLE CHANGE ================= */
//   const handleChange = (e) => {
//     const { name, value } = e.target;

//     setForm({
//       ...form,
//       [name]: value,
//     });
//   };

//   /* ================= HANDLE SUBMIT ================= */
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       await axios.post(
//         "http://localhost:5000/api/admin/assign-task",
//         form,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       setSuccessMessage(
//         "Task assigned successfully. Redirecting to dashboard..."
//       );

//       // Reset form
//       setForm({
//         title: "",
//         description: "",
//         studentId: "",
//         startDate: "",
//         endDate: "",
//       });

//       // Redirect after 2.5s
//       setTimeout(() => {
//         navigate("/admin");
//       }, 2500);
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   return (
//     <div className="add-task-wrapper">
//       <div className="add-task-container">
//         <h2>Assign New Task</h2>

//         <form onSubmit={handleSubmit} className="task-form">
//           {/* STUDENT SELECT */}
//           <select
//             name="studentId"
//             value={form.studentId}
//             onChange={handleChange}
//             required
//           >
//             <option value="">Select Student</option>
//             {students.map((s) => (
//               <option key={s._id} value={s.studentId}>
//                 {s.studentId} - {s.username}
//               </option>
//             ))}
//           </select>

//           {/* TITLE */}
//           <input
//             type="text"
//             name="title"
//             placeholder="Task Title"
//             required
//             value={form.title}
//             onChange={handleChange}
//           />

//           {/* DESCRIPTION */}
//           <textarea
//             name="description"
//             placeholder="Task Description"
//             value={form.description}
//             onChange={handleChange}
//           />

//           {/* START DATE */}
//           <div className="date-field">
//             <label>Start Date</label>
//             <input
//               type="date"
//               name="startDate"
//               min={today}
//               value={form.startDate}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           {/* END DATE */}
//           <div className="date-field">
//             <label>End Date</label>
//             <input
//               type="date"
//               name="endDate"
//               min={form.startDate || today}
//               value={form.endDate}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           <button type="submit">Assign Task</button>

//           {/* SUCCESS MESSAGE */}
//           {successMessage && (
//             <p className="success-message">{successMessage}</p>
//           )}
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AssignTask;

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import AdminLayout from "../components/AdminLayout";
import "./styles/AssignTask.css";

const AssignTask = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // 🔹 TODAY DATE (disable past dates)
  const today = new Date().toISOString().split("T")[0];

  const [students, setStudents] = useState([]);
  const [successMessage, setSuccessMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    studentId: "",
    startDate: "",
    endDate: "",
  });

  /* ================= FETCH REGISTERED STUDENTS ================= */
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/admin/students",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setStudents(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchStudents();
  }, [token]); // ✅ ESLint warning fixed

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* ================= HANDLE SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/admin/assign-task",
        form,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccessMessage(
        "Task assigned successfully. Redirecting to dashboard..."
      );

      // Reset form
      setForm({
        title: "",
        description: "",
        studentId: "",
        startDate: "",
        endDate: "",
      });

      // Redirect after 2.5s
      setTimeout(() => {
        navigate("/admin");
      }, 2500);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <AdminLayout>
      <div className="add-task-wrapper">
        <div className="add-task-container">
          <h2>Assign New Task</h2>

          <form onSubmit={handleSubmit} className="task-form">
            {/* STUDENT SELECT */}
            <select
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              required
            >
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s._id} value={s.studentId}>
                  {s.studentId} - {s.username}
                </option>
              ))}
            </select>

            {/* TITLE */}
            <input
              type="text"
              name="title"
              placeholder="Task Title"
              required
              value={form.title}
              onChange={handleChange}
            />

            {/* DESCRIPTION */}
            <textarea
              name="description"
              placeholder="Task Description"
              value={form.description}
              onChange={handleChange}
            />

            {/* START DATE */}
            <div className="date-field">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                min={today}
                value={form.startDate}
                onChange={handleChange}
                required
              />
            </div>

            {/* END DATE */}
            <div className="date-field">
              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                min={form.startDate || today}
                value={form.endDate}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit">Assign Task</button>

            {/* SUCCESS MESSAGE */}
            {successMessage && (
              <p className="success-message">{successMessage}</p>
            )}
          </form>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AssignTask;
