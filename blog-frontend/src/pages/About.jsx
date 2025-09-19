import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function About() {
  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 px-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-3xl text-center"
      >
        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-4xl font-extrabold text-gray-900 mb-8"
        >
          About MyBlog
        </motion.h1>

        {/* Paragraphs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="text-lg text-gray-700 leading-relaxed space-y-5 text-justify"
        >
          <p>
            This blog started as a personal project to share thoughts, ideas, and
            learnings from the world of technology and development. The aim was to
            create a space where information could be presented in a simple and
            accessible way.
          </p>

          <p>
            Over time, it has grown into more than just a place for tutorials. It’s
            now a platform for exploring coding concepts, web development practices,
            and insights into modern tools and frameworks.
          </p>

          <p>
            Each article is written with the goal of breaking down complex topics
            into easy-to-understand explanations. Whether you’re a beginner or an
            experienced developer, you’ll find content designed to help you learn
            and improve.
          </p>

          <p>
            At its heart, this blog is about community and growth. It’s a place to
            share knowledge, spark curiosity, and encourage continuous learning.
            Thank you for being a part of this journey.
          </p>
        </motion.div>

        {/* Button */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-12 flex justify-center"
        >
          <Link
            to="/posts"   // 👈 navigate to Posts page
            className="px-5 py-2 bg-gray-900 text-white font-medium rounded-lg shadow hover:bg-gray-500 transition"
          >
            Explore Blogs
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
