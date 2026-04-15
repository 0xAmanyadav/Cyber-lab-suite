import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as yup from "yup";
import { axiosClient } from "../utils/axiosClient";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";

const Register = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ Validation
  const validationSchema = yup.object({
    name: yup.string().required("Name is required"),
    email: yup.string().email("Invalid email").required("Email is required"),
    password: yup
      .string()
      .min(6, "Minimum 6 characters")
      .required("Password is required"),
  });

  const initialValues = {
    name: "",
    email: "",
    password: "",
  };

  // ✅ Submit
  const handleSubmit = async (values, helpers) => {
    try {
      setLoading(true);

      const res = await axiosClient.post("/auth/register", values);

      toast.success(res.data.msg);

      localStorage.setItem("token", res.data.token);

      navigate("/");
      helpers.resetForm();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Registration failed ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f1a] px-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#111625] border border-slate-800 rounded-3xl p-8 shadow-xl"
      >
        <h2 className="text-2xl font-bold text-white mb-6 text-center">
          Create Account 🚀
        </h2>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          <Form className="space-y-4">
            {/* Name */}
            <div>
              <Field
                name="name"
                type="text"
                placeholder="Enter your name"
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <ErrorMessage
                name="name"
                component="p"
                className="text-red-400 text-sm mt-1"
              />
            </div>

            {/* Email */}
            <div>
              <Field
                name="email"
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <ErrorMessage
                name="email"
                component="p"
                className="text-red-400 text-sm mt-1"
              />
            </div>

            {/* Password */}
            <div>
              <Field
                name="password"
                type="password"
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <ErrorMessage
                name="password"
                component="p"
                className="text-red-400 text-sm mt-1"
              />
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition font-bold text-white"
            >
              {loading ? "Creating..." : "Register"}
            </button>

            {/* Link */}
            <p className="text-sm text-slate-400 text-center">
              Already have account?{" "}
              <Link to="/login" className="text-indigo-400 font-semibold">
                Login
              </Link>
            </p>
          </Form>
        </Formik>
      </motion.div>
    </div>
  );
};

export default Register;
