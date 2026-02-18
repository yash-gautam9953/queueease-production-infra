import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FileText, AlertTriangle } from "lucide-react";

const sections = [
  {
    title: "1. Acceptance of Terms",
    content:
      'By accessing or using Queue Ease (the "Service"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Service.',
  },
  {
    title: "2. Description of Service",
    content:
      "Queue Ease is a web-based queue management platform that allows businesses to issue digital tokens to customers via QR codes and manage their service queue in real time.",
  },
  {
    title: "3. Account Registration",
    content:
      "To use admin features, you must register with a valid email, business name, and password. You are responsible for maintaining the confidentiality of your credentials and for all activity under your account.",
  },
  {
    title: "4. Acceptable Use",
    content:
      "You agree not to: (a) use the Service for unlawful purposes; (b) attempt to disrupt or overload the servers; (c) reverse-engineer any part of the application; (d) impersonate another person or business.",
  },
  {
    title: "5. Service Availability",
    content:
      "We strive for high availability but do not guarantee uninterrupted access. The Service may be temporarily unavailable for maintenance or due to factors outside our control. We are not liable for any downtime-related losses.",
  },
  {
    title: "6. Intellectual Property",
    content:
      "All content, logos, and source code of Queue Ease are the property of their respective owners. You may not copy, distribute, or create derivative works without explicit written permission.",
  },
  {
    title: "7. Limitation of Liability",
    content:
      'Queue Ease is provided "as is" without warranties of any kind. In no event shall we be liable for any indirect, incidental, or consequential damages arising from your use of the Service.',
  },
  {
    title: "8. Termination",
    content:
      "We reserve the right to suspend or terminate your account at our discretion if you violate these terms. You may also delete your account at any time by contacting support.",
  },
  {
    title: "9. Changes to Terms",
    content:
      "We may modify these Terms at any time. Changes become effective when posted. Your continued use of the Service after modifications constitutes acceptance.",
  },
  {
    title: "10. Contact",
    content:
      "For any questions about these Terms, please contact us at support@queueease.app.",
  },
];

const TermsOfService = () => {
  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
      <div className="max-w-3xl mx-auto px-4 py-10 sm:py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white mb-4 shadow-lg">
            <FileText className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Terms of Service
          </h1>
          <p className="text-gray-500 text-sm">Effective: February 9, 2026</p>
        </motion.div>

        {/* Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Please read these terms carefully before using Queue Ease. By using
            the Service, you acknowledge that you have read, understood, and
            agree to be bound by these terms.
          </p>
        </motion.div>

        {/* Sections */}
        <div className="space-y-5">
          {sections.map(({ title, content }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i }}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6"
            >
              <h2 className="font-semibold text-gray-900 text-sm sm:text-base mb-1.5">
                {title}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">{content}</p>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link to="/" className="text-sm text-primary-600 font-medium">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
